
import RecentlyViewed from "../models/RecentlyViewed.js";
import Product from "../models/Product.js";

export const addRecentlyViewed = async (req, res, next) => {
  try {
    const { productId } = req.body;

    if (!productId || !/^[0-9a-fA-F]{24}$/.test(productId)) {
      return res.status(400).json({
        success: false,
        message: "Valid productId is required.",
      });
    }

    const product = await Product.findOne({
      _id: productId,
      isActive: true,
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    let history = await RecentlyViewed.findOne({
      user: req.user._id,
    });

    if (!history) {
      history = new RecentlyViewed({
        user: req.user._id,
        products: [],
      });
    }

    history.products = history.products.filter(
      (item) => item.product.toString() !== productId
    );

    history.products.unshift({
      product: product._id,
      viewedAt: new Date(),
    });

    history.products = history.products.slice(0, 20);

    await history.save();

    res.status(200).json({
      success: true,
      message: "Recently viewed product saved.",
    });
  } catch (error) {
    next(error);
  }
};

export const getRecentlyViewed = async (req, res, next) => {
  try {
    const history = await RecentlyViewed.findOne({
      user: req.user._id,
    }).populate({
      path: "products.product",
      match: { isActive: true },
    });

    const products = (history?.products || [])
      .filter((item) => item.product)
      .map((item) => ({
        ...item.product.toObject(),
        viewedAt: item.viewedAt,
      }));

    res.status(200).json({
      success: true,
      data: { products },
    });
  } catch (error) {
    next(error);
  }
};

export const clearRecentlyViewed = async (req, res, next) => {
  try {
    await RecentlyViewed.findOneAndUpdate(
      { user: req.user._id },
      { $set: { products: [] } }
    );

    res.status(200).json({
      success: true,
      message: "Recently viewed history cleared.",
    });
  } catch (error) {
    next(error);
  }
};
