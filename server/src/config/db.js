import mongoose from "mongoose";
import "dotenv/config";

export async function connectToMongoDB() {
  try {
    await mongoose.connect(process.env.DB_URL, { dbName: "krishi-haat" });
    console.log("You successfully connected to MongoDB!");
    return mongoose.connection;
  } catch (err) {
    console.dir(err);
    throw err;
  }
}

export const db = mongoose.connection.useDb("krishi-haat");
