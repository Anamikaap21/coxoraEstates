import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { ADMIN_ROLES } from "../constants/roles.js";
import User from "../models/User.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";

const PORTAL_COOKIE_MAP = {
  customer: "cx_customer_access_token",
  admin: "cx_admin_access_token",
};

export const extractAccessToken = (req, portal = "customer") => {
  if (portal === "either") {
    const requestedPortal = req.headers["x-portal"];
    if (requestedPortal === "admin" && req.cookies?.cx_admin_access_token) {
      return req.cookies.cx_admin_access_token;
    }
    if (requestedPortal === "customer" && req.cookies?.cx_customer_access_token) {
      return req.cookies.cx_customer_access_token;
    }
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith("Bearer ")) {
      return authHeader.slice(7).trim();
    }
    return (
      req.cookies?.cx_customer_access_token ||
      req.cookies?.cx_admin_access_token ||
      null
    );
  }

  const cookieName = PORTAL_COOKIE_MAP[portal] || PORTAL_COOKIE_MAP.customer;
  if (req.cookies?.[cookieName]) {
    return req.cookies[cookieName];
  }
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    return authHeader.slice(7).trim();
  }
  return null;
};

const verifyAndLoadUser = async (token) => {
  let decoded;
  try {
    decoded = jwt.verify(token, env.jwtSecret);
  } catch (err) {
    if (err.name === "TokenExpiredError") {
      throw new ApiError(401, "Session expired. Please refresh or log in again.");
    }
    throw new ApiError(401, "Invalid authentication token.");
  }

  const user = await User.findById(decoded.sub);
  if (!user) {
    throw new ApiError(401, "User account no longer exists.");
  }
  if (!user.isActive) {
    throw new ApiError(403, "Account has been deactivated. Please contact support.");
  }
  if (decoded.tokenVersion !== user.tokenVersion) {
    throw new ApiError(401, "Session has been invalidated. Please log in again.");
  }

  return user;
};

export const authenticatePortal = (portal = "customer") =>
  asyncHandler(async (req, _res, next) => {
    const token = extractAccessToken(req, portal);
    if (!token) {
      throw new ApiError(401, "Authentication required. Please log in.");
    }

    const user = await verifyAndLoadUser(token);

    if (portal === "customer" && ADMIN_ROLES.includes(user.role)) {
      throw new ApiError(
        403,
        "Customer authentication required for this endpoint."
      );
    }

    req.user = user;
    next();
  });

export const authenticate = authenticatePortal("customer");
export const authenticateAdmin = authenticatePortal("admin");
export const authenticateAnyPortal = authenticatePortal("either");

export const optionalAuthenticate = asyncHandler(async (req, _res, next) => {
  const token = extractAccessToken(req, "customer");
  if (!token) {
    return next();
  }

  try {
    const decoded = jwt.verify(token, env.jwtSecret);
    const user = await User.findById(decoded.sub);
    if (
      user &&
      user.isActive &&
      decoded.tokenVersion === user.tokenVersion &&
      !ADMIN_ROLES.includes(user.role)
    ) {
      req.user = user;
    }
  } catch {
    // Ignore invalid optional token
  }
  next();
});
