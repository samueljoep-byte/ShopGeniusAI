
import express from "express";
import {
  createCoupon,
  getAllCoupons,
  validateCoupon,
  deactivateCoupon,
} from "../controllers/couponController.js";
import { protect, authorizeRoles } from "../middleware/authMiddleware.js";

const router = express.Router();

// Customers must be logged in to validate coupons.
router.post("/validate", protect, validateCoupon);

// Admin-only management.
router.use(protect, authorizeRoles("admin"));
router.get("/", getAllCoupons);
router.post("/", createCoupon);
router.patch("/:id/deactivate", deactivateCoupon);

export default router;
