import * as sellRequestService from "../services/sellRequestService.js";
import { sendSuccess } from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";

export const createSellRequest = asyncHandler(async (req, res) => {
  const sellRequest = await sellRequestService.createSellRequest(
    req.body,
    req.files,
    req.user,
    req
  );
  return sendSuccess(
    res,
    201,
    { sellRequest },
    "Property selling request submitted successfully"
  );
});

export const getMySellRequests = asyncHandler(async (req, res) => {
  const data = await sellRequestService.getMySellRequests(req.user._id, req.query);
  return sendSuccess(res, 200, data, "Your sell requests fetched");
});

export const getMySellRequestById = asyncHandler(async (req, res) => {
  const data = await sellRequestService.getMySellRequestById(
    req.params.id,
    req.user._id
  );
  return sendSuccess(res, 200, data, "Sell request details fetched");
});

export const getAdminSellRequests = asyncHandler(async (req, res) => {
  const data = await sellRequestService.getAdminSellRequests(req.query);
  return sendSuccess(res, 200, data, "Sell requests fetched");
});

export const getAdminSellRequestById = asyncHandler(async (req, res) => {
  const data = await sellRequestService.getAdminSellRequestById(req.params.id);
  return sendSuccess(res, 200, data, "Sell request details fetched");
});

export const updateSellRequestStatus = asyncHandler(async (req, res) => {
  const sellRequest = await sellRequestService.updateAdminSellRequestStatus(
    req.params.id,
    req.body,
    req.user,
    req
  );
  return sendSuccess(res, 200, { sellRequest }, "Sell request status updated");
});

export const convertToPropertyListing = asyncHandler(async (req, res) => {
  const data = await sellRequestService.convertSellRequestToProperty(
    req.params.id,
    req.user,
    req
  );
  return sendSuccess(
    res,
    201,
    data,
    "Selling request converted into a draft property listing"
  );
});
