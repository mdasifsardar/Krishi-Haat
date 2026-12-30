import cors from "cors";
import express from "express";
import { router } from "./routes/index.js";

const app = express();

app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || "http://localhost:3000",
    credentials: true,
  }),
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api/v1", router);

app.get("/", (_req, res) => {
  res.send("Hello, KrishiHaat API");
});

export default app;
