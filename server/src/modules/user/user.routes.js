import { Router } from "express";
import {
  getAdminUsers,
  updateOperatorVerification,
} from "./user.controller.js";
import {
  authenticate,
  verifyAdmin,
} from "../../middleware/auth.middleware.js";

export const userRouter = Router();

// GET /api/v1/users returns the admin's user list.
userRouter.get("/", authenticate, verifyAdmin, getAdminUsers);

// PATCH /api/v1/users/:userId/verification changes an operator's status.
userRouter.patch(
  "/:userId/verification",
  authenticate,
  verifyAdmin,
  updateOperatorVerification,
);
