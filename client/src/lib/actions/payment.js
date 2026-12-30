// Stripe payment actions — structure only, logic will be added next.

// Start a Stripe Checkout session for an unpaid order and return its URL.
export const createCheckoutSession = async () => {
  // TODO: POST /payments/checkout with { orderId } and return the checkout URL.
  return { url: null };
};

// Confirm a Stripe Checkout session after redirecting back from Stripe.
export const confirmPaymentSession = async () => {
  // TODO: GET /payments/confirm/:sessionId and return the updated payment.
  return { payment: null };
};

// Get payment history for the signed-in buyer.
export const getMyPayments = async () => {
  // TODO: GET /payments/my and return the buyer's payment list.
  return { payments: [] };
};

// Get all payments for the admin transactions page.
export const getAdminPayments = async () => {
  // TODO: GET /payments and return all payment records.
  return { payments: [] };
};
