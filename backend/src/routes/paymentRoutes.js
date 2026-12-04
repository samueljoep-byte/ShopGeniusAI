
import express from "express";

import {
  createPaymentOrder,
  verifyPayment,
  handleRazorpayWebhook,
} from "../controllers/paymentController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// Public endpoint, authenticated using Razorpay webhook signature
router.post("/webhook", handleRazorpayWebhook);

// Customer payment endpoints
router.use(protect);

router.post("/create-order", createPaymentOrder);
router.post("/verify", verifyPayment);

export default router;
