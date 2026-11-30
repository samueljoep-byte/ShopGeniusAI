
import express from "express";
import { chatWithAI } from "../controllers/chatbotController.js";

const router = express.Router();

// Public shopping assistant.
// Customers can ask product questions without logging in.
router.post("/", chatWithAI);

export default router;
