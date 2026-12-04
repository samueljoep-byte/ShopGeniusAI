
import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import cookieParser from "cookie-parser";

import inventoryRoutes from "./routes/inventoryRoutes.js";
import productRoutes from "./routes/productRoutes.js";
import healthRoutes from "./routes/healthRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import cartRoutes from "./routes/cartRoutes.js";
import couponRoutes from "./routes/couponRoutes.js";
import reviewRoutes from "./routes/reviewRoutes.js";
import adminOrderRoutes from "./routes/adminOrderRoutes.js";
import wishlistRoutes from "./routes/wishlistRoutes.js";
import recommendationRoutes from "./routes/recommendationRoutes.js";
import recentlyViewedRoutes from "./routes/recentlyViewedRoutes.js";
import chatbotRoutes from "./routes/chatbotRoutes.js";
import aiRoutes from "./routes/aiRoutes.js";
import adminCustomerRoutes from "./routes/adminCustomerRoutes.js";
import adminAnalyticsRoutes from "./routes/adminAnalyticsRoutes.js";
import paymentRoutes from "./routes/paymentRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import returnRoutes from "./routes/returnRoutes.js";

import { notFound } from "./middleware/notFound.js";
import { errorHandler } from "./middleware/errorHandler.js";
import {
  apiLimiter,
  sanitizeMongo
} from "./middleware/securityMiddleware.js";

const app = express();

const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim().replace(/\/$/, ""))
  .filter(Boolean);

const safeMethods = new Set(["GET", "HEAD", "OPTIONS"]);

app.use(helmet());

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(null, false);
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    optionsSuccessStatus: 204
  })
);

// Reject cross-origin browser requests that modify server state.
// Non-browser requests without an Origin header remain supported.
app.use((req, res, next) => {
  const origin = req.get("Origin");

  if (
    origin &&
    !safeMethods.has(req.method.toUpperCase()) &&
    !allowedOrigins.includes(origin.replace(/\/$/, ""))
  ) {
    return res.status(403).json({
      success: false,
      message: "Request origin is not allowed"
    });
  }

  return next();
});

app.use(morgan(process.env.NODE_ENV === "production" ? "combined" : "dev"));

// Capture the original Razorpay webhook body before JSON parsing changes it.
app.use(
  express.json({
    limit: "1mb",
    verify: (req, res, buf) => {
      if (req.originalUrl.split("?")[0] === "/api/v1/payments/webhook") {
        req.rawBody = Buffer.from(buf);
      }
    }
  })
);

app.use(express.urlencoded({ extended: true, limit: "1mb" }));
app.use(cookieParser());
app.use(sanitizeMongo);
app.use(apiLimiter);

app.use("/api/v1", healthRoutes);
app.use("/api/v1/products", productRoutes);
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/cart", cartRoutes);
app.use("/api/v1/wishlist", wishlistRoutes);
app.use("/api/v1/coupons", couponRoutes);
app.use("/api/v1/reviews", reviewRoutes);
app.use("/api/v1/admin/orders", adminOrderRoutes);
app.use("/api/v1/recommendations", recommendationRoutes);
app.use("/api/v1/recently-viewed", recentlyViewedRoutes);
app.use("/api/v1/chatbot", chatbotRoutes);
app.use("/api/v1/ai", aiRoutes);
app.use("/api/v1/admin/analytics", adminAnalyticsRoutes);
app.use("/api/v1/admin/customers", adminCustomerRoutes);
app.use("/api/v1/payments", paymentRoutes);
app.use("/api/v1/orders", orderRoutes);
app.use("/api/v1/returns", returnRoutes);
app.use("/api/v1/inventory", inventoryRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
