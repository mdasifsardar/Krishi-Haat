import { db } from "../../config/db.js";

// Better Auth owns these documents; expose its collection to user services.
export const User = db.collection("user");
