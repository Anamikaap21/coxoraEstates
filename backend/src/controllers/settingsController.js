import * as settingsService from "../services/settingsService.js";
import { sendSuccess } from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";

export const getPublicSettings = asyncHandler(async (_req, res) => {
  const settings = await settingsService.getPublicSettings();
  return sendSuccess(res, 200, { settings }, "Public settings fetched");
});

export const getAdminSettings = asyncHandler(async (_req, res) => {
  const settings = await settingsService.getOrCreateSettings();
  return sendSuccess(res, 200, { settings }, "Admin settings fetched");
});

export const updateAdminSettings = asyncHandler(async (req, res) => {
  const settings = await settingsService.updateAdminSettings(
    req.body,
    req.user,
    req
  );
  return sendSuccess(res, 200, { settings }, "Settings updated successfully");
});

export const uploadLogo = asyncHandler(async (req, res) => {
  const settings = await settingsService.updateCompanyLogo(
    req.file,
    req.user,
    req
  );
  return sendSuccess(res, 200, { settings }, "Company logo updated");
});
