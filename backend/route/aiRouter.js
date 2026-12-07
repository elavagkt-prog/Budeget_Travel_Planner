
import express from "express";

import authMiddleware from "../middleware/authMiddleware.js";
import aiRateLimiter from "../middleware/aiRateLimiter.js";
import { summarizeTask } from "../controllers/aiController.js";

const router = express.Router();

// Login required before using AI
router.use(authMiddleware);

// Rate limit AI requests
router.post(
  "/summarize-task/:taskId",
  aiRateLimiter,
  summarizeTask
);

export default router;
