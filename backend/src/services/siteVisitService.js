import { env } from "../config/env.js";
import { SITE_VISIT_STATUSES } from "../constants/enquiryStatus.js";
import { PUBLICATION_STATUSES } from "../constants/propertyStatus.js";
import Property from "../models/Property.js";
import SiteVisit from "../models/SiteVisit.js";
import { buildSiteVisitEmail } from "../templates/emails/siteVisitConfirmation.js";
import ApiError from "../utils/ApiError.js";
import { generateReadableId } from "../utils/generateId.js";
import { buildPaginationMeta, getPaginationParams } from "../utils/pagination.js";
import { logAudit } from "./auditService.js";
import { sendEmail } from "./emailService.js";
import { createNotification, notifyAdmins } from "./notificationService.js";

const normalizeDayRange = (dateValue) => {
  const d = new Date(dateValue);
  const start = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 0, 0, 0));
  const end = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 23, 59, 59, 999));
  return { start, end };
};

export const createSiteVisit = async (payload, user = null, req) => {
  const property = await Property.findOne({
    _id: payload.propertyId,
    publicationStatus: PUBLICATION_STATUSES.PUBLISHED,
    isDeleted: false,
  });

  if (!property) {
    throw new ApiError(404, "Property not found.");
  }

  const visitDate = new Date(payload.preferredDate);
  if (Number.isNaN(visitDate.getTime())) {
    throw new ApiError(400, "Invalid preferred visit date.");
  }

  // Conflict check for confirmed visits in the exact same slot
  const { start, end } = normalizeDayRange(visitDate);
  const conflict = await SiteVisit.findOne({
    property: property._id,
    preferredDate: { $gte: start, $lte: end },
    preferredTime: payload.preferredTime,
    status: { $in: [SITE_VISIT_STATUSES.CONFIRMED, SITE_VISIT_STATUSES.RESCHEDULED] },
  });

  if (conflict) {
    throw new ApiError(
      409,
      `The ${payload.preferredTime} slot on this date is already confirmed for another visit. Please select another time slot.`
    );
  }

  const visitCode = await generateReadableId("siteVisit");

  const siteVisit = await SiteVisit.create({
    visitCode,
    customer: user?._id || null,
    property: property._id,
    visitorName: payload.visitorName,
    visitorEmail: payload.visitorEmail,
    visitorMobile: payload.visitorMobile,
    preferredDate: visitDate,
    preferredTime: payload.preferredTime,
    message: payload.message || "",
    status: SITE_VISIT_STATUSES.REQUESTED,
  });

  await notifyAdmins({
    title: `New Site Visit Request ${visitCode}`,
    message: `${payload.visitorName} requested a visit to ${property.title}.`,
    type: "site_visit",
    link: "/admin/site-visits",
  });

  const emailTemplate = buildSiteVisitEmail({
    visitorName: payload.visitorName,
    visitCode,
    propertyTitle: property.title,
    preferredDate: visitDate,
    preferredTime: payload.preferredTime,
    status: SITE_VISIT_STATUSES.REQUESTED,
    visitsUrl: `${env.frontendUrl}/account/site-visits`,
  });

  await sendEmail({
    to: payload.visitorEmail,
    subject: emailTemplate.subject,
    html: emailTemplate.html,
    templateName: "siteVisitConfirmation",
  });

  await logAudit({
    actor: user?._id || null,
    actorRole: user?.role || "guest",
    action: "SITE_VISIT_REQUESTED",
    resourceType: "SiteVisit",
    resourceId: siteVisit._id,
    req,
  });

  return siteVisit.populate("property", "title propertyCode slug city locality");
};

export const getMySiteVisits = async (customerId) => {
  return SiteVisit.find({ customer: customerId })
    .populate("property", "title propertyCode slug city locality images")
    .sort({ preferredDate: -1 });
};

export const cancelCustomerSiteVisit = async (id, customer, req) => {
  const visit = await SiteVisit.findOne({ _id: id, customer: customer._id });
  if (!visit) throw new ApiError(404, "Site visit not found.");

  if ([SITE_VISIT_STATUSES.COMPLETED, SITE_VISIT_STATUSES.CANCELLED].includes(visit.status)) {
    throw new ApiError(400, `Cannot cancel a visit that is already ${visit.status}.`);
  }

  visit.status = SITE_VISIT_STATUSES.CANCELLED;
  visit.updatedBy = customer._id;
  await visit.save();

  await logAudit({
    actor: customer._id,
    actorRole: customer.role,
    action: "SITE_VISIT_CANCELLED_BY_CUSTOMER",
    resourceType: "SiteVisit",
    resourceId: visit._id,
    req,
  });

  return visit;
};

export const rescheduleCustomerSiteVisit = async (id, payload, customer, req) => {
  const visit = await SiteVisit.findOne({ _id: id, customer: customer._id });
  if (!visit) throw new ApiError(404, "Site visit not found.");

  if ([SITE_VISIT_STATUSES.COMPLETED, SITE_VISIT_STATUSES.CANCELLED].includes(visit.status)) {
    throw new ApiError(400, `Cannot reschedule a visit that is ${visit.status}.`);
  }

  const targetDate = new Date(payload.preferredDate);
  if (Number.isNaN(targetDate.getTime())) {
    throw new ApiError(400, "Invalid preferred visit date.");
  }

  const { start, end } = normalizeDayRange(targetDate);
  const conflict = await SiteVisit.findOne({
    _id: { $ne: visit._id },
    property: visit.property,
    preferredDate: { $gte: start, $lte: end },
    preferredTime: payload.preferredTime,
    status: { $in: [SITE_VISIT_STATUSES.CONFIRMED, SITE_VISIT_STATUSES.RESCHEDULED] },
  });

  if (conflict) {
    throw new ApiError(
      409,
      `The ${payload.preferredTime} slot on this date is already confirmed. Please pick another slot.`
    );
  }

  visit.preferredDate = targetDate;
  visit.preferredTime = payload.preferredTime;
  visit.status = SITE_VISIT_STATUSES.REQUESTED;
  visit.updatedBy = customer._id;
  await visit.save();

  await logAudit({
    actor: customer._id,
    actorRole: customer.role,
    action: "SITE_VISIT_RESCHEDULED_BY_CUSTOMER",
    resourceType: "SiteVisit",
    resourceId: visit._id,
    req,
  });

  return visit.populate("property", "title propertyCode slug city locality images");
};

export const getAdminSiteVisits = async (query) => {
  const { page, limit, skip } = getPaginationParams(query);
  const filter = {};
  if (query.status) filter.status = query.status;

  const [items, total] = await Promise.all([
    SiteVisit.find(filter)
      .populate("property", "title propertyCode slug city locality")
      .populate("customer", "fullName email mobile")
      .sort({ preferredDate: 1, createdAt: -1 })
      .skip(skip)
      .limit(limit),
    SiteVisit.countDocuments(filter),
  ]);

  return {
    items,
    pagination: buildPaginationMeta({ total, page, limit }),
  };
};

export const updateSiteVisitStatus = async (id, payload, admin, req) => {
  const visit = await SiteVisit.findById(id).populate("property", "title");
  if (!visit) throw new ApiError(404, "Site visit request not found.");

  const targetDate = payload.preferredDate
    ? new Date(payload.preferredDate)
    : visit.preferredDate;
  const targetTime = payload.preferredTime || visit.preferredTime;

  if (
    [SITE_VISIT_STATUSES.CONFIRMED, SITE_VISIT_STATUSES.RESCHEDULED].includes(
      payload.status
    )
  ) {
    const { start, end } = normalizeDayRange(targetDate);
    const conflict = await SiteVisit.findOne({
      _id: { $ne: visit._id },
      property: visit.property._id,
      preferredDate: { $gte: start, $lte: end },
      preferredTime: targetTime,
      status: { $in: [SITE_VISIT_STATUSES.CONFIRMED, SITE_VISIT_STATUSES.RESCHEDULED] },
    });

    if (conflict) {
      throw new ApiError(
        409,
        `Another visit (${conflict.visitCode}) is already confirmed for that date and time slot.`
      );
    }
  }

  visit.status = payload.status;
  visit.preferredDate = targetDate;
  visit.preferredTime = targetTime;
  if (payload.adminRemarks !== undefined) {
    visit.adminRemarks = payload.adminRemarks;
  }
  visit.updatedBy = admin._id;
  await visit.save();

  if (visit.customer) {
    await createNotification({
      userId: visit.customer,
      title: `Site Visit ${visit.visitCode} ${payload.status}`,
      message: `Your visit for ${visit.property.title} is now ${payload.status}.`,
      type: "site_visit",
      link: "/account/site-visits",
    });
  }

  const emailTemplate = buildSiteVisitEmail({
    visitorName: visit.visitorName,
    visitCode: visit.visitCode,
    propertyTitle: visit.property.title,
    preferredDate: visit.preferredDate,
    preferredTime: visit.preferredTime,
    status: visit.status,
    remarks: visit.adminRemarks,
    visitsUrl: `${env.frontendUrl}/account/site-visits`,
  });

  await sendEmail({
    to: visit.visitorEmail,
    subject: emailTemplate.subject,
    html: emailTemplate.html,
    templateName: "siteVisitConfirmation",
  });

  await logAudit({
    actor: admin._id,
    actorRole: admin.role,
    action: "SITE_VISIT_STATUS_UPDATED",
    resourceType: "SiteVisit",
    resourceId: visit._id,
    details: { status: payload.status },
    req,
  });

  return visit;
};
