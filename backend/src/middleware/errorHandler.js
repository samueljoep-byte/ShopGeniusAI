
export function errorHandler(err, req, res, next) {
  // If the response has already started, delegate to Express.
  if (res.headersSent) {
    return next(err);
  }

  let statusCode =
    err.statusCode || err.status || 500;

  // Accept only valid HTTP error status codes.
  if (
    !Number.isInteger(statusCode) ||
    statusCode < 400 ||
    statusCode > 599
  ) {
    statusCode = 500;
  }

  let message = "Internal server error";

  // MongoDB duplicate key error.
  if (err.code === 11000) {
    statusCode = 409;
    message = "A record with this information already exists.";
  }

  // Mongoose validation error.
  else if (err.name === "ValidationError") {
    statusCode = 400;
    message = "Validation failed. Please check your input.";
  }

  // Invalid MongoDB ObjectId.
  else if (err.name === "CastError") {
    statusCode = 400;
    message = "Invalid resource identifier.";
  }

  // Invalid JSON request body.
  else if (err.type === "entity.parse.failed") {
    statusCode = 400;
    message = "Invalid JSON request body.";
  }

  // Request body exceeds configured size.
  else if (err.type === "entity.too.large") {
    statusCode = 413;
    message = "Request body is too large.";
  }

  // Preserve safe messages for client errors.
  else if (statusCode >= 400 && statusCode < 500) {
    message = err.message || "Request could not be processed.";
  }

  // Log internal details on the server.
  if (statusCode >= 500) {
    console.error("SERVER ERROR:", {
      method: req.method,
      path: req.originalUrl,
      message: err.message,
      stack: err.stack,
    });
  }

  return res.status(statusCode).json({
    success: false,
    message,
    ...(process.env.NODE_ENV === "development" && {
      stack: err.stack,
    }),
  });
}
