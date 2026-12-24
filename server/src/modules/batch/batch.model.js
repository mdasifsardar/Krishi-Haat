import { db } from "../../config/db.js";

// Harvest batch records posted by verified farmer operators.
export const batchCollection = db.collection("batches");
