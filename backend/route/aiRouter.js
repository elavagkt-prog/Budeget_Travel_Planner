
import express from "express";
import { askAI } from "../controllers/aiController.js";
import aiRateLimiter from "../middleware/aiRateLimiter.js";

const router = express.Router();

router.post("/ask", aiRateLimiter, askAI);

export default router;
