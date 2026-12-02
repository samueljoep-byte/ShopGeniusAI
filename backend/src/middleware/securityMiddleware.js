import rateLimit from "express-rate-limit";

// General API rate limiter
export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many requests. Please try again later.",
  },
});

// Authentication rate limiter
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many authentication attempts. Try again later.",
  },
});

// Public AI endpoint: limits provider usage and abuse.
export const chatbotLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 15,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "You have sent too many AI messages. Please try again in a few minutes.",
  },
});

// Recursively remove MongoDB operator and dotted keys
const sanitizeObject = (value) => {
  if (Array.isArray(value)) {
    return value.map(sanitizeObject);
  }

  if (value && typeof value === "object") {
    for (const key of Object.keys(value)) {
      if (key.startsWith("$") || key.includes(".")) {
        delete value[key];
      } else {
        value[key] = sanitizeObject(value[key]);
      }
    }
  }

  return value;
};

// Express 5-compatible MongoDB query sanitization
export const sanitizeMongo = (req, res, next) => {
  try {
    if (req.body && typeof req.body === "object") {
      req.body = sanitizeObject(req.body);
    }

    const safeQuery = sanitizeObject({ ...req.query });

    Object.defineProperty(req, "query", {
      value: safeQuery,
      writable: true,
      configurable: true,
      enumerable: true,
    });

    next();
  } catch (error) {
    next(error);
  }
};
