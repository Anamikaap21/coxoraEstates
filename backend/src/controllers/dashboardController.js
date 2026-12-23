import * as dashboardService from "../services/dashboardService.js";
import { sendSuccess } from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";

export const getAdminDashboard = asyncHandler(async (_req, res) => {
  const data = await dashboardService.getAdminDashboardData();
  return sendSuccess(res, 200, data, "Admin dashboard metrics fetched");
});

export const getCustomerDashboard = asyncHandler(async (req, res) => {
  const data = await dashboardService.getCustomerDashboardData(req.user._id);
  return sendSuccess(res, 200, data, "Customer dashboard data fetched");
});

export const getPublicStats = asyncHandler(async (_req, res) => {
  const stats = await dashboardService.getPublicStats();
  return sendSuccess(res, 200, { stats }, "Public stats fetched");
});
