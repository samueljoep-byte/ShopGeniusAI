import express from "express";
import {
  getHealth,
  getReadiness
} from "../controllers/healthController.js";

const router = express.Router();

// Liveness: confirms that the Node.js process and API are responding.
router.get("/health", getHealth);

// Readiness: confirms that required database connectivity is available.
router.get("/ready", getReadiness);

export default router;
