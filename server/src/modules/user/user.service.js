import mongoose from "mongoose";
import { User } from "./user.model.js";

// Return users with optional role filtering and safe admin-table fields only.
export const fetchAdminUsers = async (req) => {
  const role = req.query.role;
  const allowedRoles = ["user", "operator", "admin"];
  if (role && !allowedRoles.includes(role)) {
    const error = new Error("Role filter is invalid.");
    error.status = 400;
    throw error;
  }

  const filter = role ? { role } : {};
  const [users, total] = await Promise.all([
    User.find(filter)
      .select("name email image role district isVerified createdAt")
      .sort({ createdAt: -1 })
      .lean(),
    User.countDocuments(filter),
  ]);

  return { users, total };
};

// Change verification only for operator accounts after route middleware authorization.
export const setOperatorVerification = async (req) => {
  const { isVerified } = req.body;
  if (typeof isVerified !== "boolean") {
    const error = new Error("isVerified must be a boolean.");
    error.status = 400;
    throw error;
  }

  if (!mongoose.isValidObjectId(req.params.userId)) {
    const error = new Error("Operator account was not found.");
    error.status = 404;
    throw error;
  }

  const user = await User.findOneAndUpdate(
    { _id: req.params.userId, role: "operator" },
    { $set: { isVerified } },
    { new: true, runValidators: true },
  )
    .select("name email image role district isVerified createdAt")
    .lean();

  if (!user) {
    const error = new Error("Operator account was not found.");
    error.status = 404;
    throw error;
  }

  return user;
};
