import { ObjectId } from "mongodb";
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
  const projection = {
    name: 1,
    email: 1,
    image: 1,
    role: 1,
    district: 1,
    isVerified: 1,
    createdAt: 1,
  };
  const [users, total] = await Promise.all([
    User.find(filter, { projection }).sort({ createdAt: -1 }).toArray(),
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

  if (!/^[a-f\d]{24}$/i.test(req.params.userId)) {
    const error = new Error("Operator account was not found.");
    error.status = 404;
    throw error;
  }

  const userId = new ObjectId(req.params.userId);
  const filter = { _id: userId, role: "operator" };
  const result = await User.updateOne(filter, { $set: { isVerified } });

  if (result.matchedCount === 0) {
    const error = new Error("Operator account was not found.");
    error.status = 404;
    throw error;
  }

  const user = await User.findOne(filter, {
    projection: {
      name: 1,
      email: 1,
      image: 1,
      role: 1,
      district: 1,
      isVerified: 1,
      createdAt: 1,
    },
  });

  return user;
};
