const notImplemented = (feature) => {
  const error = new Error(`${feature} is not implemented yet.`);
  error.status = 501;
  return error;
};

// Create a Stripe Checkout session for an unpaid order.
export const createCheckoutSession = async () => {
  // TODO: Validate the buyer's order and create a Stripe Checkout session.
  throw notImplemented("Stripe checkout");
};

// Verify a Stripe Checkout session after redirect and mark the order as paid.
export const confirmPaymentSession = async () => {
  // TODO: Retrieve the Stripe session and update payment and order status.
  throw notImplemented("Stripe payment confirmation");
};

// List payment records belonging to the signed-in buyer.
export const listMyPayments = async () => {
  // TODO: Query payments by buyerId.
  return [];
};

// List all payment records for the admin transactions view.
export const listAllPayments = async () => {
  // TODO: Query all payment records sorted by creation date.
  return [];
};
