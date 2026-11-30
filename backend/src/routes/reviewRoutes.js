
import express from "express";
import {
  createReview,
  getProductReviews,
  getAllReviews,
  moderateReview,
} from "../controllers/reviewController.js";
import {
  protect,
  authorizeRoles,
} from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/product/:productId", getProductReviews);

router.post("/", protect, createReview);

router.get(
  "/admin",
  protect,
  authorizeRoles("admin"),
  getAllReviews
);

router.patch(
  "/admin/:id/moderate",
  protect,
  authorizeRoles("admin"),
  moderateReview
);

export default router;
