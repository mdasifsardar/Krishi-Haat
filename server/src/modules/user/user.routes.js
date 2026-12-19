import { Router } from "express";
import {
  getAdminUsers,
  updateOperatorVerification,
} from "./user.controller.js";
import { authenticate, authorizeRoles } from "../../middleware/auth.middleware.js";

export const userRouter = Router();

// Admin user-management endpoints.
userRouter.get("/", authenticate, authorizeRoles("admin"), getAdminUsers);
userRouter.patch(
  "/:userId/verification",
  authenticate,
  authorizeRoles("admin"),
  updateOperatorVerification,
);
