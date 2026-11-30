
import Product from "../models/Product.js";
import Order from "../models/Order.js";
import Cart from "../models/Cart.js";

export const getRecommendations = async (req, res, next) => {
  try {
    let recommendations = [];
    let basedOn = "popular products";

    // Personalize recommendations for logged-in customers
    if (req.user?._id) {
      const userId = req.user._id;

      const [orders, cart] = await Promise.all([
        Order.find({ user: userId }).select("items.product"),
        Cart.findOne({ user: userId }).select("items.product"),
      ]);

      const purchasedIds = orders.flatMap((order) =>
        order.items
          .map((item) => item.product?.toString())
          .filter(Boolean)
      );

      const cartIds = (cart?.items || [])
        .map((item) => item.product?.toString())
        .filter(Boolean);

      const excludedIds = [
        ...new Set([...purchasedIds, ...cartIds]),
      ];

      const sourceIds = [
        ...new Set([...purchasedIds, ...cartIds]),
      ];

      const sourceProducts = sourceIds.length
        ? await Product.find({
            _id: { $in: sourceIds },
          }).select("category")
        : [];

      const categories = [
        ...new Set(
          sourceProducts
            .map((product) => product.category)
            .filter(Boolean)
        ),
      ];

      if (categories.length > 0) {
        recommendations = await Product.find({
          isActive: true,
          stock: { $gt: 0 },
          category: { $in: categories },
          _id: { $nin: excludedIds },
        })
          .sort({ rating: -1, createdAt: -1 })
          .limit(8);

        if (recommendations.length > 0) {
          basedOn = "customer interests";
        }
      }

      // Fall back to popular products
      if (recommendations.length === 0) {
        recommendations = await Product.find({
          isActive: true,
          stock: { $gt: 0 },
          _id: { $nin: excludedIds },
        })
          .sort({ rating: -1, createdAt: -1 })
          .limit(8);
      }
    } else {
      // Guest visitors see popular products
      recommendations = await Product.find({
        isActive: true,
        stock: { $gt: 0 },
      })
        .sort({ rating: -1, createdAt: -1 })
        .limit(8);
    }

    res.status(200).json({
      success: true,
      message: "Product recommendations generated.",
      data: {
        recommendations,
        count: recommendations.length,
        basedOn,
      },
    });
  } catch (error) {
    next(error);
  }
};
