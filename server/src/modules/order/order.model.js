import { db } from "../../config/db.js";

// Pre-order records placed by buyers against harvest batches.
export const orderCollection = db.collection("orders");
