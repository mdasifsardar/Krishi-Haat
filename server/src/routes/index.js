import { Router } from 'express';
import { userRouter } from "../modules/user/user.routes.js";

export const router = Router();

// Keep user administration grouped under the versioned API routes.
router.use("/users", userRouter);
