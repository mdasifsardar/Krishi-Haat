import { apiRequest } from "@/lib/api";

// Place a pre-order for a harvest batch (buyer).
export const createOrder = async (values) => {
  return apiRequest("/orders", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(values),
    errorMessage: "Could not place this pre-order.",
  });
};

// Get the signed-in buyer's orders.
export const getMyOrders = async () => {
  return apiRequest("/orders/my", {
    errorMessage: "Could not load your orders.",
  });
};

// Get orders for one batch owned by the signed-in operator.
export const getBatchOrders = async (batchId) => {
  return apiRequest(`/orders/batch/${batchId}`, {
    errorMessage: "Could not load batch orders.",
  });
};

// Operator updates an order's delivery status.
export const updateOrderStatus = async (orderId, action) => {
  return apiRequest(`/orders/${orderId}/status`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action }),
    errorMessage: "Could not update this order.",
  });
};

// Buyer cancels their own unpaid pre-order.
export const cancelMyOrder = async (orderId) => {
  return apiRequest(`/orders/${orderId}/cancel`, {
    method: "PATCH",
    errorMessage: "Could not cancel this order.",
  });
};
