import * as enquiryService from "../services/enquiryService.js";
import { sendSuccess } from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";

export const createEnquiry = asyncHandler(async (req, res) => {
  const enquiry = await enquiryService.createEnquiry(req.body, req.user || null);
  return sendSuccess(
    res,
    201,
    { enquiryCode: enquiry.enquiryCode, enquiry },
    "Thank you! Your enquiry has been received."
  );
});

export const getAdminEnquiries = asyncHandler(async (req, res) => {
  const data = await enquiryService.getAdminEnquiries(req.query);
  return sendSuccess(res, 200, data, "Enquiries fetched");
});

export const getAdminEnquiryById = asyncHandler(async (req, res) => {
  const enquiry = await enquiryService.getAdminEnquiryById(req.params.id);
  return sendSuccess(res, 200, { enquiry }, "Enquiry details fetched");
});

export const updateEnquiryStatus = asyncHandler(async (req, res) => {
  const enquiry = await enquiryService.updateEnquiryStatus(
    req.params.id,
    req.body,
    req.user,
    req
  );
  return sendSuccess(res, 200, { enquiry }, "Enquiry status updated");
});

export const addFollowUp = asyncHandler(async (req, res) => {
  const enquiry = await enquiryService.addEnquiryFollowUp(
    req.params.id,
    req.body,
    req.user,
    req
  );
  return sendSuccess(res, 201, { enquiry }, "Follow-up note added");
});
