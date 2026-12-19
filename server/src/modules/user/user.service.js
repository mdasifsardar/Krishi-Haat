import { createHmac, timingSafeEqual } from "node:crypto";
import mongoose from "mongoose";
import { User } from "./user.model.js";
import { db } from "../../config/db.js";

// Read and validate Better Auth's signed session cookie before admin actions.
const getAdminUser = async (req) => {
  const cookieHeader = req.headers.cookie || "";
  const cookie = cookieHeader
    .split(";")
    .map((part) => part.trim())
    .find((part) => /^(?:__Secure-)?better-auth[.-]session_token=/.test(part));

  if (!cookie || !process.env.BETTER_AUTH_SECRET) return null;

  const signedValue = decodeURIComponent(cookie.slice(cookie.indexOf("=") + 1));
  const separator = signedValue.lastIndexOf(".");
  if (separator < 1) return null;

  const token = signedValue.slice(0, separator);
  const providedSignature = Buffer.from(signedValue.slice(separator + 1));
  const expectedSignature = createHmac("sha256", process.env.BETTER_AUTH_SECRET)
    .update(token)
    .digest("base64");
  const expectedBuffer = Buffer.from(expectedSignature);

  if (
    providedSignature.length !== expectedBuffer.length ||
    !timingSafeEqual(providedSignature, expectedBuffer)
  ) {
    return null;
  }

  const session = await db.collection("session").findOne({
    token,
    expiresAt: { $gt: new Date() },
  });

  if (!session) return null;
  return User.findById(session.userId).select("role").lean();
};

// Return users with optional role filtering and safe admin-table fields only.
export const fetchAdminUsers = async (req) => {
  const admin = await getAdminUser(req);
  if (!admin) {
    const error = new Error("Admin access is required.");
    error.status = 403;
    throw error;
  }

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

// Change verification only for operator accounts, with admin authorization.
export const setOperatorVerification = async (req) => {
  const admin = await getAdminUser(req);
  if (!admin) {
    const error = new Error("Admin access is required.");
    error.status = 403;
    throw error;
  }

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
