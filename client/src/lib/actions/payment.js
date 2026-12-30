import { apiRequest } from "@/lib/api";

// Create a Stripe Checkout session for an order and get its Stripe URL (Next.js route).
export const createCheckoutSession = async (orderId) => {
  const response = await fetch("/api/checkout_sessions", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ orderId }),
  });

  const result = await response.json();
  if (!response.ok) {
    throw new Error(result.message || "Could not start Stripe checkout.");
  }
  return result;
};

// Check a Stripe session after returning from Stripe Checkout (Next.js route).
export const confirmPaymentSession = async (sessionId) => {
  const response = await fetch(`/api/checkout_sessions/${sessionId}`);

  const result = await response.json();
  if (!response.ok) {
    throw new Error(result.message || "Could not verify payment.");
  }
  return result;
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
