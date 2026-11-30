
import express from "express";

import {
  getAllCustomers,
  getCustomerDetails,
} from "../controllers/adminCustomerController.js";

import {
  protect,
  authorizeRoles,
} from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect, authorizeRoles("admin"));

router.get("/", getAllCustomers);
router.get("/:id", getCustomerDetails);

export default router;
