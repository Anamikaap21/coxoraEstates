import multer from "multer";
import { env } from "../config/env.js";
import logger from "../utils/logger.js";

export const errorHandler = (err, _req, res, _next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || "Internal server error";
  let errors = err.errors && typeof err.errors === "object" ? err.errors : {};

  if (err instanceof multer.MulterError) {
    if (err.code === "LIMIT_FILE_SIZE") {
      statusCode = 413;
      message = "Uploaded file exceeds the maximum allowed size limit.";
    } else if (err.code === "LIMIT_FILE_COUNT") {
      statusCode = 400;
      message = "Too many files uploaded in a single request.";
    } else {
      statusCode = 400;
      message = err.message;
    }
  } else if (err.name === "ValidationError") {
    statusCode = 400;
    message = "Please correct the highlighted fields.";
    const fieldMap = {};
    for (const e of Object.values(err.errors || {})) {
      if (e?.path && !fieldMap[e.path]) {
        fieldMap[e.path] = e.message;
      }
    }
    errors = fieldMap;
  } else if (err.name === "CastError") {
    statusCode = 400;
    message = `Invalid identifier format for ${err.path}`;
    errors = { [err.path || "id"]: "Invalid identifier format." };
  } else if (err.code === 11000) {
    statusCode = 409;
    const keys = Object.keys(err.keyPattern || err.keyValue || {});
    const field = keys[0] || "resource";
    if (field === "property" || keys.includes("customer")) {
      message =
        "A conflicting active booking or reservation already exists for this property.";
    } else if (field === "email") {
      message = "An account with this email address already exists.";
      errors = { email: message };
    } else {
      message = `Duplicate value for ${field}. Please use a unique value.`;
      errors = { [field]: message };
    }
  } else if (err.message?.startsWith("CORS policy")) {
    statusCode = 403;
  }

  if (statusCode >= 500) {
    logger.error("Unhandled server error", {
      message: err.message,
      stack: env.isProduction ? undefined : err.stack,
    });
    if (env.isProduction) {
      message = "An unexpected internal error occurred.";
    }
  }

  res.status(statusCode).json({
    success: false,
    message,
    errors,
  });
};

export default errorHandler;
