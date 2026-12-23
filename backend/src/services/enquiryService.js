import { env } from "../config/env.js";
import { ENQUIRY_STATUSES } from "../constants/enquiryStatus.js";
import { ADMIN_ROLES } from "../constants/roles.js";
import Enquiry from "../models/Enquiry.js";
import Property from "../models/Property.js";
import User from "../models/User.js";
import { buildEnquiryNotificationEmail } from "../templates/emails/enquiryNotification.js";
import ApiError from "../utils/ApiError.js";
import { generateReadableId } from "../utils/generateId.js";
import { buildPaginationMeta, getPaginationParams } from "../utils/pagination.js";
import { escapeRegex } from "../utils/sanitize.js";
import { logAudit } from "./auditService.js";
import { sendEmail } from "./emailService.js";
import { notifyAdmins } from "./notificationService.js";

export const createEnquiry = async (payload, user = null) => {
  let propertyRef = null;
  if (payload.propertyId) {
    const prop = await Property.findById(payload.propertyId);
    if (prop) propertyRef = prop._id;
  }

  const enquiryCode = await generateReadableId("enquiry");

  const enquiry = await Enquiry.create({
    enquiryCode,
    fullName: payload.fullName,
    email: payload.email,
    mobile: payload.mobile,
    enquiryType: payload.enquiryType,
    preferredLocation: payload.preferredLocation || "",
    budgetRange: payload.budgetRange || "",
    property: propertyRef,
    customer: user?._id || null,
    message: payload.message,
    consentAccepted: true,
    status: ENQUIRY_STATUSES.NEW,
  });

  await notifyAdmins({
    title: `New Enquiry ${enquiryCode}`,
    message: `${payload.fullName} (${payload.enquiryType.replace(/_/g, " ")})`,
    type: "enquiry",
    link: `/admin/enquiries/${enquiry._id}`,
  });

  const admins = await User.find({
    role: { $in: ADMIN_ROLES },
    isActive: true,
  }).select("email");

  if (admins.length > 0) {
    const emailTemplate = buildEnquiryNotificationEmail({
      enquiryCode,
      fullName: payload.fullName,
      email: payload.email,
      mobile: payload.mobile,
      enquiryType: payload.enquiryType,
      preferredLocation: payload.preferredLocation,
      budgetRange: payload.budgetRange,
      message: payload.message,
      adminUrl: `${env.frontendUrl}/admin/enquiries/${enquiry._id}`,
    });

    await Promise.all(
      admins.map((admin) =>
        sendEmail({
          to: admin.email,
          subject: emailTemplate.subject,
          html: emailTemplate.html,
          templateName: "enquiryNotification",
          idempotencyKey: `enquiry-notify-${enquiry._id}-${admin._id}`,
        })
      )
    );
  }

  return enquiry;
};

export const getAdminEnquiries = async (query) => {
  const { page, limit, skip } = getPaginationParams(query);
  const filter = {};
  if (query.status) filter.status = query.status;
  if (query.enquiryType) filter.enquiryType = query.enquiryType;
  if (query.search) {
    const regex = new RegExp(escapeRegex(query.search), "i");
    filter.$or = [
      { enquiryCode: regex },
      { fullName: regex },
      { email: regex },
      { mobile: regex },
      { preferredLocation: regex },
    ];
  }

  const [items, total] = await Promise.all([
    Enquiry.find(filter)
      .populate("property", "title propertyCode slug")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Enquiry.countDocuments(filter),
  ]);

  return {
    items,
    pagination: buildPaginationMeta({ total, page, limit }),
  };
};

export const getAdminEnquiryById = async (id) => {
  const enquiry = await Enquiry.findById(id)
    .populate("property", "title propertyCode slug city locality")
    .populate("followUps.addedBy", "fullName role");
  if (!enquiry) throw new ApiError(404, "Enquiry not found.");
  return enquiry;
};

export const updateEnquiryStatus = async (id, payload, admin, req) => {
  const enquiry = await Enquiry.findById(id);
  if (!enquiry) throw new ApiError(404, "Enquiry not found.");

  enquiry.status = payload.status;
  if (payload.nextFollowUpDate !== undefined) {
    enquiry.nextFollowUpDate = payload.nextFollowUpDate
      ? new Date(payload.nextFollowUpDate)
      : null;
  }
  await enquiry.save();

  await logAudit({
    actor: admin._id,
    actorRole: admin.role,
    action: "ENQUIRY_STATUS_UPDATED",
    resourceType: "Enquiry",
    resourceId: enquiry._id,
    details: { status: payload.status },
    req,
  });

  return enquiry;
};

export const addEnquiryFollowUp = async (id, payload, admin, req) => {
  const enquiry = await Enquiry.findById(id);
  if (!enquiry) throw new ApiError(404, "Enquiry not found.");

  const nextStatus = payload.status || enquiry.status;
  enquiry.status = nextStatus;
  if (payload.nextFollowUpDate !== undefined) {
    enquiry.nextFollowUpDate = payload.nextFollowUpDate
      ? new Date(payload.nextFollowUpDate)
      : null;
  }

  enquiry.followUps.push({
    note: payload.note,
    nextFollowUpDate: payload.nextFollowUpDate
      ? new Date(payload.nextFollowUpDate)
      : null,
    statusAtTime: nextStatus,
    addedBy: admin._id,
  });

  await enquiry.save();

  await logAudit({
    actor: admin._id,
    actorRole: admin.role,
    action: "ENQUIRY_FOLLOWUP_ADDED",
    resourceType: "Enquiry",
    resourceId: enquiry._id,
    req,
  });

  return enquiry.populate("followUps.addedBy", "fullName role");
};
