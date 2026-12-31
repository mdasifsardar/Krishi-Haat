import { createLocalJWKSet, jwtVerify } from "jose";
import { ObjectId } from "mongodb";
import { db } from "../config/db.js";
import { ROLES } from "../constants/roles.js";
import { userCollection } from "../modules/user/user.model.js";

// Read the public keys that Better Auth's JWT plugin stores in the shared
// MongoDB "jwks" collection. These are the same keys served at /api/auth/jwks,
// so the API never depends on fetching the client URL over HTTP.
const getJwks = async () => {
  const rows = await db.collection("jwks").find({}).toArray();
  if (rows.length === 0) return null;

  const keys = rows.map((row) => {
    const publicKey =
      typeof row.publicKey === "string"
        ? JSON.parse(row.publicKey)
        : row.publicKey;

    return {
      ...publicKey,
      alg: row.alg || publicKey.alg || "EdDSA",
      kid: String(row._id),
      use: "sig",
    };
  });

  return createLocalJWKSet({ keys });
};

// Verify the Bearer JWT against Better Auth's JWKS and load the matching user.
export const authenticate = async (req, res, next) => {
  try {
    const token = String(req.headers.authorization || "")
      .replace(/^Bearer\s+/i, "")
      .trim();

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Authentication token is required.",
      });
    }

    const jwks = await getJwks();
    if (!jwks) {
      return res.status(503).json({
        success: false,
        message: "Authentication keys are not ready. Sign in again to create them.",
      });
    }

    const { payload } = await jwtVerify(token, jwks);

    const userId = String(payload.sub || payload.id || "");
    const filter = /^[a-f\d]{24}$/i.test(userId)
      ? { _id: new ObjectId(userId) }
      : { _id: userId };

    const user = await userCollection.findOne(filter, {
      projection: {
        role: 1,
        email: 1,
        name: 1,
        image: 1,
        farmName: 1,
        isVerified: 1,
        phone: 1,
        district: 1,
        address: 1,
      },
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "The token user could not be found.",
      });
    }

    req.authUser = user;
    return next();
  } catch (error) {
    const isJwtError = [
      "ERR_JWKS_NO_MATCHING_KEY",
      "ERR_JWT_CLAIM_VALIDATION_FAILED",
      "ERR_JWT_EXPIRED",
      "ERR_JWT_INVALID",
      "ERR_JWS_INVALID",
      "ERR_JWS_SIGNATURE_VERIFICATION_FAILED",
      "ERR_JWKS_INVALID",
    ].includes(error?.code);

    return res.status(isJwtError ? 401 : 500).json({
      success: false,
      message: isJwtError
        ? "Authentication token is invalid or has expired."
        : error.message || "Could not authenticate the request.",
    });
  }
};

// Normalize stored roles so a stray space or casing never blocks a valid account.
const normalizeRole = (role) =>
  typeof role === "string" ? role.trim().toLowerCase() : "";

// Build a guard that allows only the declared roles. Use after authenticate.
export const requireRoles = (...allowedRoles) => {
  const roles = allowedRoles.map(normalizeRole);

  return (req, res, next) => {
    const currentRole = normalizeRole(req.authUser?.role);

    if (!roles.includes(currentRole)) {
      return res.status(403).json({
        success: false,
        message: `${roles.join(" or ")} access only. You are signed in as ${req.authUser?.email || "unknown"} (${currentRole || "no role"}).`,
      });
    }

    return next();
  };
};

// One guard per declared role; each route allows only its owning role.
export const verifyUser = requireRoles(ROLES.BUYER);
export const verifyOperator = requireRoles(ROLES.OPERATOR);
export const verifyAdmin = requireRoles(ROLES.ADMIN);
