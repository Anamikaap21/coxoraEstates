const SENSITIVE_KEYS = new Set([
  "password",
  "passwordHash",
  "token",
  "resetToken",
  "refreshToken",
  "accessToken",
  "secret",
  "aadhaar",
  "pan",
  "encryptionKey",
]);

export const redactSensitive = (obj) => {
  if (!obj || typeof obj !== "object") return obj;
  if (Array.isArray(obj)) return obj.map(redactSensitive);

  const out = {};
  for (const [key, value] of Object.entries(obj)) {
    if (SENSITIVE_KEYS.has(key)) {
      out[key] = "[REDACTED]";
    } else if (value && typeof value === "object") {
      out[key] = redactSensitive(value);
    } else {
      out[key] = value;
    }
  }
  return out;
};

export const logger = {
  info(message, meta) {
    if (process.env.NODE_ENV === "test") return;
    if (meta) {
      console.log(`[INFO] ${message}`, JSON.stringify(redactSensitive(meta)));
    } else {
      console.log(`[INFO] ${message}`);
    }
  },
  warn(message, meta) {
    if (process.env.NODE_ENV === "test") return;
    if (meta) {
      console.warn(`[WARN] ${message}`, JSON.stringify(redactSensitive(meta)));
    } else {
      console.warn(`[WARN] ${message}`);
    }
  },
  error(message, meta) {
    if (meta) {
      console.error(`[ERROR] ${message}`, redactSensitive(meta));
    } else {
      console.error(`[ERROR] ${message}`);
    }
  },
};

export default logger;
