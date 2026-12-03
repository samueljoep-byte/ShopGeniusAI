export function errorHandler(error, req, res, next) {
  if (res.headersSent) {
    return next(error);
  }

  let statusCode = error.statusCode || error.status || 500;
  let message = error.message || "Internal server error";

  // MongoDB duplicate-key error.
  if (error.code === 11000) {
    statusCode = 409;
    const field = Object.keys(error.keyValue || {})[0];
    message = field
      ? `A record with this ${field} already exists`
      : "A record with the same unique value already exists";
  }

  // Mongoose document validation error.
  if (error.name === "ValidationError") {
    statusCode = 400;
    message = Object.values(error.errors || {})
      .map((item) => item.message)
      .join(", ") || "Validation failed";
  }

  // Invalid MongoDB ObjectId or cast value.
  if (error.name === "CastError") {
    statusCode = 400;
    message = "Invalid resource identifier or value";
  }

  // Malformed JSON or a request body exceeding the configured limit.
  if (error.type === "entity.parse.failed") {
    statusCode = 400;
    message = "Invalid JSON request body";
  }

  if (error.type === "entity.too.large") {
    statusCode = 413;
    message = "Request body is too large";
  }

  if (!Number.isInteger(statusCode) || statusCode < 400 || statusCode > 599) {
    statusCode = 500;
  }

  if (statusCode >= 500) {
    console.error("API error:", {
      method: req.method,
      path: req.originalUrl,
      message: error.message,
      stack: process.env.NODE_ENV === "development" ? error.stack : undefined
    });

    message = "Internal server error";
  }

  return res.status(statusCode).json({
    success: false,
    message,
    ...(process.env.NODE_ENV === "development" && statusCode >= 500
      ? { debugMessage: error.message }
      : {})
  });
}
