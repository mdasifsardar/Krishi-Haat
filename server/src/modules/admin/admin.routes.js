import { Router } from "express";
import { authenticate, verifyAdmin } from "../../middleware/auth.middleware.js";
import { createCrop, deleteCrop, getBatches, getCrops, getTransactions, updateCrop, updateCropStatus } from "./admin.controller.js";

export const adminRouter = Router();
adminRouter.use(authenticate, verifyAdmin);
adminRouter.get("/crops", getCrops);
adminRouter.post("/crops", createCrop);
adminRouter.patch("/crops/:cropId", updateCrop);
adminRouter.patch("/crops/:cropId/status", updateCropStatus);
adminRouter.delete("/crops/:cropId", deleteCrop);
adminRouter.get("/batches", getBatches);
adminRouter.get("/transactions", getTransactions);

