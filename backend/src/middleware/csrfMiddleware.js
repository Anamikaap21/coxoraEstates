import { env } from "../config/env.js";
import ApiError from "../utils/ApiError.js";

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

/**
 * Verifies same-origin / X-Requested-With protection on cookie-authenticated
 * state-changing requests to mitigate CSRF attacks.
 */
export const csrfProtection = (req, _res, next) => {
  if (SAFE_METHODS.has(req.method) || env.isTest) {
    return next();
  }

  const hasAuthCookie = Boolean(
    req.cookies?.cx_customer_access_token ||
      req.cookies?.cx_customer_refresh_token ||
      req.cookies?.cx_admin_access_token ||
      req.cookies?.cx_admin_refresh_token
  );

  if (!hasAuthCookie) {
    return next();
  }

  const origin = req.headers.origin;
  const requestedWith = req.headers["x-requested-with"];
  const csrfHeader = req.headers["x-csrf-token"];

  const allowedOrigins = env.frontendUrl
    .split(",")
    .map((o) => o.trim())
    .filter(Boolean);

  const originAllowed =
    !origin ||
    allowedOrigins.includes(origin) ||
    (!env.isProduction && /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin));

  if (!originAllowed) {
    return next(new ApiError(403, "Cross-origin request rejected."));
  }

  if (!requestedWith && !csrfHeader && !req.headers.authorization) {
    return next(new ApiError(403, "Missing CSRF protection header."));
  }

  next();
};
