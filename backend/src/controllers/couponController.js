
import Coupon from "../models/Coupon.js";

export const createCoupon = async (req, res, next) => {
  try {
    const {
      code,
      description,
      discountType,
      discountValue,
      maxDiscount,
      minOrderAmount,
      usageLimit,
      expiresAt,
    } = req.body;

    if (
      !code ||
      !["percentage", "fixed"].includes(discountType) ||
      !Number.isFinite(Number(discountValue)) ||
      Number(discountValue) <= 0 ||
      !expiresAt ||
      new Date(expiresAt) <= new Date()
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid coupon details.",
      });
    }

    if (
      discountType === "percentage" &&
      Number(discountValue) > 100
    ) {
      return res.status(400).json({
        success: false,
        message: "Percentage discount cannot exceed 100.",
      });
    }

    const coupon = await Coupon.create({
      code: code.trim().toUpperCase(),
      description,
      discountType,
      discountValue: Number(discountValue),
      maxDiscount: maxDiscount == null ? null : Number(maxDiscount),
      minOrderAmount: Number(minOrderAmount || 0),
      usageLimit: Number(usageLimit || 100),
      expiresAt,
    });

    res.status(201).json({
      success: true,
      data: coupon,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "This coupon code already exists.",
      });
    }
    next(error);
  }
};

export const getAllCoupons = async (req, res, next) => {
  try {
    const coupons = await Coupon.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: coupons,
    });
  } catch (error) {
    next(error);
  }
};

export const validateCoupon = async (req, res, next) => {
  try {
    const code = String(req.body.code || "").trim().toUpperCase();
    const subtotal = Number(req.body.subtotal);

    if (!code || !Number.isFinite(subtotal) || subtotal < 0) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid coupon code and subtotal.",
      });
    }

    const coupon = await Coupon.findOne({ code, isActive: true });

    if (!coupon) {
      return res.status(404).json({
        success: false,
        message: "Invalid or inactive coupon.",
      });
    }

    if (coupon.expiresAt <= new Date()) {
      return res.status(400).json({
        success: false,
        message: "This coupon has expired.",
      });
    }

    if (coupon.usedCount >= coupon.usageLimit) {
      return res.status(400).json({
        success: false,
        message: "This coupon usage limit has been reached.",
      });
    }

    if (subtotal < coupon.minOrderAmount) {
      return res.status(400).json({
        success: false,
        message: `Minimum order amount is ₹${coupon.minOrderAmount}.`,
      });
    }

    let discount =
      coupon.discountType === "percentage"
        ? (subtotal * coupon.discountValue) / 100
        : coupon.discountValue;

    if (coupon.maxDiscount != null) {
      discount = Math.min(discount, coupon.maxDiscount);
    }

    discount = Math.min(discount, subtotal);
    discount = Math.round(discount * 100) / 100;

    res.status(200).json({
      success: true,
      message: "Coupon applied successfully.",
      data: {
        code: coupon.code,
        discount,
        subtotal,
        discountedSubtotal: subtotal - discount,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const deactivateCoupon = async (req, res, next) => {
  try {
    const coupon = await Coupon.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    );

    if (!coupon) {
      return res.status(404).json({
        success: false,
        message: "Coupon not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Coupon deactivated.",
      data: coupon,
    });
  } catch (error) {
    next(error);
  }
};
