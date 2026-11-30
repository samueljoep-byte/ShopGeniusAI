export function getHealth(req, res) {
  res.status(200).json({
    success: true,
    message: "ShopGenius AI API is running",
    data: {
      service: "ShopGenius AI Backend",
      environment: process.env.NODE_ENV,
      timestamp: new Date().toISOString()
    }
  });
}