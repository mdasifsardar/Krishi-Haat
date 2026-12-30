import { Router } from "express";
import { deleteHistory, getHistory, postChat } from "./ai.controller.js";

export const aiRouter = Router();

// Simple per-IP rate limit so public AI chat cannot abuse the Gemini quota.
const chatRequests = new Map();
const WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const MAX_REQUESTS_PER_WINDOW = 20;

const aiRateLimit = (req, res, next) => {
  const key = req.ip || req.headers["x-forwarded-for"] || "unknown";
  const now = Date.now();
  const recent = (chatRequests.get(key) || []).filter(
    (time) => now - time < WINDOW_MS,
  );

  if (recent.length >= MAX_REQUESTS_PER_WINDOW) {
    return res.status(429).json({
      success: false,
      message:
        "You have sent many questions in a short time. Please wait a few minutes and try again.",
    });
  }

  recent.push(now);
  chatRequests.set(key, recent);
  if (chatRequests.size > 1000) chatRequests.clear();

  return next();
};

// Public AI endpoints (usable by guests and logged-in users).
aiRouter.post("/chat", aiRateLimit, postChat);
aiRouter.get("/history/:chatId", getHistory);
aiRouter.delete("/history/:chatId", deleteHistory);
