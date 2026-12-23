export const sanitizeNoSql = (value) => {
  if (Array.isArray(value)) {
    return value.map(sanitizeNoSql);
  }
  if (value && typeof value === "object" && !(value instanceof Date)) {
    const clean = {};
    for (const [key, val] of Object.entries(value)) {
      if (key.startsWith("$") || key.includes(".")) {
        continue;
      }
      clean[key] = sanitizeNoSql(val);
    }
    return clean;
  }
  return value;
};

export const stripHtmlTags = (str = "") => {
  return String(str)
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
    .replace(/<\/?[^>]+(>|$)/g, "")
    .trim();
};

export const escapeHtml = (str = "") => {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
};

export const escapeRegex = (str = "") => {
  return String(str).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

export const maskIdentifier = (value = "") => {
  const clean = String(value).replace(/\s+/g, "");
  if (clean.length <= 4) return "****";
  return `${"*".repeat(clean.length - 4)}${clean.slice(-4)}`;
};
