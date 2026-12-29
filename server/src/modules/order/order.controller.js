import {
  cancelMyOrder,
  createOrder,
  listBatchOrders,
  listMyOrders,
  updateOrderStatus,
} from "./order.service.js";

export const postOrder = async (req, res) => {
  try {
    const order = await createOrder(req.authUser, req.body || {});
    return res.status(201).json({ success: true, order });
  } catch (error) {
    return res.status(error.status || 500).json({
      success: false,
      message: error.message || "Could not place this pre-order.",
    });
  }
};

export const getMyOrders = async (req, res) => {
  try {
    const orders = await listMyOrders(req.authUser);
    return res.status(200).json({ success: true, orders });
  } catch (error) {
    return res.status(error.status || 500).json({
      success: false,
      message: error.message || "Could not load your orders.",
    });
  }
};

export const getBatchOrders = async (req, res) => {
  try {
    const result = await listBatchOrders(req.authUser, req.params.batchId);
    return res.status(200).json({ success: true, ...result });
  } catch (error) {
    return res.status(error.status || 500).json({
      success: false,
      message: error.message || "Could not load batch orders.",
    });
  }
};

export const patchOrderStatus = async (req, res) => {
  try {
    const order = await updateOrderStatus(
      req.authUser,
      req.params.orderId,
      req.body?.action,
    );
    return res.status(200).json({ success: true, order });
  } catch (error) {
    return res.status(error.status || 500).json({
      success: false,
      message: error.message || "Could not update this order.",
    });
  }
};

export const cancelOrder = async (req, res) => {
  try {
    const order = await cancelMyOrder(req.authUser, req.params.orderId);
    return res.status(200).json({ success: true, order });
  } catch (error) {
    return res.status(error.status || 500).json({
      success: false,
      message: error.message || "Could not cancel this order.",
    });
  }
};
