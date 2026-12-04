import jwt from "jsonwebtoken";
import User from "../models/User.js";

export async function protect(req, res, next) {
  try {
    const token = req.cookies?.accessToken;

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Please log in to access this resource"
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.sub);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User account not found"
      });
    }

    req.user = user;

    next();
  } catch (_error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired authentication"
    });
  }
}

// Role-based authorization
export function authorizeRoles(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to perform this action"
      });
    }

    next();
  };
}
// Optional authentication: allows both guests and logged-in users
export async function optionalProtect(req, res, next) {
  try {
    const token = req.cookies?.accessToken;

    // Guest visitor
    if (!token) {
      req.user = null;
      return next();
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.sub);

    req.user = user || null;
    return next();
  } catch (_error) {
    // Invalid or expired token: continue as guest
    req.user = null;
    return next();
  }
}