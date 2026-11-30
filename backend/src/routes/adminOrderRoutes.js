
import express from "express";

import {
  getAllOrders,
  getAdminOrderById,
  updateOrderStatus,
} from "../controllers/adminOrderController.js";

import {
  protect,
  authorizeRoles,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// All routes require admin authentication
router.use(protect, authorizeRoles("admin"));

// GET /api/v1/admin/orders
router.get("/", getAllOrders);

// GET /api/v1/admin/orders/:id
router.get("/:id", getAdminOrderById);

router.patch("/:id/status", updateOrderStatus);

export default router;
