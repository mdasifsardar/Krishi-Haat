import cors from "cors";
import express from "express";
import { router } from "./routes/index.js";
import { postStripeWebhook } from "./modules/payment/payment.controller.js";

const app = express();

app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || "http://localhost:3000",
    credentials: true,
  }),
);

// Stripe needs the untouched raw body to verify its webhook signature.
app.post(
  "/api/v1/payments/webhook",
  express.raw({ type: "application/json" }),
  postStripeWebhook,
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api/v1", router);

app.get("/", (_req, res) => {
  res.send("Hello, KrishiHaat API");
});

export default app;
