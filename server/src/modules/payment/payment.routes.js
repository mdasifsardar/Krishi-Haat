import { Router } from "express";
import { authenticate, verifyAdmin, verifyUser } from "../../middleware/auth.middleware.js";
import {
  getAllPayments,
  getConfirmCheckout,
  getMyPayments,
  postCheckout,
} from "./payment.controller.js";

export const paymentRouter = Router();

paymentRouter.post("/checkout", authenticate, verifyUser, postCheckout);
paymentRouter.get("/my", authenticate, verifyUser, getMyPayments);
paymentRouter.get("/confirm/:sessionId", authenticate, verifyUser, getConfirmCheckout);
paymentRouter.get("/", authenticate, verifyAdmin, getAllPayments);
