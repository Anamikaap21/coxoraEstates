import AuditLog from "../models/AuditLog.js";
import * as userService from "../services/userService.js";
import { sendSuccess } from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";
import { buildPaginationMeta, getPaginationParams } from "../utils/pagination.js";

export const listAdmins = asyncHandler(async (_req, res) => {
  const admins = await userService.listAdmins();
  return sendSuccess(res, 200, { admins }, "Administrators fetched");
});

export const createAdmin = asyncHandler(async (req, res) => {
  const admin = await userService.createAdminAccount(req.body, req.user, req);
  return sendSuccess(res, 201, { admin }, "Administrator account created");
});

export const toggleAdminStatus = asyncHandler(async (req, res) => {
  const admin = await userService.toggleUserActiveStatus(
    req.params.id,
    req.body.isActive,
    req.user,
    req
  );
  return sendSuccess(res, 200, { admin }, "Administrator status updated");
});

export const getAuditLogs = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPaginationParams(req.query);
  const filter = {};
  if (req.query.resourceType) filter.resourceType = req.query.resourceType;
  if (req.query.action) filter.action = req.query.action;

  const [items, total] = await Promise.all([
    AuditLog.find(filter)
      .populate("actor", "fullName email role")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    AuditLog.countDocuments(filter),
  ]);

  return sendSuccess(
    res,
    200,
    { items, pagination: buildPaginationMeta({ total, page, limit }) },
    "Audit logs fetched"
  );
});
