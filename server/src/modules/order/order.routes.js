import { Router } from "express";
import { authenticate, verifyOperator, verifyUser } from "../../middleware/auth.middleware.js";
import {
  cancelOrder,
  getBatchOrders,
  getMyOrders,
  patchOrderStatus,
  postOrder,
} from "./order.controller.js";

export const orderRouter = Router();

orderRouter.post("/", authenticate, verifyUser, postOrder);
orderRouter.get("/my", authenticate, verifyUser, getMyOrders);
orderRouter.get("/batch/:batchId", authenticate, verifyOperator, getBatchOrders);
orderRouter.patch("/:orderId/status", authenticate, verifyOperator, patchOrderStatus);
orderRouter.patch("/:orderId/cancel", authenticate, verifyUser, cancelOrder);
