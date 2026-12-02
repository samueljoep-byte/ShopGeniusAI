import express from "express";
import { chatWithAI } from "../controllers/chatbotController.js";
import { chatbotLimiter } from "../middleware/securityMiddleware.js";

const router = express.Router();

// Public shopping assistant. Customers do not need to log in.
router.post("/", chatbotLimiter, chatWithAI);

export default router;
