import { Router } from "express";
import { userRouter } from "../modules/user/user.routes.js";
import { dashboardRouter } from "../modules/dashboard/dashboard.routes.js";
import { adminRouter } from "../modules/admin/admin.routes.js";

export const router = Router();

// Send user API requests to the user module.
router.use("/users", userRouter);

// Send dashboard API requests to the dashboard module.
router.use("/dashboard", dashboardRouter);
router.use("/admin", adminRouter);
