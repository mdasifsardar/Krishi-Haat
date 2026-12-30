import { Router } from "express";
import {
  getAdminUsers,
  updateOperatorVerification,
  updateProfile,
} from "./user.controller.js";
import {
  authenticate,
  verifyAdmin,
} from "../../middleware/auth.middleware.js";

export const userRouter = Router();

// PATCH /api/v1/users/profile updates the signed-in user's profile.
userRouter.patch("/profile", authenticate, updateProfile);

// GET /api/v1/users returns the user list for administrators only.
userRouter.get("/", authenticate, verifyAdmin, getAdminUsers);

// PATCH /api/v1/users/:userId/verification changes an operator's status.
userRouter.patch(
  "/:userId/verification",
  authenticate,
  verifyAdmin,
  updateOperatorVerification,
);
