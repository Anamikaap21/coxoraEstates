/**
 * Shared client-side validation & error-mapping utilities matching backend rules.
 */

export const PERSON_NAME_REGEX = /^[\p{L}\p{M}][\p{L}\p{M}\s'.-]{0,98}[\p{L}\p{M}.]?$/u;
export const INDIAN_PIN_REGEX = /^[1-9][0-9]{5}$/;
export const PAN_REGEX = /^[A-Z]{5}[0-9]{4}[A-Z]$/;

// Verhoeff tables for official Aadhaar checksum validation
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
    const tenDigits = raw.slice(-10);
    return `+91${tenDigits}`;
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

export const isValidIndianPin = (value = "") =>
  INDIAN_PIN_REGEX.test(String(value).trim());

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

export const getTodayIndiaISO = () => {
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  return formatter.format(new Date());
};

export const isTodayOrFutureIndiaDate = (dateStr = "") => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(dateStr).trim())) return false;
  return String(dateStr).trim() >= getTodayIndiaISO();
};

/**
 * Extracts a flat { fieldName: errorMessage } map from backend validation errors
 * (supporting both object `{ email: "..." }` and array `[{ field, message }]` formats).
 */
export const extractFieldErrors = (err) => {
  const raw = err?.errors || err?.response?.data?.errors;
  if (!raw) return {};

  if (Array.isArray(raw)) {
    const map = {};
    for (const item of raw) {
      if (item?.field && item?.message && !map[item.field]) {
        map[item.field] = item.message;
      }
    }
    return map;
  }

  if (typeof raw === "object") {
    const map = {};
    for (const [k, v] of Object.entries(raw)) {
      if (typeof v === "string" && v) map[k] = v;
    }
    return map;
  }

  return {};
};

/**
 * Maps backend validation errors onto React Hook Form's setError helper.
 */
export const applyBackendErrorsToForm = (err, setError, fieldMap = {}) => {
  const errors = extractFieldErrors(err);
  let applied = 0;
  for (const [field, msg] of Object.entries(errors)) {
    const targetField = fieldMap[field] || field;
    setError(targetField, { type: "server", message: msg });
    applied += 1;
  }
  return applied;
};

/**
 * Focuses the first invalid control inside a form element for accessibility.
 */
export const focusFirstInvalidField = (formEl) => {
  if (!formEl) return;
  const firstInvalid = formEl.querySelector(
    '[aria-invalid="true"], input:invalid, select:invalid, textarea:invalid'
  );
  if (firstInvalid && typeof firstInvalid.focus === "function") {
    firstInvalid.focus();
  }
};
