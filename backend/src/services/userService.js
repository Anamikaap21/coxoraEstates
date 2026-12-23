import bcrypt from "bcryptjs";
import { ADMIN_ROLES, ROLES } from "../constants/roles.js";
import Booking from "../models/Booking.js";
import Document from "../models/Document.js";
import SellRequest from "../models/SellRequest.js";
import Session from "../models/Session.js";
import SiteVisit from "../models/SiteVisit.js";
import User from "../models/User.js";
import ApiError from "../utils/ApiError.js";
import { buildPaginationMeta, getPaginationParams } from "../utils/pagination.js";
import { escapeRegex } from "../utils/sanitize.js";
import { logAudit } from "./auditService.js";

export const updateProfile = async (userId, updates) => {
  const allowedFields = [
    "fullName",
    "mobile",
    "alternateMobile",
    "address",
    "city",
    "state",
    "pinCode",
    "occupation",
  ];
  const filtered = {};
  for (const field of allowedFields) {
    if (updates[field] !== undefined) {
      filtered[field] = updates[field];
    }
  }

  const user = await User.findByIdAndUpdate(userId, filtered, {
    new: true,
    runValidators: true,
  });
  if (!user) throw new ApiError(404, "User not found.");
  return user;
};

export const listCustomers = async (query) => {
  const { page, limit, skip } = getPaginationParams(query);
  const filter = { role: ROLES.CUSTOMER };

  if (query.isActive !== undefined && query.isActive !== "") {
    filter.isActive = query.isActive === "true";
  }

  if (query.search) {
    const regex = new RegExp(escapeRegex(query.search), "i");
    filter.$or = [{ fullName: regex }, { email: regex }, { mobile: regex }];
  }

  const [items, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    User.countDocuments(filter),
  ]);

  return {
    items,
    pagination: buildPaginationMeta({ total, page, limit }),
  };
};

export const getCustomerDetails = async (customerId) => {
  const customer = await User.findOne({
    _id: customerId,
    role: ROLES.CUSTOMER,
  });

  if (!customer) {
    throw new ApiError(404, "Customer not found.");
  }

  const [bookings, sellRequests, siteVisits, documents] = await Promise.all([
    Booking.find({ customer: customerId })
      .populate("property", "title propertyCode slug city locality")
      .sort({ createdAt: -1 }),
    SellRequest.find({ customer: customerId })
      .populate("category", "name")
      .sort({ createdAt: -1 }),
    SiteVisit.find({ customer: customerId })
      .populate("property", "title propertyCode slug")
      .sort({ preferredDate: -1 }),
    Document.find({ owner: customerId, isDeleted: false })
      .select("-storageKey -encryptionIv -encryptionAuthTag")
      .sort({ createdAt: -1 }),
  ]);

  return {
    customer,
    bookings,
    sellRequests,
    siteVisits,
    documents,
  };
};

export const toggleUserActiveStatus = async (targetUserId, isActive, actor, req) => {
  const user = await User.findById(targetUserId);
  if (!user) throw new ApiError(404, "User not found.");

  if (String(user._id) === String(actor._id) && !isActive) {
    throw new ApiError(400, "You cannot deactivate your own active session.");
  }

  user.isActive = Boolean(isActive);
  user.deactivatedAt = isActive ? null : new Date();
  if (!isActive) {
    user.tokenVersion += 1;
    await Session.updateMany(
      { user: user._id, isRevoked: false },
      { isRevoked: true, revokedAt: new Date() }
    );
  }
  await user.save();

  await logAudit({
    actor: actor._id,
    actorRole: actor.role,
    action: isActive ? "USER_ACTIVATED" : "USER_DEACTIVATED",
    resourceType: "User",
    resourceId: user._id,
    req,
  });

  return user;
};

export const listAdmins = async () => {
  return User.find({ role: { $in: ADMIN_ROLES } }).sort({ createdAt: -1 });
};

export const createAdminAccount = async (payload, actor, req) => {
  const existing = await User.findOne({ email: payload.email.toLowerCase() });
  if (existing) {
    throw new ApiError(409, "An account with this email already exists.");
  }

  const passwordHash = await bcrypt.hash(payload.password, 12);
  const admin = await User.create({
    fullName: payload.fullName,
    email: payload.email.toLowerCase(),
    mobile: payload.mobile,
    passwordHash,
    role: payload.role === ROLES.SUPER_ADMIN ? ROLES.SUPER_ADMIN : ROLES.ADMIN,
    isEmailVerified: true,
    emailVerifiedAt: new Date(),
    isActive: true,
    consentAccepted: true,
    consentAcceptedAt: new Date(),
    createdBy: actor._id,
  });

  await logAudit({
    actor: actor._id,
    actorRole: actor.role,
    action: "ADMIN_ACCOUNT_CREATED",
    resourceType: "User",
    resourceId: admin._id,
    details: { role: admin.role },
    req,
  });

  return admin;
};
