import path from "path";
import { env } from "../config/env.js";
import { BOOKING_STATUSES, TERMINAL_BOOKING_STATUSES } from "../constants/bookingStatus.js";
import { DOCUMENT_STATUSES, DOCUMENT_TYPES } from "../constants/documentStatus.js";
import { validateFileMagicBytes } from "../middleware/uploadMiddleware.js";
import Booking from "../models/Booking.js";
import BookingStatusHistory from "../models/BookingStatusHistory.js";
import Document from "../models/Document.js";
import DocumentRequirement from "../models/DocumentRequirement.js";
import SellRequest from "../models/SellRequest.js";
import { buildDocumentStatusUpdateEmail } from "../templates/emails/documentStatusUpdate.js";
import ApiError from "../utils/ApiError.js";
import { buildPaginationMeta, getPaginationParams } from "../utils/pagination.js";
import { maskIdentifier } from "../utils/sanitize.js";
import { logAudit } from "./auditService.js";
import { sendEmail } from "./emailService.js";
import { createNotification, notifyAdmins } from "./notificationService.js";
import {
  deletePrivateDocumentFile,
  encryptAndSavePrivateDocument,
  readAndDecryptPrivateDocument,
} from "./storage/privateStorageService.js";

const BASELINE_BOOKING_REQUIREMENTS = Object.freeze({
  buy: [
    {
      transactionType: "buy",
      documentType: "identity_proof",
      label: "Government-Accepted Identity Proof",
      description:
        "Passport, Driving License, Voter ID, or Aadhaar (any accepted government ID).",
      acceptedAlternatives: ["Passport", "Driving License", "Voter ID", "Aadhaar"],
      acceptedFormats: ["application/pdf", "image/jpeg", "image/png"],
      maxFileSizeMb: 10,
      isRequired: true,
      isActive: true,
      displayOrder: 1,
    },
    {
      transactionType: "buy",
      documentType: "pan_card",
      label: "PAN Card (Where Applicable)",
      description: "PAN Card copy for purchase transaction compliance where applicable.",
      acceptedAlternatives: ["PAN Card"],
      acceptedFormats: ["application/pdf", "image/jpeg", "image/png"],
      maxFileSizeMb: 10,
      isRequired: false,
      isActive: true,
      displayOrder: 2,
    },
    {
      transactionType: "buy",
      documentType: "address_proof",
      label: "Current Address Proof",
      description:
        "Recent utility bill, bank statement, Passport, or Driving License showing current address.",
      acceptedAlternatives: ["Utility Bill", "Bank Statement", "Passport", "Driving License"],
      acceptedFormats: ["application/pdf", "image/jpeg", "image/png"],
      maxFileSizeMb: 10,
      isRequired: true,
      isActive: true,
      displayOrder: 3,
    },
  ],
  rent: [
    {
      transactionType: "rent",
      documentType: "identity_proof",
      label: "Tenant Identity Proof",
      description:
        "Passport, Driving License, Voter ID, or Aadhaar (any accepted government ID).",
      acceptedAlternatives: ["Passport", "Driving License", "Voter ID", "Aadhaar"],
      acceptedFormats: ["application/pdf", "image/jpeg", "image/png"],
      maxFileSizeMb: 10,
      isRequired: true,
      isActive: true,
      displayOrder: 1,
    },
    {
      transactionType: "rent",
      documentType: "income_proof",
      label: "Employment / Income Proof",
      description: "Recent salary slips, employment letter, or ITR summary where applicable.",
      acceptedAlternatives: ["Salary Slips", "Offer Letter", "ITR"],
      acceptedFormats: ["application/pdf", "image/jpeg", "image/png"],
      maxFileSizeMb: 10,
      isRequired: false,
      isActive: true,
      displayOrder: 2,
    },
  ],
  sell: [
    {
      transactionType: "sell",
      documentType: "ownership_proof",
      label: "Property Ownership Proof",
      description: "Registered Sale Deed, Conveyance Deed, or Allotment Letter.",
      acceptedAlternatives: ["Sale Deed", "Title Deed", "Allotment Letter"],
      acceptedFormats: ["application/pdf", "image/jpeg", "image/png"],
      maxFileSizeMb: 10,
      isRequired: true,
      isActive: true,
      displayOrder: 1,
    },
  ],
});

export const getApplicableBookingRequirements = async (
  transactionType,
  categoryId = null
) => {
  const normalizedType =
    transactionType === "sale" ? "buy" : String(transactionType || "buy").toLowerCase();

  const dbFilter = {
    transactionType: normalizedType,
    isActive: true,
    $or: [{ category: null }],
  };
  if (categoryId) {
    dbFilter.$or.push({ category: categoryId });
  }

  const dbRows = await DocumentRequirement.find(dbFilter)
    .populate("category", "name")
    .sort({ displayOrder: 1, createdAt: 1 });

  const mergedByType = new Map();
  for (const row of dbRows) {
    const plain = row.toObject ? row.toObject() : { ...row };
    const existing = mergedByType.get(plain.documentType);
    if (!existing || (plain.category && !existing.category)) {
      mergedByType.set(plain.documentType, {
        ...plain,
        acceptedFormats:
          Array.isArray(plain.acceptedFormats) && plain.acceptedFormats.length > 0
            ? plain.acceptedFormats
            : ["application/pdf", "image/jpeg", "image/png"],
        maxFileSizeMb: plain.maxFileSizeMb || 10,
      });
    }
  }

  const baseline = BASELINE_BOOKING_REQUIREMENTS[normalizedType] || [];
  if (mergedByType.size === 0) {
    return baseline.map((item) => ({ ...item }));
  }

  const list = Array.from(mergedByType.values());
  const hasMandatory = list.some((item) => item.isRequired);
  if (!hasMandatory) {
    for (const defItem of baseline.filter((b) => b.isRequired)) {
      if (!mergedByType.has(defItem.documentType)) {
        list.unshift({ ...defItem });
      } else {
        const existing = mergedByType.get(defItem.documentType);
        existing.isRequired = true;
      }
    }
  }

  return list.sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));
};

export const syncBookingDocumentVerificationState = async (
  bookingId,
  actor,
  req
) => {
  if (!bookingId) return null;
  const booking = await Booking.findById(bookingId);
  if (!booking) return null;

  const docs = await Document.find({ booking: booking._id, isDeleted: false });
  const requiredTypes = Array.isArray(booking.requiredDocumentTypes)
    ? booking.requiredDocumentTypes
    : [];

  const hasRejected = docs.some((d) =>
    [DOCUMENT_STATUSES.REJECTED, DOCUMENT_STATUSES.RESUBMISSION_REQUIRED].includes(
      d.status
    )
  );
  const hasUnderReview = docs.some(
    (d) => d.status === DOCUMENT_STATUSES.UNDER_REVIEW
  );
  const verifiedTypes = new Set(
    docs
      .filter((d) => d.status === DOCUMENT_STATUSES.VERIFIED)
      .map((d) => d.documentType)
  );
  const allRequiredVerified =
    requiredTypes.length > 0
      ? requiredTypes.every((t) => verifiedTypes.has(t))
      : docs.length > 0 && docs.every((d) => d.status === DOCUMENT_STATUSES.VERIFIED);

  let nextDocStatus = "pending";
  if (hasRejected) {
    nextDocStatus = "resubmission_required";
  } else if (
    allRequiredVerified &&
    !docs.some((d) =>
      [DOCUMENT_STATUSES.PENDING, DOCUMENT_STATUSES.UNDER_REVIEW].includes(d.status)
    )
  ) {
    nextDocStatus = "verified";
  } else if (hasUnderReview || verifiedTypes.size > 0) {
    nextDocStatus = "under_review";
  }

  booking.documentVerificationStatus = nextDocStatus;

  const prevBookingStatus = booking.status;
  let nextBookingStatus = prevBookingStatus;

  const canAutoTransition =
    ![
      ...TERMINAL_BOOKING_STATUSES,
      BOOKING_STATUSES.CONFIRMED,
    ].includes(prevBookingStatus);

  if (canAutoTransition) {
    if (hasRejected) {
      nextBookingStatus = BOOKING_STATUSES.DOCUMENT_RESUBMISSION_REQUIRED;
    } else if (
      allRequiredVerified &&
      [
        BOOKING_STATUSES.SUBMITTED,
        BOOKING_STATUSES.UNDER_REVIEW,
        BOOKING_STATUSES.DOCUMENT_VERIFICATION_PENDING,
        BOOKING_STATUSES.DOCUMENT_RESUBMISSION_REQUIRED,
      ].includes(prevBookingStatus)
    ) {
      nextBookingStatus = BOOKING_STATUSES.DOCUMENTS_VERIFIED;
    } else if (
      prevBookingStatus === BOOKING_STATUSES.DOCUMENT_RESUBMISSION_REQUIRED &&
      !hasRejected
    ) {
      nextBookingStatus = BOOKING_STATUSES.DOCUMENT_VERIFICATION_PENDING;
    }
  }

  booking.status = nextBookingStatus;
  await booking.save();

  if (nextBookingStatus !== prevBookingStatus && actor) {
    const remarksMap = {
      [BOOKING_STATUSES.DOCUMENT_RESUBMISSION_REQUIRED]:
        "One or more booking documents require replacement or resubmission.",
      [BOOKING_STATUSES.DOCUMENTS_VERIFIED]:
        "All mandatory booking documents have been verified by Coxora Estates.",
      [BOOKING_STATUSES.DOCUMENT_VERIFICATION_PENDING]:
        "Replacement document submitted; booking returned to pending document verification.",
    };

    await BookingStatusHistory.create({
      booking: booking._id,
      fromStatus: prevBookingStatus,
      toStatus: nextBookingStatus,
      remarks: remarksMap[nextBookingStatus] || "Document verification status updated.",
      changedBy: actor._id,
      changedByRole: actor.role || "system",
    });

    await createNotification({
      userId: booking.customer,
      title: `Booking ${booking.bookingCode} Documents Updated`,
      message: remarksMap[nextBookingStatus] || "Document verification updated.",
      type: "document",
      link: `/account/bookings/${booking._id}`,
    });

    await logAudit({
      actor: actor._id,
      actorRole: actor.role,
      action: "BOOKING_DOC_SYNC_UPDATED",
      resourceType: "Booking",
      resourceId: booking._id,
      details: {
        fromStatus: prevBookingStatus,
        toStatus: nextBookingStatus,
        documentVerificationStatus: nextDocStatus,
      },
      req,
    });
  }

  return booking;
};

const sanitizeDocForResponse = (doc) => {
  const obj = doc.toObject ? doc.toObject() : { ...doc };
  delete obj.storageKey;
  delete obj.encryptionIv;
  delete obj.encryptionAuthTag;
  return obj;
};

const getExtFromMime = (mimetype, originalname = "") => {
  if (mimetype === "application/pdf") return "pdf";
  if (mimetype === "image/png") return "png";
  if (mimetype === "image/jpeg" || mimetype === "image/jpg") return "jpg";
  return path.extname(originalname).replace(".", "").toLowerCase() || "bin";
};

export const uploadCustomerDocument = async (file, payload, user, req) => {
  if (!file || !file.buffer || file.size <= 0) {
    throw new ApiError(400, "Please attach a non-empty document file.");
  }

  if (!DOCUMENT_TYPES.includes(payload.documentType)) {
    throw new ApiError(400, "Invalid document category.");
  }

  if (!validateFileMagicBytes(file.buffer, file.mimetype)) {
    throw new ApiError(
      400,
      "File signature does not match declared PDF/JPG/PNG format."
    );
  }

  if (payload.bookingId) {
    const booking = await Booking.findOne({
      _id: payload.bookingId,
      customer: user._id,
    });
    if (!booking) {
      throw new ApiError(403, "Booking not found or does not belong to you.");
    }
  }

  if (payload.sellRequestId) {
    const sellRequest = await SellRequest.findOne({
      _id: payload.sellRequestId,
      customer: user._id,
    });
    if (!sellRequest) {
      throw new ApiError(403, "Sell request not found or does not belong to you.");
    }
  }

  const ext = getExtFromMime(file.mimetype, file.originalname);
  const stored = await encryptAndSavePrivateDocument(file.buffer, ext);

  try {
    const doc = await Document.create({
      owner: user._id,
      booking: payload.bookingId || null,
      sellRequest: payload.sellRequestId || null,
      documentType: payload.documentType,
      title: payload.title,
      maskedIdentifier: payload.identifierNumber
        ? maskIdentifier(payload.identifierNumber)
        : "",
      storageProvider: stored.storageProvider,
      storageKey: stored.storageKey,
      encryptionIv: stored.encryptionIv,
      encryptionAuthTag: stored.encryptionAuthTag,
      fileHash: stored.fileHash,
      mimeType: file.mimetype,
      fileSize: file.size,
      originalFilename: path.basename(file.originalname || ""),
      originalExtension: ext,
      scanStatus: "clean",
      status: DOCUMENT_STATUSES.PENDING,
      verificationMethod: "manual_admin_review",
      retentionUntil: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
      history: [
        {
          status: DOCUMENT_STATUSES.PENDING,
          remarks: "Document uploaded by customer.",
          changedBy: user._id,
        },
      ],
    });

    if (doc.booking) {
      await syncBookingDocumentVerificationState(doc.booking, user, req);
    }

    await logAudit({
      actor: user._id,
      actorRole: user.role,
      action: "DOCUMENT_UPLOADED",
      resourceType: "Document",
      resourceId: doc._id,
      details: { documentType: doc.documentType, fileSize: doc.fileSize },
      req,
    });

    return sanitizeDocForResponse(doc);
  } catch (err) {
    await deletePrivateDocumentFile(stored.storageKey);
    throw err;
  }
};

export const resubmitCustomerDocument = async (documentId, file, user, req) => {
  const doc = await Document.findOne({
    _id: documentId,
    owner: user._id,
    isDeleted: false,
  });

  if (!doc) throw new ApiError(404, "Document not found.");

  if (
    ![
      DOCUMENT_STATUSES.REJECTED,
      DOCUMENT_STATUSES.RESUBMISSION_REQUIRED,
    ].includes(doc.status)
  ) {
    throw new ApiError(
      400,
      "Only rejected or resubmission-required documents can be replaced."
    );
  }

  if (!file || !file.buffer || file.size <= 0) {
    throw new ApiError(400, "Please attach a non-empty replacement document file.");
  }

  if (!validateFileMagicBytes(file.buffer, file.mimetype)) {
    throw new ApiError(400, "Invalid file signature for PDF/JPG/PNG.");
  }

  const ext = getExtFromMime(file.mimetype, file.originalname);
  const oldStorageKey = doc.storageKey;
  const stored = await encryptAndSavePrivateDocument(file.buffer, ext);

  doc.storageProvider = stored.storageProvider;
  doc.storageKey = stored.storageKey;
  doc.encryptionIv = stored.encryptionIv;
  doc.encryptionAuthTag = stored.encryptionAuthTag;
  doc.fileHash = stored.fileHash;
  doc.mimeType = file.mimetype;
  doc.fileSize = file.size;
  doc.originalFilename = path.basename(file.originalname || "");
  doc.originalExtension = ext;
  doc.status = DOCUMENT_STATUSES.PENDING;
  doc.rejectionReason = "";
  doc.history.push({
    status: DOCUMENT_STATUSES.PENDING,
    remarks: "Document resubmitted by customer.",
    changedBy: user._id,
  });

  await doc.save();
  await deletePrivateDocumentFile(oldStorageKey);

  if (doc.booking) {
    await syncBookingDocumentVerificationState(doc.booking, user, req);
    await notifyAdmins({
      title: "Resubmitted Booking Document",
      message: `"${doc.title}" was resubmitted for verification.`,
      type: "document",
      link: `/admin/documents/${doc._id}`,
    });
  }

  await logAudit({
    actor: user._id,
    actorRole: user.role,
    action: "DOCUMENT_RESUBMITTED",
    resourceType: "Document",
    resourceId: doc._id,
    req,
  });

  return sanitizeDocForResponse(doc);
};

export const getMyDocuments = async (userId) => {
  const docs = await Document.find({ owner: userId, isDeleted: false })
    .populate("booking", "bookingCode status")
    .populate("sellRequest", "sellRequestCode status")
    .select("-storageKey -encryptionIv -encryptionAuthTag")
    .sort({ createdAt: -1 });
  return docs;
};

export const accessPrivateDocument = async (documentId, actor, req) => {
  const doc = await Document.findOne({ _id: documentId, isDeleted: false });
  if (!doc) throw new ApiError(404, "Document not found.");

  const isAdmin = ["admin", "super_admin"].includes(actor.role);
  if (!isAdmin && String(doc.owner) !== String(actor._id)) {
    throw new ApiError(403, "Unauthorized document access.");
  }

  const buffer = await readAndDecryptPrivateDocument({
    storageKey: doc.storageKey,
    encryptionIv: doc.encryptionIv,
    encryptionAuthTag: doc.encryptionAuthTag,
  });

  await logAudit({
    actor: actor._id,
    actorRole: actor.role,
    action: "DOCUMENT_ACCESSED",
    resourceType: "Document",
    resourceId: doc._id,
    req,
  });

  return {
    buffer,
    mimeType: doc.mimeType,
    filename: `document-${doc._id}.${doc.originalExtension}`,
  };
};

export const getAdminDocuments = async (query) => {
  const { page, limit, skip } = getPaginationParams(query);
  const filter = { isDeleted: false };

  if (query.status) filter.status = query.status;
  if (query.documentType) filter.documentType = query.documentType;
  if (query.bookingId) filter.booking = query.bookingId;
  if (query.customerId) filter.owner = query.customerId;

  const [items, total] = await Promise.all([
    Document.find(filter)
      .populate("owner", "fullName email mobile")
      .populate({
        path: "booking",
        select: "bookingCode status property",
        populate: {
          path: "property",
          select: "title propertyCode city locality",
        },
      })
      .populate("sellRequest", "sellRequestCode status")
      .populate("verifiedBy", "fullName")
      .select("-storageKey -encryptionIv -encryptionAuthTag")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Document.countDocuments(filter),
  ]);

  return {
    items,
    pagination: buildPaginationMeta({ total, page, limit }),
  };
};

export const verifyAdminDocument = async (documentId, payload, admin, req) => {
  const doc = await Document.findOne({ _id: documentId, isDeleted: false }).populate(
    "owner",
    "fullName email"
  );
  if (!doc) throw new ApiError(404, "Document not found.");

  if (
    [DOCUMENT_STATUSES.REJECTED, DOCUMENT_STATUSES.RESUBMISSION_REQUIRED].includes(
      payload.status
    ) &&
    !payload.rejectionReason
  ) {
    throw new ApiError(
      400,
      "Please provide a clear rejection or resubmission reason."
    );
  }

  doc.status = payload.status;
  doc.rejectionReason = payload.rejectionReason || "";
  doc.adminRemarks = payload.adminRemarks || "";
  doc.verifiedBy = admin._id;
  doc.verifiedAt = new Date();
  doc.verificationMethod = "manual_admin_review";
  doc.history.push({
    status: payload.status,
    remarks: payload.rejectionReason || payload.adminRemarks || "",
    changedBy: admin._id,
  });

  await doc.save();

  if (doc.booking) {
    await syncBookingDocumentVerificationState(doc.booking, admin, req);
  }

  const targetLink = doc.booking
    ? `/account/bookings/${doc.booking}`
    : "/account/documents";

  await createNotification({
    userId: doc.owner._id,
    title: `Document ${payload.status.replace(/_/g, " ")}`,
    message: `"${doc.title}" was marked as ${payload.status.replace(/_/g, " ")}.${
      payload.rejectionReason ? ` Reason: ${payload.rejectionReason}` : ""
    }`,
    type: "document",
    link: targetLink,
  });

  const emailTemplate = buildDocumentStatusUpdateEmail({
    fullName: doc.owner.fullName,
    documentTitle: doc.title,
    status: payload.status,
    remarks: payload.rejectionReason || payload.adminRemarks,
    documentsUrl: `${env.frontendUrl}${targetLink}`,
  });

  await sendEmail({
    to: doc.owner.email,
    subject: emailTemplate.subject,
    html: emailTemplate.html,
    templateName: "documentStatusUpdate",
  });

  await logAudit({
    actor: admin._id,
    actorRole: admin.role,
    action: "DOCUMENT_REVIEWED",
    resourceType: "Document",
    resourceId: doc._id,
    details: { status: payload.status },
    req,
  });

  return sanitizeDocForResponse(doc);
};

export const getDocumentRequirements = async (query = {}) => {
  if (query.transactionType) {
    return getApplicableBookingRequirements(
      query.transactionType,
      query.categoryId || null
    );
  }
  return DocumentRequirement.find({ isActive: true })
    .populate("category", "name")
    .sort({ displayOrder: 1, createdAt: 1 });
};

export const upsertDocumentRequirement = async (id, payload) => {
  if (id) {
    const updated = await DocumentRequirement.findByIdAndUpdate(id, payload, {
      new: true,
      runValidators: true,
    });
    if (!updated) throw new ApiError(404, "Requirement not found.");
    return updated;
  }
  return DocumentRequirement.create(payload);
};

export const deleteDocumentRequirement = async (id) => {
  await DocumentRequirement.findByIdAndDelete(id);
  return true;
};
