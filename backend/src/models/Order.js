
import mongoose from "mongoose";

const orderItemSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    name: {
      type: String,
      required: true,
    },
    image: {
      type: String,
      default: "",
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    quantity: {
      type: Number,
      required: true,
      min: 1,
    },
  },
  { _id: false }
);

const shippingAddressSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    addressLine: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    state: { type: String, required: true, trim: true },
    postalCode: { type: String, required: true, trim: true },
    country: { type: String, required: true, default: "India" },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    items: {
      type: [orderItemSchema],
      required: true,
    },

    shippingAddress: {
      type: shippingAddressSchema,
      required: true,
    },

    subtotal: { type: Number, required: true, min: 0 },
    shippingFee: { type: Number, default: 0, min: 0 },
    totalAmount: { type: Number, required: true, min: 0 },

    paymentMethod: {
      type: String,
      enum: ["razorpay", "cod"],
      required: true,
    },

    paymentStatus: {
      type: String,
      enum: ["pending", "paid", "failed", "refunded"],
      default: "pending",
    },

    // Inventory lifecycle.
    // Existing orders retain the deducted default when loaded.
    inventoryStatus: {
      type: String,
      enum: ["reserved", "deducted", "released"],
      default: "deducted",
      index: true,
    },

    inventoryReservedUntil: {
      type: Date,
      default: null,
      index: true,
    },

    paymentFailureReason: {
      type: String,
      default: "",
      maxlength: 500,
    },

    orderStatus: {
      type: String,
      enum: [
        "placed",
        "confirmed",
        "processing",
        "shipped",
        "delivered",
        "cancelled",
      ],
      default: "placed",
    },

    statusHistory: [
      {
        status: {
          type: String,
          enum: [
            "placed",
            "confirmed",
            "processing",
            "shipped",
            "delivered",
            "cancelled",
          ],
        },
        updatedAt: {
          type: Date,
          default: Date.now,
        },
        note: {
          type: String,
          default: "",
        },
      },
    ],

    razorpayOrderId: {
      type: String,
      default: null,
    },

    razorpayPaymentId: {
      type: String,
      default: null,
    },

    // Prevent duplicate inventory restoration on cancellation.
    stockRestored: {
      type: Boolean,
      default: false,
    },

    returnStatus: {
      type: String,
      enum: [
        "not_requested",
        "requested",
        "approved",
        "rejected",
        "completed",
      ],
      default: "not_requested",
    },

    returnReason: {
      type: String,
      default: "",
      maxlength: 500,
    },

    refundStatus: {
      type: String,
      enum: [
        "not_applicable",
        "pending",
        "processed",
        "failed",
      ],
      default: "not_applicable",
    },

    refundId: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

orderSchema.index({
  inventoryStatus: 1,
  inventoryReservedUntil: 1,
});

const Order = mongoose.model("Order", orderSchema);

export default Order;
