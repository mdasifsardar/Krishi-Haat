import { Router } from "express";
import {
  authenticate,
  verifyAdmin,
  verifyOperator,
} from "../../middleware/auth.middleware.js";
import {
  getAdminOverview,
  getOperatorOverview,
} from "./dashboard.controller.js";

export const dashboardRouter = Router();

// Only admins can read admin overview numbers.
dashboardRouter.get(
  "/admin/overview",
  authenticate,
  verifyAdmin,
  getAdminOverview,
);

// Only operators can read operator overview numbers.
dashboardRouter.get(
  "/operator/overview",
  authenticate,
  verifyOperator,
  getOperatorOverview,
);
