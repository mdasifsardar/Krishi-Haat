import { Router } from "express";
import { authenticate, verifyOperator } from "../../middleware/auth.middleware.js";
import {
  getActiveCrops,
  getBatch,
  getBatches,
  getMyBatches,
  patchBatch,
  postBatch,
  removeBatch,
} from "./batch.controller.js";

export const batchRouter = Router();

// Public harvest batch listing (search/filter/sort/pagination) and details.
batchRouter.get("/", getBatches);

// Operator-only reads used by the add-batch form and my-batches table.
batchRouter.get("/crops", authenticate, getActiveCrops);
batchRouter.get("/mine", authenticate, verifyOperator, getMyBatches);
batchRouter.post("/", authenticate, verifyOperator, postBatch);
batchRouter.patch("/:batchId", authenticate, verifyOperator, patchBatch);
batchRouter.delete("/:batchId", authenticate, verifyOperator, removeBatch);

batchRouter.get("/:batchId", getBatch);
