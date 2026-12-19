import mongoose from "mongoose";
import dotenv from "dotenv";
import { fileURLToPath } from "node:url";

// Load the server environment even when Node is started from the repository root.
dotenv.config({ path: fileURLToPath(new URL("../../.env", import.meta.url)) });

export async function connectToMongoDB() {
  try {
    await mongoose.connect(process.env.DB_URL);
    console.log("You successfully connected to MongoDB!");
    return mongoose.connection;
  } catch (err) {
    console.dir(err);
    throw err;
  }
}

export const db = mongoose.connection.useDb("krishi-haat");
