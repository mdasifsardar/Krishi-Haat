import { db } from "../../config/db.js";

// Better Auth stores accounts in the "user" collection; share that collection
// with the user feature instead of creating a second account collection.
export const userCollection = db.collection("user");
