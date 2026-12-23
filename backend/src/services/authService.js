import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { ADMIN_ROLES, ROLES } from "../constants/roles.js";
import EmailVerificationToken from "../models/EmailVerificationToken.js";
import PasswordResetToken from "../models/PasswordResetToken.js";
import Session from "../models/Session.js";
import User from "../models/User.js";
import { buildResetPasswordEmail } from "../templates/emails/resetPassword.js";
import { buildVerifyEmail } from "../templates/emails/verifyEmail.js";
import { buildWelcomeEmail } from "../templates/emails/welcomeEmail.js";
import ApiError from "../utils/ApiError.js";
import { generateRandomToken, hashToken } from "../utils/generateToken.js";
import logger from "../utils/logger.js";
import { logAudit } from "./auditService.js";
import { sendEmail } from "./emailService.js";

const parseExpiryMs = (expiryStr, fallbackMs) => {
  const match = String(expiryStr || "").match(/^(\d+)([smhd])$/);
  if (!match) return fallbackMs;
  const val = Number(match[1]);
  const unit = match[2];
  const multipliers = {
    s: 1000,
    m: 60 * 1000,
    h: 60 * 60 * 1000,
    d: 24 * 60 * 60 * 1000,
  };
  return val * multipliers[unit];
};

const signAccessToken = (user) => {
  return jwt.sign(
    {
      sub: String(user._id),
      role: user.role,
      tokenVersion: user.tokenVersion,
    },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );
};

const createSessionAndTokens = async (user, req) => {
  const rawRefreshToken = generateRandomToken(40);
  const refreshTokenHash = hashToken(rawRefreshToken);
  const refreshMs = parseExpiryMs(
    env.jwtRefreshExpiresIn,
    7 * 24 * 60 * 60 * 1000
  );

  await Session.create({
    user: user._id,
    refreshTokenHash,
    userAgent: req?.headers?.["user-agent"] || "",
    ipAddress: req?.ip || "",
    expiresAt: new Date(Date.now() + refreshMs),
  });

  const accessToken = signAccessToken(user);

  return {
    accessToken,
    refreshToken: rawRefreshToken,
    accessMaxAgeMs: parseExpiryMs(env.jwtExpiresIn, 15 * 60 * 1000),
    refreshMaxAgeMs: refreshMs,
  };
};

export const issueEmailVerification = async (user) => {
  const rawToken = generateRandomToken(32);
  const tokenHash = hashToken(rawToken);
  await EmailVerificationToken.deleteMany({ user: user._id, usedAt: null });

  await EmailVerificationToken.create({
    user: user._id,
    tokenHash,
    expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
  });

  const verifyUrl = `${env.frontendUrl}/verify-email?token=${rawToken}`;
  const template = buildVerifyEmail({ fullName: user.fullName, verifyUrl });
  await sendEmail({
    to: user.email,
    subject: template.subject,
    html: template.html,
    templateName: "verifyEmail",
  });

  return rawToken;
};

export const registerCustomer = async (payload, req) => {
  const existing = await User.findOne({ email: payload.email.toLowerCase() });
  if (existing) {
    throw new ApiError(409, "An account with this email address already exists.");
  }

  const passwordHash = await bcrypt.hash(payload.password, 12);

  const user = await User.create({
    fullName: payload.fullName,
    email: payload.email.toLowerCase(),
    mobile: payload.mobile,
    passwordHash,
    role: ROLES.CUSTOMER,
    isEmailVerified: false,
    isActive: true,
    consentAccepted: true,
    consentAcceptedAt: new Date(),
    lastLoginAt: new Date(),
  });

  // Establish immediate authenticated session right after registration
  const tokens = await createSessionAndTokens(user, req);
  const safeUser = await User.findById(user._id);

  // Dispatch verification and welcome emails non-blockingly so SMTP glitches never break signup
  try {
    await issueEmailVerification(user);
    const welcome = buildWelcomeEmail({
      fullName: user.fullName,
      dashboardUrl: `${env.frontendUrl}/account/profile`,
    });
    await sendEmail({
      to: user.email,
      subject: welcome.subject,
      html: welcome.html,
      templateName: "welcomeEmail",
    });
  } catch (mailErr) {
    logger.warn("Post-signup email dispatch failed non-fatally", {
      userId: user._id,
      error: mailErr?.message,
    });
  }

  await logAudit({
    actor: user._id,
    actorRole: user.role,
    action: "CUSTOMER_REGISTERED",
    resourceType: "User",
    resourceId: user._id,
    req,
  });

  return { user: safeUser, tokens };
};

export const loginUser = async ({ email, password, isAdminPortal = false }, req) => {
  const user = await User.findOne({ email: email.toLowerCase() }).select(
    "+passwordHash"
  );

  if (!user) {
    throw new ApiError(401, "Invalid email address or password.");
  }

  const matches = await user.comparePassword(password);
  if (!matches) {
    throw new ApiError(401, "Invalid email address or password.");
  }

  if (!user.isActive) {
    throw new ApiError(
      403,
      "Your account has been deactivated. Please contact Coxora Estates."
    );
  }

  if (isAdminPortal && !ADMIN_ROLES.includes(user.role)) {
    throw new ApiError(
      403,
      "Access denied. This portal is restricted to Coxora Estates administrators."
    );
  }

  if (!isAdminPortal && ADMIN_ROLES.includes(user.role)) {
    throw new ApiError(
      403,
      "Please use the Administrator Portal (/admin/login) to sign in."
    );
  }

  user.lastLoginAt = new Date();
  await user.save();

  const tokens = await createSessionAndTokens(user, req);
  const safeUser = await User.findById(user._id);

  await logAudit({
    actor: user._id,
    actorRole: user.role,
    action: isAdminPortal ? "ADMIN_LOGIN" : "CUSTOMER_LOGIN",
    resourceType: "User",
    resourceId: user._id,
    req,
  });

  return { user: safeUser, tokens };
};

export const refreshUserSession = async (rawRefreshToken, req, portal = "customer") => {
  if (!rawRefreshToken) {
    throw new ApiError(401, "Refresh token missing.");
  }

  const tokenHash = hashToken(rawRefreshToken);
  const session = await Session.findOne({
    refreshTokenHash: tokenHash,
    isRevoked: false,
    expiresAt: { $gt: new Date() },
  });

  if (!session) {
    throw new ApiError(401, "Session is invalid or has expired.");
  }

  const user = await User.findById(session.user);
  if (!user || !user.isActive) {
    session.isRevoked = true;
    session.revokedAt = new Date();
    await session.save();
    throw new ApiError(401, "User account unavailable.");
  }

  const isUserAdmin = ADMIN_ROLES.includes(user.role);
  if (portal === "admin" && !isUserAdmin) {
    throw new ApiError(401, "Administrator session mismatch. Please log in again.");
  }
  if (portal === "customer" && isUserAdmin) {
    throw new ApiError(401, "Customer session mismatch. Please log in again.");
  }

  session.isRevoked = true;
  session.revokedAt = new Date();
  await session.save();

  const tokens = await createSessionAndTokens(user, req);
  return { user, tokens };
};

export const logoutUser = async (rawRefreshToken, user, req) => {
  if (rawRefreshToken) {
    const tokenHash = hashToken(rawRefreshToken);
    await Session.findOneAndUpdate(
      { refreshTokenHash: tokenHash },
      { isRevoked: true, revokedAt: new Date() }
    );
  }

  if (user) {
    await logAudit({
      actor: user._id,
      actorRole: user.role,
      action: "USER_LOGOUT",
      resourceType: "User",
      resourceId: user._id,
      req,
    });
  }
};

export const verifyEmailToken = async (rawToken) => {
  const tokenHash = hashToken(rawToken);
  const record = await EmailVerificationToken.findOne({
    tokenHash,
    usedAt: null,
    expiresAt: { $gt: new Date() },
  });

  if (!record) {
    throw new ApiError(
      400,
      "Verification link is invalid or has expired. Please request a new one."
    );
  }

  const user = await User.findById(record.user);
  if (!user) {
    throw new ApiError(404, "Account not found.");
  }

  user.isEmailVerified = true;
  user.emailVerifiedAt = new Date();
  await user.save();

  record.usedAt = new Date();
  await record.save();

  return user;
};

export const resendVerificationEmail = async (email) => {
  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user || user.isEmailVerified) {
    return;
  }
  await issueEmailVerification(user);
};

export const requestPasswordReset = async (email, req) => {
  const user = await User.findOne({ email: email.toLowerCase(), isActive: true });
  if (!user) {
    return { sent: false };
  }

  await PasswordResetToken.deleteMany({ user: user._id, usedAt: null });

  const rawToken = generateRandomToken(32);
  const tokenHash = hashToken(rawToken);

  await PasswordResetToken.create({
    user: user._id,
    tokenHash,
    expiresAt: new Date(Date.now() + 30 * 60 * 1000),
  });

  const portalQuery = ADMIN_ROLES.includes(user.role) ? "&portal=admin" : "";
  const resetUrl = `${env.frontendUrl}/reset-password?token=${rawToken}${portalQuery}`;
  const template = buildResetPasswordEmail({
    fullName: user.fullName,
    resetUrl,
  });

  const emailResult = await sendEmail({
    to: user.email,
    subject: template.subject,
    html: template.html,
    templateName: "resetPassword",
  });

  await logAudit({
    actor: user._id,
    actorRole: user.role,
    action: "PASSWORD_RESET_REQUESTED",
    resourceType: "User",
    resourceId: user._id,
    req,
  });

  return {
    sent: emailResult.delivered,
    emailStatus: emailResult.status,
  };
};

export const resetPasswordWithToken = async ({ token, password }, req) => {
  const tokenHash = hashToken(token);
  const record = await PasswordResetToken.findOne({
    tokenHash,
    usedAt: null,
    expiresAt: { $gt: new Date() },
  });

  if (!record) {
    throw new ApiError(
      400,
      "Password reset link is invalid, expired, or has already been used."
    );
  }

  const user = await User.findById(record.user);
  if (!user || !user.isActive) {
    throw new ApiError(400, "Account is unavailable for password reset.");
  }

  user.passwordHash = await bcrypt.hash(password, 12);
  user.tokenVersion += 1;
  await user.save();

  record.usedAt = new Date();
  await record.save();

  await Session.updateMany(
    { user: user._id, isRevoked: false },
    { isRevoked: true, revokedAt: new Date() }
  );

  await logAudit({
    actor: user._id,
    actorRole: user.role,
    action: "PASSWORD_RESET_COMPLETED",
    resourceType: "User",
    resourceId: user._id,
    req,
  });

  return {
    portal: ADMIN_ROLES.includes(user.role) ? "admin" : "customer",
  };
};

export const changeUserPassword = async (
  userId,
  { currentPassword, newPassword },
  req
) => {
  const user = await User.findById(userId).select("+passwordHash");
  if (!user) {
    throw new ApiError(404, "User not found.");
  }

  const matches = await user.comparePassword(currentPassword);
  if (!matches) {
    throw new ApiError(400, "Current password is incorrect.");
  }

  user.passwordHash = await bcrypt.hash(newPassword, 12);
  user.tokenVersion += 1;
  await user.save();

  await Session.updateMany(
    { user: user._id, isRevoked: false },
    { isRevoked: true, revokedAt: new Date() }
  );

  const tokens = await createSessionAndTokens(user, req);

  await logAudit({
    actor: user._id,
    actorRole: user.role,
    action: "PASSWORD_CHANGED",
    resourceType: "User",
    resourceId: user._id,
    req,
  });

  return tokens;
};
