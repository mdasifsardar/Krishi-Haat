import { createHmac, timingSafeEqual } from "node:crypto";
import { db } from "../config/db.js";
import { User } from "../modules/user/user.model.js";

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

    const user = await User.findOne(
      { _id: session.userId },
      { projection: { role: 1 } },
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

// Restrict an authenticated route to one or more user roles.
export const authorizeRoles = (...allowedRoles) => (req, res, next) => {
  if (!req.authUser || !allowedRoles.includes(req.authUser.role)) {
    return res.status(403).json({
      success: false,
      message: "You do not have permission to access this resource.",
    });
  }

  return next();
};
