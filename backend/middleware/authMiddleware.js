import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { getConfig } from "../config/env.js";
import AppError from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const authenticate = async (req, required) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    if (!required) {
      return;
    }
    throw new AppError("Authentication required", 401);
  }

  const token = authHeader.slice(7).trim();

  if (!token) {
    throw new AppError("Authentication required", 401);
  }

  const config = getConfig();
  let decoded;

  try {
    decoded = jwt.verify(token, config.jwtSecret, {
      issuer: config.jwtIssuer,
      audience: config.jwtAudience,
    });
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      throw new AppError("Session expired. Please log in again.", 401);
    }
    throw new AppError("Invalid authentication token", 401);
  }

  const user = await User.findById(decoded.sub).select("+passwordChangedAt");

  if (!user) {
    throw new AppError("User no longer exists", 401);
  }

  if (user.passwordChangedAt && decoded.iat * 1000 < user.passwordChangedAt.getTime()) {
    throw new AppError("Session expired. Please log in again.", 401);
  }

  req.user = user;
};

export const protect = asyncHandler(async (req, _res, next) => {
  await authenticate(req, true);
  next();
});

export const optionalProtect = asyncHandler(async (req, _res, next) => {
  await authenticate(req, false);
  next();
});
