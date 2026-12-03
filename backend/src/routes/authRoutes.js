import express from "express";

import {
  register,
  login,
  getMe,
  logout
} from "../controllers/authController.js";

import { protect } from "../middleware/authMiddleware.js";
import { authLimiter } from "../middleware/securityMiddleware.js";

const router = express.Router();

router.post("/register", authLimiter, register);
router.post("/login", authLimiter, login);
router.get("/me", protect, getMe);

// Logout must work even when the access token has expired or is invalid.
router.post("/logout", logout);

export default router;
