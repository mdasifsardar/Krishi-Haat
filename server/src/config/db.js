import { MongoClient } from "mongodb";
import dotenv from "dotenv";
import { fileURLToPath } from "node:url";

// Load the server environment even when Node is started from the repository root.
dotenv.config({ path: fileURLToPath(new URL("../../.env", import.meta.url)) });

// Use the native MongoDB driver for the server database connection.
const client = new MongoClient(process.env.DB_URL);
export const db = client.db("krishi-haat");

export async function connectToMongoDB() {
  try {
    await client.connect();
    console.log("You successfully connected to MongoDB!");
    return db;
  } catch (err) {
    console.dir(err);
    throw err;
  }
}
