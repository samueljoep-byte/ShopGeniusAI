
import express from "express";
import { createProductDescription } from "../controllers/aiController.js";
import { protect, authorizeRoles } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect, authorizeRoles("admin"));

router.post("/product-description", createProductDescription);

export default router;
