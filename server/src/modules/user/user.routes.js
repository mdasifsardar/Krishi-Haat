import { Router } from "express";
import {
  getAdminUsers,
  updateOperatorVerification,
} from "./user.controller.js";

export const userRouter = Router();

// Admin user-management endpoints.
userRouter.get("/", getAdminUsers);
userRouter.patch("/:userId/verification", updateOperatorVerification);
