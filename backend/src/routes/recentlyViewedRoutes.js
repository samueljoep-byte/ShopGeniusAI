
import express from "express";

import {
  addRecentlyViewed,
  getRecentlyViewed,
  clearRecentlyViewed,
} from "../controllers/recentlyViewedController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);

router.get("/", getRecentlyViewed);
router.post("/", addRecentlyViewed);
router.delete("/", clearRecentlyViewed);

export default router;
