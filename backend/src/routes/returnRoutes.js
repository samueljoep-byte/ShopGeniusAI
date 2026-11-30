
import express from "express";

import {
  cancelOrder,
  requestReturn,
  updateReturnRequest,
  updateRefundStatus
} from "../controllers/returnController.js";

import {
  protect,
  authorizeRoles
} from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);

// Customer routes
router.patch("/cancel/:id", cancelOrder);
router.post("/request/:id", requestReturn);

// Admin routes
router.patch(
  "/admin/:id",
  authorizeRoles("admin"),
  updateReturnRequest
);

router.patch(
  "/admin/:id/refund",
  authorizeRoles("admin"),
  updateRefundStatus
);

export default router;
