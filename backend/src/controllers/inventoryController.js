
import Product from "../models/Product.js";

// GET /api/v1/inventory
export const getInventory = async (req, res) => {
  try {
    const products = await Product.find({})
      .select("name category brand price stock image isActive")
      .sort({ stock: 1 });

    res.status(200).json({
      success: true,
      count: products.length,
      data: products,
    });
  } catch (_error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch inventory",
    });
  }
};

// GET /api/v1/inventory/low-stock?threshold=10
export const getLowStockProducts = async (req, res) => {
  try {
    const threshold = Number(req.query.threshold ?? 10);

    if (!Number.isInteger(threshold) || threshold < 0) {
      return res.status(400).json({
        success: false,
        message: "Threshold must be a non-negative integer",
      });
    }

    const products = await Product.find({
      stock: { $lte: threshold },
    })
      .select("name category brand stock image isActive")
      .sort({ stock: 1 });

    res.status(200).json({
      success: true,
      threshold,
      count: products.length,
      data: products,
    });
  } catch (_error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch low-stock products",
    });
  }
};

// PATCH /api/v1/inventory/:id/stock
export const updateProductStock = async (req, res) => {
  try {
    const { stock } = req.body;

    if (
      stock === undefined ||
      !Number.isInteger(Number(stock)) ||
      Number(stock) < 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Stock must be a non-negative integer",
      });
    }

    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { $set: { stock: Number(stock) } },
      { new: true, runValidators: true }
    ).select("name stock category");

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Product stock updated successfully",
      data: product,
    });
  } catch (_error) {
    res.status(500).json({
      success: false,
      message: "Failed to update product stock",
    });
  }
};
