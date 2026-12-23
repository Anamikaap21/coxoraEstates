import rateLimit from "express-rate-limit";
import { env } from "../config/env.js";

const buildLimiter = ({ windowMs, max, message }) =>
  rateLimit({
    windowMs,
    max: env.isTest ? max * 20 : max,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (_req, res) => {
      res.status(429).json({
        success: false,
        message,
        errors: [],
      });
    },
  });

export const apiLimiter = buildLimiter({
  windowMs: 15 * 60 * 1000,
  max: 400,
  message: "Too many requests. Please try again later.",
});

export const authLimiter = buildLimiter({
  windowMs: 15 * 60 * 1000,
  max: 25,
  message: "Too many authentication attempts. Please try again after 15 minutes.",
});

export const passwordResetLimiter = buildLimiter({
  windowMs: 15 * 60 * 1000,
  max: 8,
  message: "Too many password reset requests. Please try again later.",
});

export const enquiryLimiter = buildLimiter({
  windowMs: 15 * 60 * 1000,
  max: 15,
  message: "Too many enquiry submissions. Please wait a few minutes.",
});
