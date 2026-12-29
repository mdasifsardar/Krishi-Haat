import { createHmac, timingSafeEqual } from "node:crypto";
import { db } from "../config/db.js";
import { ROLES } from "../constants/roles.js";
import { userCollection } from "../modules/user/user.model.js";

// Authenticate a request using the Better Auth session cookie.
export const authenticate = async (req, res, next) => {
  try {
    if (!process.env.BETTER_AUTH_SECRET) {
      return res.status(500).json({
        success: false,
        message: "Server is missing BETTER_AUTH_SECRET.",
      });
    }

    const cookie = (req.headers.cookie || "")
      .split(";")
      .map((part) => part.trim())
      .find((part) => /^(?:__Secure-)?better-auth[.-]session_token=/.test(part));

    if (!cookie) {
      return res.status(401).json({
        success: false,
        message: "No Better Auth session cookie reached the API.",
      });
    }

    const signedValue = decodeURIComponent(cookie.slice(cookie.indexOf("=") + 1));
    const separator = signedValue.lastIndexOf(".");
    if (separator < 1) {
      return res.status(401).json({
        success: false,
        message: "The Better Auth session cookie is invalid.",
      });
    }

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
      return res.status(401).json({
        success: false,
        message: "The Better Auth session signature is invalid.",
      });
    }

    const session = await db.collection("session").findOne({
      token,
      expiresAt: { $gt: new Date() },
    });

    if (!session) {
      return res.status(401).json({
        success: false,
        message: "The Better Auth session was not found or has expired.",
      });
    }

    const user = await userCollection.findOne(
      { _id: session.userId },
      {
        projection: {
          role: 1,
          email: 1,
          name: 1,
          farmName: 1,
          isVerified: 1,
          phone: 1,
          district: 1,
          address: 1,
        },
      },
    );
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "The session user could not be found.",
      });
    }

    req.authUser = user;
    return next();
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Could not authenticate the request.",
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
        message: `${roles.join(" or ")} access only.`,
      });
    }

    return next();
  };
};

// One guard per declared role; each route allows only its owning role.
export const verifyUser = requireRoles(ROLES.BUYER);
export const verifyOperator = requireRoles(ROLES.OPERATOR);
export const verifyAdmin = requireRoles(ROLES.ADMIN);
