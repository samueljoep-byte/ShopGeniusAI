import jwt from "jsonwebtoken";
import User from "../models/User.js";
import {
  registerSchema,
  loginSchema
} from "../validators/authValidator.js";

const COOKIE_NAME = "accessToken";

function getCookieOptions() {
  const isProduction = process.env.NODE_ENV === "production";

  return {
    httpOnly: true,
    secure: isProduction,
    // The frontend and API are hosted on different sites in production.
    // The API also validates Origin on browser state-changing requests.
    sameSite: isProduction ? "none" : "lax",
    path: "/",
    maxAge: 24 * 60 * 60 * 1000
  };
}

function createToken(userId) {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is not configured");
  }

  return jwt.sign(
    { sub: userId },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRES_IN || "1d"
    }
  );
}

function sendUserResponse(res, user, statusCode = 200) {
  const token = createToken(user._id.toString());

  res.cookie(COOKIE_NAME, token, getCookieOptions());

  return res.status(statusCode).json({
    success: true,
    message: "Authentication successful",
    data: {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    }
  });
}

export async function register(req, res) {
  const validation = registerSchema.safeParse(req.body);

  if (!validation.success) {
    return res.status(400).json({
      success: false,
      message: "Invalid registration details",
      errors: validation.error.flatten()
    });
  }

  const { name, email, password } = validation.data;

  const existingUser = await User.findOne({
    email: email.toLowerCase()
  });

  if (existingUser) {
    return res.status(409).json({
      success: false,
      message: "An account with this email already exists"
    });
  }

  // Public registration always creates a customer.
  const user = await User.create({
    name,
    email: email.toLowerCase(),
    password
  });

  return sendUserResponse(res, user, 201);
}

export async function login(req, res) {
  const validation = loginSchema.safeParse(req.body);

  if (!validation.success) {
    return res.status(400).json({
      success: false,
      message: "Please enter a valid email and password"
    });
  }

  const { email, password } = validation.data;

  const user = await User.findOne({
    email: email.toLowerCase()
  }).select("+password");

  if (!user) {
    return res.status(401).json({
      success: false,
      message: "Invalid email or password"
    });
  }

  const passwordMatches = await user.comparePassword(password);

  if (!passwordMatches) {
    return res.status(401).json({
      success: false,
      message: "Invalid email or password"
    });
  }

  return sendUserResponse(res, user);
}

export async function getMe(req, res) {
  return res.status(200).json({
    success: true,
    data: {
      user: {
        id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        role: req.user.role
      }
    }
  });
}

export async function logout(req, res) {
  const { maxAge: _maxAge, ...clearOptions } = getCookieOptions();
  res.clearCookie(COOKIE_NAME, clearOptions);

  return res.status(200).json({
    success: true,
    message: "Logged out successfully"
  });
}