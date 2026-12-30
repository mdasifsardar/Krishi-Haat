import { Router } from "express";
import {
  authenticate,
  verifyAdmin,
  verifyUser,
} from "../../middleware/auth.middleware.js";
import {
  getAllPayments,
  getMyPayments,
  postCheckoutSession,
  postConfirmSession,
} from "./payment.controller.js";

export const paymentRouter = Router();

// Buyer payment history and admin transactions list.
paymentRouter.get("/my", authenticate, verifyUser, getMyPayments);
paymentRouter.get("/", authenticate, verifyAdmin, getAllPayments);

// Stripe Checkout session creation and post-payment verification.
paymentRouter.post("/checkout-session", authenticate, verifyUser, postCheckoutSession);
paymentRouter.post("/confirm", authenticate, verifyUser, postConfirmSession);
