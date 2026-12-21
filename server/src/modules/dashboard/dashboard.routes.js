import { Router } from "express";
import {
  authenticate,
  verifyAdmin,
  verifyOperator,
  verifyUser,
} from "../../middleware/auth.middleware.js";
import {
  getAdminOverview,
  getOperatorOverview,
  getUserOverview,
} from "./dashboard.controller.js";

export const dashboardRouter = Router();

// Each overview is readable only by the role that owns that workspace.
dashboardRouter.get(
  "/admin/overview",
  authenticate,
  verifyAdmin,
  getAdminOverview,
);

dashboardRouter.get(
  "/operator/overview",
  authenticate,
  verifyOperator,
  getOperatorOverview,
);

dashboardRouter.get(
  "/user/overview",
  authenticate,
  verifyUser,
  getUserOverview,
);
