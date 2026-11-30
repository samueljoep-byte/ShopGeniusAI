
import mongoose from "mongoose";
import User from "../models/User.js";
import Order from "../models/Order.js";

export const getAllCustomers = async (req, res, next) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 10));
    const search = req.query.search?.trim() || "";

    const filter = { role: "customer" };

    if (search) {
      const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.$or = [
        { name: { $regex: escapedSearch, $options: "i" } },
        { email: { $regex: escapedSearch, $options: "i" } },
      ];
    }

    const [customers, totalCustomers] = await Promise.all([
      User.find(filter)
        .select("name email role createdAt")
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),

      User.countDocuments(filter),
    ]);

    const customerIds = customers.map((customer) => customer._id);

    const orderStats = await Order.aggregate([
      { $match: { user: { $in: customerIds } } },
      {
        $group: {
          _id: "$user",
          totalOrders: { $sum: 1 },
          totalOrderValue: { $sum: "$total" },
        },
      },
    ]);

    const statsMap = new Map(
      orderStats.map((item) => [String(item._id), item])
    );

    const results = customers.map((customer) => ({
      ...customer,
      totalOrders: statsMap.get(String(customer._id))?.totalOrders || 0,
      totalOrderValue: statsMap.get(String(customer._id))?.totalOrderValue || 0,
    }));

    res.status(200).json({
      success: true,
      data: {
        customers: results,
        pagination: {
          currentPage: page,
          totalPages: Math.ceil(totalCustomers / limit),
          totalCustomers,
          limit,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getCustomerDetails = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid customer ID.",
      });
    }

    const customer = await User.findOne({
      _id: id,
      role: "customer",
    })
      .select("name email role createdAt")
      .lean();

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: "Customer not found.",
      });
    }

    const orders = await Order.find({ user: id })
      .select(
        "items subtotal shippingFee discountAmount total paymentMethod paymentStatus orderStatus createdAt"
      )
      .sort({ createdAt: -1 })
      .lean();

    const totalOrderValue = orders.reduce(
      (sum, order) => sum + (Number(order.total) || 0),
      0
    );

    res.status(200).json({
      success: true,
      data: {
        customer,
        statistics: {
          totalOrders: orders.length,
          totalOrderValue,
        },
        orders,
      },
    });
  } catch (error) {
    next(error);
  }
};
