import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import inventoryRoutes from "./routes/inventoryRoutes.js";
import productRoutes from "./routes/productRoutes.js";
import cookieParser from "cookie-parser";
import healthRoutes from "./routes/healthRoutes.js";
import { notFound } from "./middleware/notFound.js";
import { errorHandler } from "./middleware/errorHandler.js";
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

import {
  apiLimiter,
  sanitizeMongo,
} from "./middleware/securityMiddleware.js";

const app = express();

// Security headers
app.use(helmet());

app.use(express.json({ limit: "1mb" }));

app.use(sanitizeMongo);

app.use(apiLimiter);
// Allow frontend requests
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true
  })
);

// Log incoming requests
app.use(morgan("dev"));

// Parse JSON request bodies
app.use(express.json({ limit: "10kb" }));
app.use(cookieParser());
// API routes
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


// Handle unknown routes
app.use(notFound);

// Handle application errors
app.use(errorHandler);

export default app;
