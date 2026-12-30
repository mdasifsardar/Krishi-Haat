import { ObjectId } from "mongodb";
import { batchCollection } from "../batch/batch.model.js";
import { paymentCollection } from "../payment/payment.model.js";
import { orderCollection } from "./order.model.js";

const badRequest = (message) => Object.assign(new Error(message), { status: 400 });
const forbidden = (message) => Object.assign(new Error(message), { status: 403 });
const notFound = (message) => Object.assign(new Error(message), { status: 404 });

const startOfToday = () => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return today;
};

const toId = (id) =>
  id instanceof ObjectId
    ? id
    : /^[a-f\d]{24}$/i.test(String(id))
      ? new ObjectId(String(id))
      : null;
const sameId = (left, right) => Boolean(left && right) && String(left) === String(right);

const ORDER_STATUS = {
  PENDING: "Pending",
  CONFIRMED: "Confirmed",
  DISPATCHED: "Dispatched",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
};

const PAYMENT_STATUS = {
  UNPAID: "Unpaid",
  PAID: "Paid",
};

const CANCELLABLE_STATUSES = [ORDER_STATUS.PENDING, ORDER_STATUS.CONFIRMED];

const operatorActions = {
  confirm: { from: [ORDER_STATUS.PENDING], to: ORDER_STATUS.CONFIRMED },
  dispatch: { from: [ORDER_STATUS.CONFIRMED], to: ORDER_STATUS.DISPATCHED },
  deliver: { from: [ORDER_STATUS.DISPATCHED], to: ORDER_STATUS.DELIVERED },
  cancel: { from: CANCELLABLE_STATUSES, to: ORDER_STATUS.CANCELLED },
};

// Make sure a batch belongs to the signed-in operator.
const ownsBatch = (batch, authUser) =>
  sameId(batch.operatorId, authUser._id) ||
  Boolean(authUser.email && batch.operatorEmail === authUser.email);

// Restore reserved kg at most once, even if two cancel requests race each other.
const restoreStock = async (orderId) => {
  const claimed = await orderCollection.findOneAndUpdate(
    { _id: orderId, stockRestored: { $ne: true } },
    { $set: { stockRestored: true, updatedAt: new Date() } },
    { returnDocument: "before" },
  );

  if (!claimed) return;

  const batchId = toId(claimed.batchId);
  const kg = Number(claimed.kg) || 0;
  if (batchId && kg > 0) {
    await batchCollection.updateOne(
      { _id: batchId },
      { $inc: { availableKg: kg }, $set: { updatedAt: new Date() } },
    );
  }
};

// Buyer places a pre-order for an open harvest batch.
export const createOrder = async (authUser, values = {}) => {
  const batchId = toId(values.batchId);
  if (!batchId) throw badRequest("Select a valid harvest batch.");

  const kg = Number(values.kg);
  if (!(kg > 0) || !Number.isFinite(kg)) throw badRequest("Enter a valid order quantity.");
  if (!Number.isInteger(kg)) {
    throw badRequest("Order quantity must be a whole number of kilograms.");
  }

  const phone = String(values.phone || authUser.phone || "").trim();
  const district = String(values.district || authUser.district || "").trim();
  const address = String(values.address || authUser.address || "").trim();
  const name = String(authUser.name || "").trim() || "Buyer";
  if (!phone || !district || !address) {
    throw badRequest("Phone, district, and address are required for delivery.");
  }

  const batch = await batchCollection.findOne({ _id: batchId });
  if (!batch) throw notFound("Harvest batch was not found.");
  if (batch.status !== "open") {
    throw badRequest("This harvest batch is not open for pre-orders.");
  }
  if (batch.harvestDate && new Date(batch.harvestDate) < startOfToday()) {
    throw badRequest("Pre-orders are closed because this harvest date has passed.");
  }
  if (kg < Number(batch.minOrderKg || 0)) {
    throw badRequest(`Minimum order for this batch is ${batch.minOrderKg} kg.`);
  }

  // Reserve stock atomically so two buyers cannot overbook the same harvest.
  const reserved = await batchCollection.findOneAndUpdate(
    { _id: batchId, status: "open", availableKg: { $gte: kg } },
    { $inc: { availableKg: -kg }, $set: { updatedAt: new Date() } },
    { returnDocument: "after" },
  );

  if (!reserved) {
    throw badRequest("Not enough stock is available for this quantity.");
  }

  const pricePerKg = Number(batch.pricePerKg) || 0;
  const subtotal = kg * pricePerKg;
  const deliveryCharge = Number(batch.deliveryCharge) || 0;
  const now = new Date();

  const order = {
    batchId: batch._id,
    title: batch.title || batch.cropName || "Harvest batch",
    image: batch.image || "",
    cropName: batch.cropName || "",
    category: batch.category || "",
    farmName: batch.farmName || batch.operatorName || "Verified farm group",
    harvestDate: batch.harvestDate || null,
    operatorId: batch.operatorId || null,
    operatorEmail: batch.operatorEmail || "",

    buyerId: authUser._id,
    buyerEmail: authUser.email || "",
    buyerName: name,
    name,
    phone,
    district,
    address,

    kg,
    pricePerKg,
    subtotal,
    deliveryCharge,
    amount: subtotal + deliveryCharge,
    orderStatus: ORDER_STATUS.PENDING,
    paymentStatus: PAYMENT_STATUS.UNPAID,
    stockRestored: false,
    createdAt: now,
    updatedAt: now,
  };

  try {
    const result = await orderCollection.insertOne(order);
    return { ...order, _id: result.insertedId, availableKg: reserved.availableKg };
  } catch (error) {
    // Roll back the reserved stock if the order document could not be saved.
    await batchCollection.updateOne(
      { _id: batchId },
      { $inc: { availableKg: kg }, $set: { updatedAt: new Date() } },
    );
    throw error;
  }
};

// Return the signed-in buyer's pre-orders.
export const listMyOrders = async (authUser) => {
  const ids = [authUser._id];
  if (authUser._id?.toHexString) ids.push(authUser._id.toHexString());
  return orderCollection
    .find({
      $or: [
        { buyerId: { $in: ids } },
        ...(authUser.email ? [{ buyerEmail: authUser.email }] : []),
      ],
    })
    .sort({ createdAt: -1 })
    .toArray();
};

// Return orders for one batch owned by the signed-in operator.
export const listBatchOrders = async (authUser, batchId) => {
  const objectId = toId(batchId);
  if (!objectId) throw notFound("Batch was not found.");

  const batch = await batchCollection.findOne({ _id: objectId });
  if (!batch) throw notFound("Batch was not found.");
  if (!ownsBatch(batch, authUser)) {
    throw forbidden("You can only view orders for your own batches.");
  }

  const orders = await orderCollection
    .find({ $or: [{ batchId: objectId }, { batchId: String(objectId) }] })
    .sort({ createdAt: -1 })
    .toArray();

  return { batch, orders };
};

// Operator updates an order's delivery status for their own batch.
export const updateOrderStatus = async (authUser, orderId, action) => {
  const objectId = toId(orderId);
  if (!objectId) throw notFound("Order was not found.");

  const transition = operatorActions[action];
  if (!transition) throw badRequest("Unsupported order action.");

  const order = await orderCollection.findOne({ _id: objectId });
  if (!order) throw notFound("Order was not found.");

  const batchId = toId(order.batchId);
  const batch = batchId ? await batchCollection.findOne({ _id: batchId }) : null;
  if (!batch || !ownsBatch(batch, authUser)) {
    throw forbidden("You can only manage orders for your own batches.");
  }

  const now = new Date();
  const isPaid = order.paymentStatus === PAYMENT_STATUS.PAID;
  const patch = { orderStatus: transition.to, updatedAt: now };
  if (transition.to === ORDER_STATUS.CANCELLED) {
    patch.cancelledBy = "operator";
    patch.cancelledAt = now;
    if (isPaid) patch.paymentStatus = "Refund Pending";
  }

  const updated = await orderCollection.findOneAndUpdate(
    { _id: objectId, orderStatus: { $in: transition.from } },
    { $set: patch },
    { returnDocument: "after" },
  );

  if (!updated) {
    throw badRequest(
      `Cannot ${action} an order that is ${String(order.orderStatus || "").toLowerCase()}.`,
    );
  }

  if (transition.to === ORDER_STATUS.CANCELLED) {
    if (isPaid) {
      await paymentCollection.updateMany(
        { orderId: objectId, status: "Paid" },
        {
          $set: {
            status: "Refund Pending",
            refundPendingAt: now,
            updatedAt: now,
          },
        },
      );
    }
    await restoreStock(objectId);
  }

  return (await orderCollection.findOne({ _id: objectId })) || updated;
};

// Buyer cancels their own unpaid pending/confirmed pre-order.
export const cancelMyOrder = async (authUser, orderId) => {
  const objectId = toId(orderId);
  if (!objectId) throw notFound("Order was not found.");

  const order = await orderCollection.findOne({ _id: objectId });
  if (!order) throw notFound("Order was not found.");

  const ownsOrder =
    sameId(order.buyerId, authUser._id) ||
    Boolean(authUser.email && order.buyerEmail === authUser.email);
  if (!ownsOrder) throw forbidden("You can only cancel your own orders.");

  if (!CANCELLABLE_STATUSES.includes(order.orderStatus)) {
    throw badRequest("This order can no longer be cancelled.");
  }
  if (order.paymentStatus === PAYMENT_STATUS.PAID) {
    throw badRequest("Paid orders cannot be cancelled from here.");
  }

  const updated = await orderCollection.findOneAndUpdate(
    { _id: objectId, orderStatus: { $in: CANCELLABLE_STATUSES } },
    {
      $set: {
        orderStatus: ORDER_STATUS.CANCELLED,
        cancelledBy: "buyer",
        cancelledAt: new Date(),
        updatedAt: new Date(),
      },
    },
    { returnDocument: "after" },
  );

  if (!updated) {
    throw badRequest("This order can no longer be cancelled.");
  }

  await restoreStock(objectId);
  return (await orderCollection.findOne({ _id: objectId })) || updated;
};
