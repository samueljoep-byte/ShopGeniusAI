
import Order from "../models/Order.js";
import Product from "../models/Product.js";
import User from "../models/User.js";

export const getAdminAnalytics = async (req, res, next) => {
  try {
    const startDate = new Date();
    startDate.setMonth(startDate.getMonth() - 5);
    startDate.setDate(1);
    startDate.setHours(0, 0, 0, 0);

    const activeOrdersFilter = {
      orderStatus: { $ne: "cancelled" },
    };

    const [
      totalProducts,
      totalCustomers,
      totalOrders,
      cancelledOrders,
      totalOrderValue,
      monthlyOrders,
      orderStatuses,
    ] = await Promise.all([
      Product.countDocuments({ isActive: true }),
      User.countDocuments({ role: "customer" }),
      Order.countDocuments(),
      Order.countDocuments({ orderStatus: "cancelled" }),

      Order.aggregate([
        { $match: activeOrdersFilter },
        {
          $group: {
            _id: null,
            total: { $sum: "$total" },
          },
        },
      ]),

      Order.aggregate([
        {
          $match: {
            ...activeOrdersFilter,
            createdAt: { $gte: startDate },
          },
        },
        {
          $group: {
            _id: {
              $dateToString: {
                format: "%Y-%m",
                date: "$createdAt",
              },
            },
            orders: { $sum: 1 },
            orderValue: { $sum: "$total" },
          },
        },
        { $sort: { _id: 1 } },
      ]),

      Order.aggregate([
        {
          $group: {
            _id: "$orderStatus",
            count: { $sum: 1 },
          },
        },
        { $sort: { count: -1 } },
      ]),
    ]);

    return res.status(200).json({
      success: true,
      data: {
        summary: {
          totalProducts,
          totalCustomers,
          totalOrders,
          cancelledOrders,
          totalOrderValue: totalOrderValue[0]?.total || 0,
        },
        monthlyOrders,
        orderStatuses,
      },
    });
  } catch (error) {
    next(error);
  }
};
