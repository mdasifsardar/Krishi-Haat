import {
  confirmPaymentSession,
  createCheckoutSession,
  listAllPayments,
  listMyPayments,
} from "./payment.service.js";

export const postCheckout = async (req, res) => {
  try {
    const result = await createCheckoutSession(req.authUser, req.body);
    return res.status(201).json({ success: true, ...result });
  } catch (error) {
    return res.status(error.status || 500).json({
      success: false,
      message: error.message || "Could not start Stripe checkout.",
    });
  }
};

export const getConfirmCheckout = async (req, res) => {
  try {
    const payment = await confirmPaymentSession(
      req.authUser,
      req.params.sessionId,
    );
    return res.status(200).json({ success: true, payment });
  } catch (error) {
    return res.status(error.status || 500).json({
      success: false,
      message: error.message || "Could not confirm payment.",
    });
  }
};

export const getMyPayments = async (req, res) => {
  try {
    const payments = await listMyPayments(req.authUser);
    return res.status(200).json({ success: true, payments });
  } catch (error) {
    return res.status(error.status || 500).json({
      success: false,
      message: error.message || "Could not load your payments.",
    });
  }
};

export const getAllPayments = async (req, res) => {
  try {
    const payments = await listAllPayments(req.authUser);
    return res.status(200).json({ success: true, payments });
  } catch (error) {
    return res.status(error.status || 500).json({
      success: false,
      message: error.message || "Could not load payments.",
    });
  }
};
