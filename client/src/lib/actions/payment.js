import { apiRequest } from "@/lib/api";

// Create a Stripe Checkout session for an order and get its Stripe URL.
export const createCheckoutSession = async (orderId) => {
  return apiRequest("/payments/checkout-session", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ orderId }),
    errorMessage: "Could not start Stripe checkout.",
  });
};

// Check a Stripe session after returning from Stripe Checkout.
export const confirmPaymentSession = async (sessionId) => {
  return apiRequest("/payments/confirm", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ sessionId }),
    errorMessage: "Could not verify payment.",
  });
};

// Load the signed-in buyer's payment records (Express route).
export const getMyPayments = async () => {
  return apiRequest("/payments/my", {
    errorMessage: "Could not load your payments.",
  });
};

// Load all payment records for admin (Express route).
export const getAdminPayments = async () => {
  return apiRequest("/payments", {
    errorMessage: "Could not load transactions.",
  });
};
