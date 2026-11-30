
import mongoose from "mongoose";
import Product from "../models/Product.js";

import {
  createProductSchema,
  updateProductSchema
} from "../validators/productValidator.js";

// Escape special regular-expression characters
function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// ==========================================
// CREATE PRODUCT
// POST /api/v1/products
// ==========================================

export async function createProduct(req, res, next) {
  try {
    const validation = createProductSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: validation.error.issues
      });
    }

    const product = await Product.create(validation.data);

    return res.status(201).json({
      success: true,
      message: "Product created successfully",
      data: product
    });

  } catch (error) {
    next(error);
  }
}

// ==========================================
// GET ALL PRODUCTS
// SEARCH + FILTER + SORT + PAGINATION
// GET /api/v1/products
// ==========================================

export async function getProducts(req, res, next) {
  try {
    const {
      search,
      category,
      minPrice,
      maxPrice,
      sort = "newest",
      page = "1",
      limit = "10"
    } = req.query;

    // Validate pagination
    const pageNumber = Number(page);
    const limitNumber = Number(limit);

    if (
      !Number.isInteger(pageNumber) ||
      pageNumber < 1 ||
      !Number.isInteger(limitNumber) ||
      limitNumber < 1 ||
      limitNumber > 100
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid page or limit. Limit must be between 1 and 100."
      });
    }

    // Validate price range
    const min = minPrice === undefined ? undefined : Number(minPrice);
    const max = maxPrice === undefined ? undefined : Number(maxPrice);

    if (
      (min !== undefined && (!Number.isFinite(min) || min < 0)) ||
      (max !== undefined && (!Number.isFinite(max) || max < 0)) ||
      (min !== undefined && max !== undefined && min > max)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid price range"
      });
    }

    // Build MongoDB filter
    const filter = {
      isActive: true
    };

    // Search products by name, description or brand
    if (search) {
      const searchText = String(search).trim().slice(0, 100);

      if (searchText) {
        const safeSearch = escapeRegex(searchText);

        filter.$or = [
          {
            name: {
              $regex: safeSearch,
              $options: "i"
            }
          },
          {
            description: {
              $regex: safeSearch,
              $options: "i"
            }
          },
          {
            brand: {
              $regex: safeSearch,
              $options: "i"
            }
          }
        ];
      }
    }

    // Category filtering
    if (category) {
      filter.category = String(category).trim();
    }

    // Price filtering
    if (min !== undefined || max !== undefined) {
      filter.price = {};

      if (min !== undefined) {
        filter.price.$gte = min;
      }

      if (max !== undefined) {
        filter.price.$lte = max;
      }
    }

    // Sorting options
    const sortOptions = {
      newest: { createdAt: -1 },
      oldest: { createdAt: 1 },
      price_asc: { price: 1 },
      price_desc: { price: -1 },
      rating_desc: { rating: -1 }
    };

    if (!sortOptions[sort]) {
      return res.status(400).json({
        success: false,
        message: "Invalid sort option",
        allowedSortOptions: Object.keys(sortOptions)
      });
    }

    // Pagination calculation
    const skip = (pageNumber - 1) * limitNumber;

    // Fetch products and count matching documents concurrently
    const [products, totalProducts] = await Promise.all([
      Product.find(filter)
        .sort(sortOptions[sort])
        .skip(skip)
        .limit(limitNumber),

      Product.countDocuments(filter)
    ]);

    const totalPages = Math.ceil(totalProducts / limitNumber);

    return res.status(200).json({
      success: true,
      message: "Products retrieved successfully",
      data: products,
      pagination: {
        currentPage: pageNumber,
        limit: limitNumber,
        totalProducts,
        totalPages,
        hasNextPage: pageNumber < totalPages,
        hasPreviousPage: pageNumber > 1
      }
    });

  } catch (error) {
    next(error);
  }
}

// ==========================================
// GET PRODUCT BY ID
// GET /api/v1/products/:id
// ==========================================

export async function getProductById(req, res, next) {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID"
      });
    }

    const product = await Product.findById(id);

    if (!product || !product.isActive) {
      return res.status(404).json({
        success: false,
        message: "Product not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Product retrieved successfully",
      data: product
    });

  } catch (error) {
    next(error);
  }
}

// ==========================================
// UPDATE PRODUCT
// PUT /api/v1/products/:id
// ==========================================

export async function updateProduct(req, res, next) {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID"
      });
    }

    const validation = updateProductSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: validation.error.issues
      });
    }

    const product = await Product.findByIdAndUpdate(
      id,
      validation.data,
      {
        new: true,
        runValidators: true
      }
    );

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Product updated successfully",
      data: product
    });

  } catch (error) {
    next(error);
  }
}

// ==========================================
// DELETE PRODUCT (SOFT DELETE)
// DELETE /api/v1/products/:id
// ==========================================

export async function deleteProduct(req, res, next) {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID"
      });
    }

    const product = await Product.findByIdAndUpdate(
      id,
      {
        isActive: false
      },
      {
        new: true
      }
    );

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Product deactivated successfully"
    });

  } catch (error) {
    next(error);
  }
}
