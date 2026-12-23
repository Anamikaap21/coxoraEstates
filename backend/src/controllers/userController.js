import * as userService from "../services/userService.js";
import { sendSuccess } from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";

export const updateMyProfile = asyncHandler(async (req, res) => {
  const user = await userService.updateProfile(req.user._id, req.body);
  return sendSuccess(res, 200, { user }, "Profile updated successfully");
});

export const listCustomers = asyncHandler(async (req, res) => {
  const data = await userService.listCustomers(req.query);
  return sendSuccess(res, 200, data, "Customers fetched");
});

export const getCustomerDetails = asyncHandler(async (req, res) => {
  const data = await userService.getCustomerDetails(req.params.id);
  return sendSuccess(res, 200, data, "Customer details fetched");
});

export const updateCustomerStatus = asyncHandler(async (req, res) => {
  const user = await userService.toggleUserActiveStatus(
    req.params.id,
    req.body.isActive,
    req.user,
    req
  );
  return sendSuccess(res, 200, { user }, "Customer status updated");
});
