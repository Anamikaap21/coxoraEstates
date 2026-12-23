import AuditLog from "../models/AuditLog.js";

const redactObject = (obj) => {
  if (!obj || typeof obj !== "object") return obj;
  const copy = { ...obj };
  for (const key of ["password", "passwordHash", "token", "aadhaar", "pan"]) {
    if (key in copy) copy[key] = "[REDACTED]";
  }
  return copy;
};

export const logAudit = async ({
  actor = null,
  actorRole = "system",
  action,
  resourceType,
  resourceId = "",
  details = {},
  req = null,
}) => {
  try {
    await AuditLog.create({
      actor,
      actorRole,
      action,
      resourceType,
      resourceId: String(resourceId || ""),
      details: redactObject(details),
      ipAddress: req?.ip || "",
      userAgent: req?.headers?.["user-agent"] || "",
    });
  } catch (err) {
    // Audit logging should never crash a primary request, though we log failure
    console.error("Failed to write audit log:", err.message);
  }
};
