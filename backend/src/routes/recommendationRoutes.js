import express from "express";
import { getRecommendations } from "../controllers/recommendationController.js";
import { optionalProtect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", optionalProtect, getRecommendations);

export default router;