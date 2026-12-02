
import express from "express";

import {
  searchProductImages,
  bulkImportDemoProducts,
  repairProductImages,
  syncCatalogueSpecifications
} from "../controllers/productImageController.js";

import {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct
} from "../controllers/productController.js";


import {
  protect,
  authorizeRoles
} from "../middleware/authMiddleware.js";

const router = express.Router();

// Public routes
router.get("/", getProducts);
router.get("/images/search", searchProductImages);
router.post(
  "/images/repair",
  protect,
  authorizeRoles("admin"),
  repairProductImages
);
router.post("/specifications/sync", protect, authorizeRoles("admin"), syncCatalogueSpecifications);
router.get("/:id", getProductById);

// Admin-only bulk import
router.post(
  "/bulk-import",
  protect,
  authorizeRoles("admin"),
  bulkImportDemoProducts
);

// Admin-only product management
router.post(
  "/",
  protect,
  authorizeRoles("admin"),
  createProduct
);

router.put(
  "/:id",
  protect,
  authorizeRoles("admin"),
  updateProduct
);

router.delete(
  "/:id",
  protect,
  authorizeRoles("admin"),
  deleteProduct
);

export default router;
