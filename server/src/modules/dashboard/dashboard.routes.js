import { Router } from "express";
import { authenticate, authorizeRoles } from "../../middleware/auth.middleware.js";
import {
  getAdminOverview,
  getOperatorOverview,
} from "./dashboard.controller.js";

export const dashboardRouter = Router();

// Protect overview data and enforce the role for each dashboard endpoint.
dashboardRouter.get(
  "/admin/overview",
  authenticate,
  authorizeRoles("admin"),
  getAdminOverview,
);
dashboardRouter.get(
  "/operator/overview",
  authenticate,
  authorizeRoles("operator"),
  getOperatorOverview,
);
