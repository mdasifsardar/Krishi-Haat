import Stripe from "stripe";
import { ObjectId } from "mongodb";
import { orderCollection } from "../order/order.model.js";
import { paymentCollection } from "./payment.model.js";

const httpError = (message, status = 400) =>
  Object.assign(new Error(message), { status });

let stripeClient = null;

// Create the Stripe client lazily so the server still starts without Stripe keys.
const getStripe = () => {
  const secretKey = process.env.STRIPE_SECRET_KEY;
  if (!secretKey) {
    throw httpError("Stripe is not configured on the server.", 500);
  }
  if (!stripeClient) {
    stripeClient = new Stripe(secretKey);
  }
  return stripeClient;
};

const toId = (id) =>
  /^[a-f\d]{24}$/i.test(String(id)) ? new ObjectId(String(id)) : null;

const sameId = (left, right) =>
  Boolean(left && right) && String(left) === String(right);

// Prefer the configured public client URL so redirects cannot be hijacked by headers.
const resolveClientOrigin = (fallbackOrigin = "http://localhost:3000") => {
  const configured = String(process.env.CLIENT_ORIGIN || "")
    .split(",")
    .map((part) => part.trim())
    .find(Boolean);
  const chosen = configured || fallbackOrigin || "http://localhost:3000";
  return chosen.replace(/\/+$/, "");
};

// List payment records belonging to the signed-in buyer (newest first).
export const listMyPayments = async (authUser) => {
  return paymentCollection
    .find({
      $or: [{ buyerId: authUser._id }, { buyerEmail: authUser.email }],
    })
    .sort({ createdAt: -1 })
    .toArray();
};

// List all payment records for the admin transactions view (newest first).
export const listAllPayments = async () => {
  return paymentCollection.find({}).sort({ createdAt: -1 }).toArray();
};

// Confirm a Stripe Checkout session and update its payment/order records safely.
const syncStripeSession = async (payment, sessionId) => {
  const stripe = getStripe();
  const checkoutSession = await stripe.checkout.sessions.retrieve(sessionId, {
    expand: ["line_items", "payment_intent"],
  });

  if (payment.status !== "Paid" && payment.status !== "Refund Pending") {
    const expectedPoisha = Math.round(Number(payment.amount) * 100);
    const isPaidInStripe =
      checkoutSession.payment_status === "paid" &&
      checkoutSession.currency === "bdt" &&
      checkoutSession.amount_total === expectedPoisha;

    if (isPaidInStripe) {
      const now = new Date();
      const intent = checkoutSession.payment_intent;
      const paymentIntentId =
        typeof intent === "string" ? intent : intent?.id || "";

      const order = await orderCollection.findOne({ _id: payment.orderId });
      const orderWasCancelled = order?.orderStatus === "Cancelled";

      // If the order was cancelled before payment landed, flag it for refund.
      const nextPaymentStatus = orderWasCancelled ? "Refund Pending" : "Paid";

      await paymentCollection.updateOne(
        { _id: payment._id, status: { $nin: ["Paid", "Refund Pending"] } },
        {
          $set: {
            status: nextPaymentStatus,
            paymentIntentId,
            paidAt: now,
            updatedAt: now,
          },
        },
      );

      if (orderWasCancelled) {
        await orderCollection.updateOne(
          { _id: payment.orderId },
          {
            $set: {
              paymentStatus: "Refund Pending",
              updatedAt: now,
            },
          },
        );
      } else if (order) {
        await orderCollection.updateOne(
          { _id: payment.orderId, orderStatus: { $ne: "Cancelled" } },
          { $set: { paymentStatus: "Paid", updatedAt: now } },
        );
        await orderCollection.updateOne(
          { _id: payment.orderId, orderStatus: "Pending" },
          { $set: { orderStatus: "Confirmed", updatedAt: now } },
        );
      }

      // Older pending attempts for the same order should not stay payable.
      await paymentCollection.updateMany(
        {
          orderId: payment.orderId,
          _id: { $ne: payment._id },
          status: "Pending",
        },
        { $set: { status: "Failed", updatedAt: now } },
      );
    } else if (checkoutSession.status === "expired") {
      await paymentCollection.updateOne(
        { _id: payment._id, status: "Pending" },
        { $set: { status: "Failed", updatedAt: new Date() } },
      );
    }
  }

  const updatedPayment = await paymentCollection.findOne({ _id: payment._id });
  return { payment: updatedPayment || payment, checkoutSession };
};

// Create a Stripe Checkout session for one of the buyer's unpaid pre-orders.
export const createCheckoutSession = async (authUser, orderId, fallbackOrigin) => {
  const stripe = getStripe();
  const objectId = toId(orderId);
  if (!objectId) throw httpError("A valid order ID is required.", 400);

  const buyerIds = [authUser._id];
  if (authUser._id?.toHexString) buyerIds.push(authUser._id.toHexString());

  const order = await orderCollection.findOne({
    _id: objectId,
    $or: [
      { buyerId: { $in: buyerIds } },
      ...(authUser.email ? [{ buyerEmail: authUser.email }] : []),
    ],
  });

  if (!order) throw httpError("Order not found in your account.", 404);
  if (order.orderStatus === "Cancelled") {
    throw httpError("Cancelled orders cannot be paid.", 400);
  }
  if (order.paymentStatus === "Paid") {
    throw httpError("This order has already been paid.", 400);
  }
  if (order.paymentStatus === "Refund Pending") {
    throw httpError("This order is already awaiting a refund.", 400);
  }

  const amount = Number(order.amount);
  if (!(amount > 0) || !Number.isFinite(amount)) {
    throw httpError("This order does not have a valid payable amount.", 400);
  }

  // Close earlier open checkout attempts for this order before creating a new one.
  const openPayments = await paymentCollection
    .find({ orderId: order._id, status: "Pending" })
    .toArray();

  for (const oldPayment of openPayments) {
    if (!oldPayment.sessionId) continue;
    try {
      const oldSession = await stripe.checkout.sessions.retrieve(oldPayment.sessionId);
      if (oldSession.payment_status === "paid") {
        await syncStripeSession(oldPayment, oldPayment.sessionId);
      } else if (oldSession.status === "open") {
        await stripe.checkout.sessions.expire(oldPayment.sessionId);
      }
    } catch {
      // Ignore sessions that cannot be retrieved or expired anymore.
    }
    await paymentCollection.updateOne(
      { _id: oldPayment._id, status: "Pending" },
      { $set: { status: "Failed", updatedAt: new Date() } },
    );
  }

  // Re-check after closing old sessions in case one of them was already paid.
  const freshOrder = await orderCollection.findOne({ _id: order._id });
  if (freshOrder?.paymentStatus === "Paid") {
    throw httpError("This order has already been paid.", 400);
  }
  if (freshOrder?.orderStatus === "Cancelled") {
    throw httpError("Cancelled orders cannot be paid.", 400);
  }

  const origin = resolveClientOrigin(fallbackOrigin);
  const checkoutSession = await stripe.checkout.sessions.create({
    mode: "payment",
    line_items: [
      {
        price_data: {
          currency: "bdt",
          unit_amount: Math.round(amount * 100),
          product_data: {
            name: order.title || "Harvest pre-order",
          },
        },
        quantity: 1,
      },
    ],
    customer_email: order.buyerEmail || authUser.email || undefined,
    metadata: {
      orderId: String(order._id),
      buyerId: String(authUser._id),
    },
    success_url: `${origin}/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/payment/cancel?orderId=${order._id}`,
  });

  await paymentCollection.insertOne({
    orderId: order._id,
    buyerId: order.buyerId,
    buyerName: order.buyerName || authUser.name || "",
    buyerEmail: order.buyerEmail || authUser.email || "",
    farmName: order.farmName || "",
    batchTitle: order.title || "",
    cropName: order.cropName || "",
    category: order.category || "",
    amount,
    currency: "BDT",
    method: "Stripe",
    status: "Pending",
    sessionId: checkoutSession.id,
    createdAt: new Date(),
  });

  return { url: checkoutSession.url };
};

// Let a signed-in buyer verify only their own Stripe Checkout session.
export const confirmCheckoutSession = async (authUser, sessionId) => {
  const trimmedSessionId =
    typeof sessionId === "string" ? sessionId.trim() : "";
  if (!trimmedSessionId) {
    throw httpError("A Stripe session ID is required.", 400);
  }

  const buyerIds = [authUser._id];
  if (authUser._id?.toHexString) buyerIds.push(authUser._id.toHexString());

  const payment = await paymentCollection.findOne({
    sessionId: trimmedSessionId,
    $or: [
      { buyerId: { $in: buyerIds } },
      ...(authUser.email ? [{ buyerEmail: authUser.email }] : []),
    ],
  });

  if (!payment) {
    throw httpError("Payment record not found for this account.", 404);
  }

  return syncStripeSession(payment, trimmedSessionId);
};

// Verify and process Stripe webhook events using the raw request body.
export const handleStripeWebhook = async (rawBody, signature) => {
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!webhookSecret) {
    throw httpError("Server is missing STRIPE_WEBHOOK_SECRET.", 500);
  }
  if (!signature) {
    throw httpError("Missing Stripe webhook signature.", 400);
  }

  let event;
  try {
    event = getStripe().webhooks.constructEvent(
      rawBody,
      signature,
      webhookSecret,
    );
  } catch (error) {
    throw httpError(
      `Invalid Stripe webhook signature: ${error.message || "verification failed"}`,
      400,
    );
  }

  if (
    event.type === "checkout.session.completed" ||
    event.type === "checkout.session.async_payment_succeeded"
  ) {
    const session = event.data.object;
    const payment = session?.id
      ? await paymentCollection.findOne({ sessionId: session.id })
      : null;
    if (payment) {
      await syncStripeSession(payment, session.id);
    }
  } else if (
    event.type === "checkout.session.expired" ||
    event.type === "checkout.session.async_payment_failed"
  ) {
    const session = event.data.object;
    if (session?.id) {
      await paymentCollection.updateOne(
        { sessionId: session.id, status: "Pending" },
        { $set: { status: "Failed", updatedAt: new Date() } },
      );
    }
  }

  return { received: true };
};
