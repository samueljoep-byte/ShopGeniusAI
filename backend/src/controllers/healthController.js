import mongoose from "mongoose";

export function getHealth(req, res) {
  return res.status(200).json({
    success: true,
    message: "ShopGenius AI API is running",
    data: {
      service: "ShopGenius AI Backend",
      environment: process.env.NODE_ENV || "development",
      timestamp: new Date().toISOString()
    }
  });
}

export function getReadiness(req, res) {
  const databaseConnected = mongoose.connection.readyState === 1;

  return res.status(databaseConnected ? 200 : 503).json({
    success: databaseConnected,
    message: databaseConnected
      ? "Application is ready"
      : "Database connection is not ready",
    data: {
      service: "ShopGenius AI Backend",
      database: databaseConnected ? "connected" : "disconnected",
      timestamp: new Date().toISOString()
    }
  });
}
