import mongoose from "mongoose";

// Better Auth owns the user documents; this model mirrors their collection
// so the admin API can query and update the same records with Mongoose.
const userSchema = new mongoose.Schema(
  {
    name: String,
    email: String,
    image: String,
    role: String,
    district: String,
    phone: String,
    farmName: String,
    isVerified: Boolean,
    createdAt: Date,
  },
  { strict: false, collection: "user" },
);

export const User =
  mongoose.models.User || mongoose.model("User", userSchema);
