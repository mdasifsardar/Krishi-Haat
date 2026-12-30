import {
  confirmCheckoutSession,
  createCheckoutSession,
  handleStripeWebhook,
  listAllPayments,
  listMyPayments,
} from "./payment.service.js";

export const getMyPayments = async (req, res) => {
  try {
    const payments = await listMyPayments(req.authUser);
    return res.status(200).json({ success: true, payments });
  } catch (error) {
    return res
      .status(error.status || 500)
      .json({ success: false, message: error.message || "Could not load payments." });
  }
};

export const getAllPayments = async (req, res) => {
  try {
    const payments = await listAllPayments();
    return res.status(200).json({ success: true, payments });
  } catch (error) {
    return res
      .status(error.status || 500)
      .json({ success: false, message: error.message || "Could not load payments." });
  }
};

export const postCheckoutSession = async (req, res) => {
  try {
    const result = await createCheckoutSession(
      req.authUser,
      req.body?.orderId,
      req.headers.origin,
    );
    return res.status(200).json({ success: true, ...result });
  } catch (error) {
    return res.status(error.status || 500).json({
      success: false,
      message: error.message || "Could not start Stripe checkout.",
    });
  }
};

export const postConfirmSession = async (req, res) => {
  try {
    const result = await confirmCheckoutSession(
      req.authUser,
      req.body?.sessionId,
    );
    return res.status(200).json({ success: true, ...result });
  } catch (error) {
    return res.status(error.status || 500).json({
      success: false,
      message: error.message || "Could not verify payment.",
    });
  }
};

// Stripe calls this endpoint directly with a signed raw JSON body.
export const postStripeWebhook = async (req, res) => {
  try {
    const result = await handleStripeWebhook(
      req.body,
      req.headers["stripe-signature"],
    );
    return res.status(200).json(result);
  } catch (error) {
    return res.status(error.status || 500).json({
      success: false,
      message: error.message || "Could not process Stripe webhook.",
    });
  }
};
