import express from "express";
import { getAdminAnalytics } from "../controllers/adminAnalyticsController.js";
import {
  protect,
  authorizeRoles,
} from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect, authorizeRoles("admin"));

router.get("/", getAdminAnalytics);

export default router;
