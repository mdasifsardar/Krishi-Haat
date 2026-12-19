import { MongoClient } from "mongodb";
import "dotenv/config";

// Read DB_URL from the server's .env file and create the MongoDB connection.
const client = new MongoClient(process.env.DB_URL);
export const db = client.db("krishi-haat");

// Connect once when the server starts.
export async function connectToMongoDB() {
  try {
    await client.connect();
    console.log("Connected to MongoDB.");
    return db;
  } catch (err) {
    console.error("Could not connect to MongoDB:", err.message);
    throw err;
  }
}
