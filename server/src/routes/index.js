import { Router } from "express";
import { userRouter } from "../modules/user/user.routes.js";
import { dashboardRouter } from "../modules/dashboard/dashboard.routes.js";
import { adminRouter } from "../modules/admin/admin.routes.js";
import { batchRouter } from "../modules/batch/batch.routes.js";
import { orderRouter } from "../modules/order/order.routes.js";
import { paymentRouter } from "../modules/payment/payment.routes.js";
import { aiRouter } from "../modules/ai/ai.routes.js";

export const router = Router();

// Send user API requests to the user module.
router.use("/users", userRouter);

// Send dashboard API requests to the dashboard module.
router.use("/dashboard", dashboardRouter);
router.use("/admin", adminRouter);

// Public harvest batch listing and details.
router.use("/batches", batchRouter);

// Buyer pre-orders and operator order management.
router.use("/orders", orderRouter);

// Buyer payments and admin transactions.
router.use("/payments", paymentRouter);

// KrishiHaat AI assistant (Gemini + live harvest data).
router.use("/ai", aiRouter);
