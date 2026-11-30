
import Review from "../models/Review.js";
import Product from "../models/Product.js";
import Order from "../models/Order.js";

// Create or update a review
export const createReview = async (req, res, next) => {
  try {
    const { productId, rating, title, comment } = req.body;

    if (
      !productId ||
      !Number.isInteger(Number(rating)) ||
      Number(rating) < 1 ||
      Number(rating) > 5 ||
      !title?.trim() ||
      !comment?.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Provide a product, rating (1-5), title and comment.",
      });
    }

    const product = await Product.findById(productId);

    if (!product || !product.isActive) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    const purchase = await Order.findOne({
      user: req.user._id,
      "items.product": productId,
      orderStatus: "delivered",
    });

    const review = await Review.findOneAndUpdate(
      { product: productId, user: req.user._id },
      {
        rating: Number(rating),
        title: title.trim(),
        comment: comment.trim(),
        isVerifiedPurchase: Boolean(purchase),
        isApproved: true,
      },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    );

    return res.status(200).json({
      success: true,
      message: "Review submitted successfully.",
      data: { review },
    });
  } catch (error) {
    next(error);
  }
};

// Get approved reviews for a product
export const getProductReviews = async (req, res, next) => {
  try {
    const reviews = await Review.find({
      product: req.params.productId,
      isApproved: true,
    })
      .populate("user", "name")
      .sort({ createdAt: -1 });

    const averageRating =
      reviews.length === 0
        ? 0
        : reviews.reduce((sum, review) => sum + review.rating, 0) /
          reviews.length;

    return res.status(200).json({
      success: true,
      data: {
        reviews,
        totalReviews: reviews.length,
        averageRating: Number(averageRating.toFixed(1)),
      },
    });
  } catch (error) {
    next(error);
  }
};

// Admin: view all reviews
export const getAllReviews = async (req, res, next) => {
  try {
    const reviews = await Review.find()
      .populate("user", "name email")
      .populate("product", "name")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: { reviews },
    });
  } catch (error) {
    next(error);
  }
};

// Admin: approve or hide a review
export const moderateReview = async (req, res, next) => {
  try {
    const { isApproved } = req.body;

    if (typeof isApproved !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "isApproved must be true or false.",
      });
    }

    const review = await Review.findByIdAndUpdate(
      req.params.id,
      { isApproved },
      { new: true, runValidators: true }
    );

    if (!review) {
      return res.status(404).json({
        success: false,
        message: "Review not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Review moderation updated.",
      data: { review },
    });
  } catch (error) {
    next(error);
  }
};
