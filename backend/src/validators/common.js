import mongoose from "mongoose";
import { z } from "zod";
import { stripHtmlTags } from "../utils/sanitize.js";

export const PERSON_NAME_REGEX =
  /^[\p{L}\p{M}][\p{L}\p{M}\s'.-]{0,98}[\p{L}\p{M}.]?$/u;
export const INDIAN_PIN_REGEX = /^[1-9][0-9]{5}$/;
export const PAN_REGEX = /^[A-Z]{5}[0-9]{4}[A-Z]$/;

const VERHOEFF_D = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
  [1, 2, 3, 4, 0, 6, 7, 8, 9, 5],
  [2, 3, 4, 0, 1, 7, 8, 9, 5, 6],
  [3, 4, 0, 1, 2, 8, 9, 5, 6, 7],
  [4, 0, 1, 2, 3, 9, 5, 6, 7, 8],
  [5, 9, 8, 7, 6, 0, 4, 3, 2, 1],
  [6, 5, 9, 8, 7, 1, 0, 4, 3, 2],
  [7, 6, 5, 9, 8, 2, 1, 0, 4, 3],
  [8, 7, 6, 5, 9, 3, 2, 1, 0, 4],
  [9, 8, 7, 6, 5, 4, 3, 2, 1, 0],
];
const VERHOEFF_P = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
  [1, 5, 7, 6, 2, 8, 3, 0, 9, 4],
  [5, 8, 0, 3, 7, 9, 6, 1, 4, 2],
  [8, 9, 1, 6, 0, 4, 3, 5, 2, 7],
  [9, 4, 5, 3, 1, 2, 6, 8, 7, 0],
  [4, 2, 8, 6, 5, 7, 3, 9, 0, 1],
  [2, 7, 9, 3, 8, 0, 6, 4, 1, 5],
  [7, 0, 4, 6, 9, 1, 3, 2, 5, 8],
];

export const isValidPersonName = (value = "") => {
  const trimmed = String(value).trim();
  if (trimmed.length < 2 || trimmed.length > 100) return false;
  for (let i = 0; i < trimmed.length; i += 1) {
    const code = trimmed.charCodeAt(i);
    if (code < 32 || code === 127) return false;
  }
  if (/[0-9]/.test(trimmed)) return false;
  return PERSON_NAME_REGEX.test(trimmed);
};

export const normalizeMobileNumber = (value = "") => {
  const raw = String(value).trim().replace(/[\s()-]/g, "");
  if (!raw) return "";
  if (/^(\+91|91|0)?[6-9]\d{9}$/.test(raw)) {
    return `+91${raw.slice(-10)}`;
  }
  if (/^\+(?!91)[1-9]\d{7,14}$/.test(raw)) {
    return raw;
  }
  return raw;
};

export const isValidMobileNumber = (value = "") => {
  const raw = String(value).trim().replace(/[\s()-]/g, "");
  if (!raw || /[a-zA-Z]/.test(raw)) return false;
  if (/^(\+91|91|0)?[6-9]\d{9}$/.test(raw)) return true;
  if (/^\+(?!91)[1-9]\d{7,14}$/.test(raw)) return true;
  return false;
};

export const isValidSafeHttpUrl = (value = "") => {
  const trimmed = String(value).trim();
  if (!trimmed) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
};

export const isValidCalendarDate = (dateStr = "") => {
  const str = String(dateStr).trim();
  if (!/^\d{4}-\d{2}-\d{2}/.test(str)) {
    const parsed = new Date(str);
    return !Number.isNaN(parsed.getTime());
  }
  const [y, m, d] = str.slice(0, 10).split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  );
};

export const getTodayIndiaISO = () => {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
};

export const isTodayOrFutureIndiaDate = (dateStr = "") => {
  const str = String(dateStr).trim();
  if (!isValidCalendarDate(str)) return false;
  const isoDay = /^\d{4}-\d{2}-\d{2}/.test(str)
    ? str.slice(0, 10)
    : new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      }).format(new Date(str));
  return isoDay >= getTodayIndiaISO();
};

export const isValidAadhaar = (value = "") => {
  const clean = String(value).replace(/[\s-]/g, "");
  if (!/^[2-9][0-9]{11}$/.test(clean)) return false;
  let c = 0;
  const digits = clean.split("").reverse().map(Number);
  for (let i = 0; i < digits.length; i += 1) {
    c = VERHOEFF_D[c][VERHOEFF_P[i % 8][digits[i]]];
  }
  return c === 0;
};

export const personNameSchema = z
  .string()
  .trim()
  .min(1, "Full name is required.")
  .max(100, "Full name must not exceed 100 characters.")
  .refine(
    isValidPersonName,
    "Please enter a valid full name without digits or control characters."
  );

export const emailSchema = z
  .string()
  .trim()
  .min(1, "Email address is required.")
  .max(160, "Email address must not exceed 160 characters.")
  .email("Please enter a valid email address.")
  .refine((v) => !/\s/.test(v), "Email address must not contain spaces.")
  .transform((v) => v.toLowerCase());

export const mobileSchema = z
  .string()
  .trim()
  .min(1, "Mobile number is required.")
  .refine(
    isValidMobileNumber,
    "Please enter a valid 10-digit Indian mobile number."
  )
  .transform(normalizeMobileNumber);

export const optionalMobileSchema = z
  .string()
  .trim()
  .optional()
  .default("")
  .refine(
    (v) => !v || isValidMobileNumber(v),
    "Please enter a valid 10-digit Indian mobile number."
  )
  .transform((v) => (v ? normalizeMobileNumber(v) : ""));

export const optionalPinCodeSchema = z
  .string()
  .trim()
  .optional()
  .default("")
  .refine(
    (v) => !v || INDIAN_PIN_REGEX.test(v),
    "Please enter a valid 6-digit PIN code."
  );

export const safeHttpUrlSchema = z
  .string()
  .trim()
  .optional()
  .default("")
  .refine(
    isValidSafeHttpUrl,
    "Please enter a valid HTTP or HTTPS URL."
  );

export const objectIdSchema = z
  .string()
  .trim()
  .refine(
    (v) => mongoose.Types.ObjectId.isValid(v),
    "Invalid identifier format."
  );

export const safeText = (minLen, maxLen, message) =>
  z
    .string()
    .transform((v) => stripHtmlTags(v))
    .pipe(z.string().min(minLen, message).max(maxLen));
