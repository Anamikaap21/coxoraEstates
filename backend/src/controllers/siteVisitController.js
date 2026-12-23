import * as siteVisitService from "../services/siteVisitService.js";
import { sendSuccess } from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";

export const createSiteVisit = asyncHandler(async (req, res) => {
  const siteVisit = await siteVisitService.createSiteVisit(
    req.body,
    req.user || null,
    req
  );
  return sendSuccess(
    res,
    201,
    { siteVisit },
    "Site visit request submitted successfully"
  );
});

export const getMySiteVisits = asyncHandler(async (req, res) => {
  const siteVisits = await siteVisitService.getMySiteVisits(req.user._id);
  return sendSuccess(res, 200, { siteVisits }, "Your site visits fetched");
});

export const cancelMySiteVisit = asyncHandler(async (req, res) => {
  const siteVisit = await siteVisitService.cancelCustomerSiteVisit(
    req.params.id,
    req.user,
    req
  );
  return sendSuccess(res, 200, { siteVisit }, "Site visit cancelled");
});

export const rescheduleMySiteVisit = asyncHandler(async (req, res) => {
  const siteVisit = await siteVisitService.rescheduleCustomerSiteVisit(
    req.params.id,
    req.body,
    req.user,
    req
  );
  return sendSuccess(res, 200, { siteVisit }, "Site visit reschedule requested");
});

export const getAdminSiteVisits = asyncHandler(async (req, res) => {
  const data = await siteVisitService.getAdminSiteVisits(req.query);
  return sendSuccess(res, 200, data, "Site visits fetched");
});

export const updateSiteVisitStatus = asyncHandler(async (req, res) => {
  const siteVisit = await siteVisitService.updateSiteVisitStatus(
    req.params.id,
    req.body,
    req.user,
    req
  );
  return sendSuccess(res, 200, { siteVisit }, "Site visit status updated");
});
