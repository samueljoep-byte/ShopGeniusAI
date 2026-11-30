
import express from "express";
import {
  getInventory,
  getLowStockProducts,
  updateProductStock,
} from "../controllers/inventoryController.js";

import {
  protect,
  authorizeRoles,
} from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect, authorizeRoles("admin"));

router.get("/", getInventory);
router.get("/low-stock", getLowStockProducts);
router.patch("/:id/stock", updateProductStock);

export default router;
