import { db } from "../../config/db.js";

// Payment records for buyer pre-orders.
export const paymentCollection = db.collection("payments");
