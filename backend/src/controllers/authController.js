import { env } from "../config/env.js";
import * as authService from "../services/authService.js";
import { sendSuccess } from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";

export const PORTAL_COOKIES = {
  customer: {
    access: "cx_customer_access_token",
    refresh: "cx_customer_refresh_token",
  },
  admin: {
    access: "cx_admin_access_token",
    refresh: "cx_admin_refresh_token",
  },
};

const getCookieOptions = () => ({
  httpOnly: true,
  secure: env.isProduction,
  sameSite: env.isProduction ? "strict" : "lax",
  path: "/",
});

const setAuthCookies = (res, tokens, portal = "customer") => {
  const cookieNames = PORTAL_COOKIES[portal] || PORTAL_COOKIES.customer;
  const baseOptions = getCookieOptions();

  res.cookie(cookieNames.access, tokens.accessToken, {
    ...baseOptions,
    maxAge: tokens.accessMaxAgeMs,
  });

  res.cookie(cookieNames.refresh, tokens.refreshToken, {
    ...baseOptions,
    maxAge: tokens.refreshMaxAgeMs,
  });
};

const clearAuthCookies = (res, portal = "customer") => {
  const cookieNames = PORTAL_COOKIES[portal] || PORTAL_COOKIES.customer;
  const baseOptions = getCookieOptions();
  res.clearCookie(cookieNames.access, baseOptions);
  res.clearCookie(cookieNames.refresh, baseOptions);
};

export const register = asyncHandler(async (req, res) => {
  const { user, tokens } = await authService.registerCustomer(req.body, req);
  setAuthCookies(res, tokens, "customer");
  return sendSuccess(
    res,
    201,
    { user, accessToken: tokens.accessToken },
    "Your account has been created successfully. Welcome to Coxora Estates!"
  );
});

export const login = asyncHandler(async (req, res) => {
  const { user, tokens } = await authService.loginUser(
    { ...req.body, isAdminPortal: false },
    req
  );
  setAuthCookies(res, tokens, "customer");
  return sendSuccess(
    res,
    200,
    { user, accessToken: tokens.accessToken },
    "Logged in successfully"
  );
});

export const adminLogin = asyncHandler(async (req, res) => {
  const { user, tokens } = await authService.loginUser(
    { ...req.body, isAdminPortal: true },
    req
  );
  setAuthCookies(res, tokens, "admin");
  return sendSuccess(
    res,
    200,
    { user, accessToken: tokens.accessToken },
    "Administrator authenticated successfully"
  );
});

export const refresh = asyncHandler(async (req, res) => {
  const rawRefresh =
    req.cookies?.[PORTAL_COOKIES.customer.refresh] || req.body?.refreshToken;
  const { user, tokens } = await authService.refreshUserSession(
    rawRefresh,
    req,
    "customer"
  );
  setAuthCookies(res, tokens, "customer");
  return sendSuccess(
    res,
    200,
    { user, accessToken: tokens.accessToken },
    "Session refreshed"
  );
});

export const adminRefresh = asyncHandler(async (req, res) => {
  const rawRefresh =
    req.cookies?.[PORTAL_COOKIES.admin.refresh] || req.body?.refreshToken;
  const { user, tokens } = await authService.refreshUserSession(
    rawRefresh,
    req,
    "admin"
  );
  setAuthCookies(res, tokens, "admin");
  return sendSuccess(
    res,
    200,
    { user, accessToken: tokens.accessToken },
    "Administrator session refreshed"
  );
});

export const logout = asyncHandler(async (req, res) => {
  const rawRefresh =
    req.cookies?.[PORTAL_COOKIES.customer.refresh] || req.body?.refreshToken;
  await authService.logoutUser(rawRefresh, req.user, req);
  clearAuthCookies(res, "customer");
  return sendSuccess(res, 200, null, "Logged out successfully");
});

export const adminLogout = asyncHandler(async (req, res) => {
  const rawRefresh =
    req.cookies?.[PORTAL_COOKIES.admin.refresh] || req.body?.refreshToken;
  await authService.logoutUser(rawRefresh, req.user, req);
  clearAuthCookies(res, "admin");
  return sendSuccess(res, 200, null, "Administrator logged out successfully");
});

export const forgotPassword = asyncHandler(async (req, res) => {
  const result = await authService.requestPasswordReset(req.body.email, req);
  return sendSuccess(
    res,
    200,
    {
      emailStatus: result.emailStatus || "processed",
    },
    "If an account with that email address exists, password reset instructions have been sent."
  );
});

export const resetPassword = asyncHandler(async (req, res) => {
  const result = await authService.resetPasswordWithToken(req.body, req);
  clearAuthCookies(res, result?.portal || "customer");
  return sendSuccess(
    res,
    200,
    null,
    "Password has been reset successfully. Please log in with your new password."
  );
});

export const verifyEmail = asyncHandler(async (req, res) => {
  const user = await authService.verifyEmailToken(req.body.token);
  return sendSuccess(res, 200, { user }, "Email address verified successfully");
});

export const resendVerification = asyncHandler(async (req, res) => {
  await authService.resendVerificationEmail(req.body.email);
  return sendSuccess(
    res,
    200,
    null,
    "If your account requires verification, a new email has been sent."
  );
});

export const getMe = asyncHandler(async (req, res) => {
  return sendSuccess(res, 200, { user: req.user }, "Profile retrieved");
});

export const getAdminMe = asyncHandler(async (req, res) => {
  return sendSuccess(res, 200, { user: req.user }, "Administrator profile retrieved");
});

export const changePassword = asyncHandler(async (req, res) => {
  const tokens = await authService.changeUserPassword(
    req.user._id,
    req.body,
    req
  );
  setAuthCookies(res, tokens, "customer");
  return sendSuccess(
    res,
    200,
    { accessToken: tokens.accessToken },
    "Password updated successfully"
  );
});

export const changeAdminPassword = asyncHandler(async (req, res) => {
  const tokens = await authService.changeUserPassword(
    req.user._id,
    req.body,
    req
  );
  setAuthCookies(res, tokens, "admin");
  return sendSuccess(
    res,
    200,
    { accessToken: tokens.accessToken },
    "Administrator password updated successfully"
  );
});
