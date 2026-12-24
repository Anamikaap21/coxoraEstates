import path from "path";
import { env } from "../config/env.js";
import {
  ALLOWED_BOOKING_TRANSITIONS,
  BOOKING_STATUSES,
  TERMINAL_BOOKING_STATUSES,
} from "../constants/bookingStatus.js";
import { DOCUMENT_STATUSES, DOCUMENT_TYPES } from "../constants/documentStatus.js";
import {
  AVAILABILITY_STATUSES,
  LISTING_PURPOSES,
  PUBLICATION_STATUSES,
} from "../constants/propertyStatus.js";
import { validateFileMagicBytes } from "../middleware/uploadMiddleware.js";
import Booking from "../models/Booking.js";
import BookingStatusHistory from "../models/BookingStatusHistory.js";
import Document from "../models/Document.js";
import PaymentRecord from "../models/PaymentRecord.js";
import Property from "../models/Property.js";
import Rental from "../models/Rental.js";
import { buildBookingConfirmationEmail } from "../templates/emails/bookingConfirmation.js";
import { buildBookingStatusUpdateEmail } from "../templates/emails/bookingStatusUpdate.js";
import ApiError from "../utils/ApiError.js";
import { generateReadableId } from "../utils/generateId.js";
import { buildPaginationMeta, getPaginationParams } from "../utils/pagination.js";
import { escapeRegex, maskIdentifier, stripHtmlTags } from "../utils/sanitize.js";
import { logAudit } from "./auditService.js";
import { getApplicableBookingRequirements } from "./documentService.js";
import { sendEmail } from "./emailService.js";
import { createNotification, notifyAdmins } from "./notificationService.js";
import {
  deletePrivateDocumentFile,
  encryptAndSavePrivateDocument,
} from "./storage/privateStorageService.js";

const getDocExt = (mimetype, originalname = "") => {
  if (mimetype === "application/pdf") return "pdf";
  if (mimetype === "image/png") return "png";
  if (mimetype === "image/jpeg" || mimetype === "image/jpg") return "jpg";
  return path.extname(originalname).replace(".", "").toLowerCase() || "bin";
};

export const createBooking = async (payload, customer, req, files = []) => {
  const property = await Property.findOne({
    _id: payload.propertyId,
    isDeleted: false,
    publicationStatus: PUBLICATION_STATUSES.PUBLISHED,
  });

  if (!property) {
    throw new ApiError(404, "Selected property is unavailable or not published.");
  }

  if (property.availabilityStatus !== AVAILABILITY_STATUSES.AVAILABLE) {
    throw new ApiError(
      400,
      `This property is currently marked as ${property.availabilityStatus.replace(/_/g, " ")} and cannot accept new bookings.`
    );
  }

  if (
    property.isPreviewListing ||
    property.listingPurpose === LISTING_PURPOSES.UNASSIGNED ||
    (property.listingPurpose === LISTING_PURPOSES.SALE && Number(property.price || 0) <= 0) ||
    (property.listingPurpose === LISTING_PURPOSES.RENT && Number(property.monthlyRent || 0) <= 0)
  ) {
    throw new ApiError(
      400,
      "This listing is currently a preview awaiting confirmed pricing and availability details. Please submit an enquiry or schedule a site visit instead."
    );
  }

  const duplicate = await Booking.findOne({
    property: property._id,
    customer: customer._id,
    isActiveRequest: true,
  });

  if (duplicate) {
    throw new ApiError(
      409,
      `You already have an active booking request (${duplicate.bookingCode}) for this property.`
    );
  }

  const normalizedTxType =
    property.listingPurpose === LISTING_PURPOSES.RENT ? "rent" : "buy";
  const requirements = await getApplicableBookingRequirements(
    normalizedTxType,
    property.category
  );

  if (!Array.isArray(files) || files.length === 0) {
    const docErrors = {};
    for (const r of requirements) {
      if (r.isRequired) {
        docErrors[`docs.${r.documentType}`] = `${r.label} is required.`;
      }
    }
    throw new ApiError(
      400,
      "Please upload all mandatory documents before submitting your booking.",
      docErrors
    );
  }

  const metaList = Array.isArray(payload.documentMeta) ? payload.documentMeta : [];
  if (metaList.length !== files.length) {
    throw new ApiError(
      400,
      "Uploaded documents metadata does not match attached files."
    );
  }

  const reqByType = new Map(requirements.map((r) => [r.documentType, r]));
  const uploadedTypes = new Set();
  const docValidationErrors = {};

  for (let i = 0; i < files.length; i += 1) {
    const file = files[i];
    const meta = metaList[i] || {};
    const docType = meta.documentType;

    if (!docType || !DOCUMENT_TYPES.includes(docType)) {
      docValidationErrors[`docs.${docType || i}`] =
        "Invalid or unsupported document category.";
      continue;
    }

    const reqItem = reqByType.get(docType);
    const maxBytes = (reqItem?.maxFileSizeMb || 10) * 1024 * 1024;
    const allowedFormats = reqItem?.acceptedFormats?.length
      ? reqItem.acceptedFormats
      : ["application/pdf", "image/jpeg", "image/jpg", "image/png"];

    if (!file || !file.buffer || file.size <= 0) {
      docValidationErrors[`docs.${docType}`] =
        "Uploaded document file cannot be empty.";
      continue;
    }

    if (file.size > maxBytes) {
      docValidationErrors[`docs.${docType}`] =
        `File size exceeds the ${reqItem?.maxFileSizeMb || 10} MB allowed limit.`;
      continue;
    }

    const normalizedAllowed = new Set([
      ...allowedFormats,
      ...(allowedFormats.includes("image/jpeg") ? ["image/jpg"] : []),
    ]);
    if (!normalizedAllowed.has(file.mimetype)) {
      docValidationErrors[`docs.${docType}`] =
        "Unsupported file format. Only PDF, JPG, JPEG, and PNG are allowed.";
      continue;
    }

    if (!validateFileMagicBytes(file.buffer, file.mimetype)) {
      docValidationErrors[`docs.${docType}`] =
        "Corrupted file or invalid format signature detected.";
      continue;
    }

    uploadedTypes.add(docType);
  }

  for (const reqItem of requirements) {
    if (reqItem.isRequired && !uploadedTypes.has(reqItem.documentType)) {
      if (!docValidationErrors[`docs.${reqItem.documentType}`]) {
        docValidationErrors[`docs.${reqItem.documentType}`] =
          `${reqItem.label} is required.`;
      }
    }
  }

  if (Object.keys(docValidationErrors).length > 0) {
    throw new ApiError(
      400,
      "Please upload all mandatory documents before submitting your booking.",
      docValidationErrors
    );
  }

  const requiredDocumentTypes = requirements
    .filter((r) => r.isRequired)
    .map((r) => r.documentType);

  const storedFiles = [];
  let createdBooking = null;

  try {
    for (let i = 0; i < files.length; i += 1) {
      const file = files[i];
      const ext = getDocExt(file.mimetype, file.originalname);
      const stored = await encryptAndSavePrivateDocument(file.buffer, ext);
      storedFiles.push({ file, meta: metaList[i], ext, stored });
    }

    const bookingCode = await generateReadableId("booking");

    createdBooking = await Booking.create({
      bookingCode,
      customer: customer._id,
      property: property._id,
      transactionType: property.listingPurpose,
      status: BOOKING_STATUSES.DOCUMENT_VERIFICATION_PENDING,
      isActiveRequest: true,
      isConfirmedReservation: false,
      requiredDocumentTypes,
      documentVerificationStatus: "pending",
      customerInfo: payload.customerInfo,
      preferredVisitDate: payload.preferredVisitDate || null,
      requirements: payload.requirements || "",
      message: payload.message || "",
      consentAccepted: true,
      consentAcceptedAt: new Date(),
      quotedAmount:
        property.listingPurpose === LISTING_PURPOSES.RENT
          ? property.monthlyRent
          : property.price,
    });

    await BookingStatusHistory.create({
      booking: createdBooking._id,
      fromStatus: null,
      toStatus: BOOKING_STATUSES.DOCUMENT_VERIFICATION_PENDING,
      remarks:
        "Booking request submitted with mandatory verification documents.",
      changedBy: customer._id,
      changedByRole: customer.role,
    });

    const docRecords = storedFiles.map(({ file, meta, ext, stored }) => ({
      owner: customer._id,
      booking: createdBooking._id,
      documentType: meta.documentType,
      title: stripHtmlTags(
        meta.title?.trim() ||
          reqByType.get(meta.documentType)?.label ||
          "Verification Document"
      ),
      maskedIdentifier: meta.identifierNumber
        ? maskIdentifier(meta.identifierNumber)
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
          remarks: `Uploaded with booking ${bookingCode}.`,
          changedBy: customer._id,
        },
      ],
    }));

    await Document.insertMany(docRecords);
  } catch (err) {
    if (createdBooking?._id) {
      await Document.deleteMany({ booking: createdBooking._id }).catch(() => {});
      await BookingStatusHistory.deleteMany({ booking: createdBooking._id }).catch(
        () => {}
      );
      await Booking.findByIdAndDelete(createdBooking._id).catch(() => {});
    }
    await Promise.all(
      storedFiles.map(({ stored }) =>
        deletePrivateDocumentFile(stored.storageKey).catch(() => {})
      )
    );
    throw err;
  }

  const emailTemplate = buildBookingConfirmationEmail({
    fullName: payload.customerInfo.fullName,
    bookingCode: createdBooking.bookingCode,
    propertyTitle: property.title,
    propertyCode: property.propertyCode,
    transactionType: property.listingPurpose,
    bookingUrl: `${env.frontendUrl}/account/bookings/${createdBooking._id}`,
  });

  await sendEmail({
    to: payload.customerInfo.email,
    subject: emailTemplate.subject,
    html: emailTemplate.html,
    templateName: "bookingConfirmation",
    idempotencyKey: `booking-created-${createdBooking._id}`,
  });

  await notifyAdmins({
    title: `New Booking Request ${createdBooking.bookingCode}`,
    message: `${payload.customerInfo.fullName} requested ${property.title} with ${storedFiles.length} document(s) pending verification.`,
    type: "booking",
    link: `/admin/bookings/${createdBooking._id}`,
  });

  await logAudit({
    actor: customer._id,
    actorRole: customer.role,
    action: "BOOKING_CREATED",
    resourceType: "Booking",
    resourceId: createdBooking._id,
    details: {
      bookingCode: createdBooking.bookingCode,
      propertyCode: property.propertyCode,
      documentCount: storedFiles.length,
    },
    req,
  });

  return createdBooking.populate(
    "property",
    "title propertyCode slug city locality price monthlyRent listingPurpose images"
  );
};

export const getCustomerBookings = async (customerId, query) => {
  const { page, limit, skip } = getPaginationParams(query);
  const filter = { customer: customerId };
  if (query.status) filter.status = query.status;

  const [items, total] = await Promise.all([
    Booking.find(filter)
      .populate(
        "property",
        "title propertyCode slug city locality price monthlyRent listingPurpose availabilityStatus images"
      )
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Booking.countDocuments(filter),
  ]);

  return {
    items,
    pagination: buildPaginationMeta({ total, page, limit }),
  };
};

export const getCustomerBookingById = async (bookingId, customerId) => {
  const booking = await Booking.findOne({
    _id: bookingId,
    customer: customerId,
  }).populate(
    "property",
    "title propertyCode slug city locality fullAddress price monthlyRent securityDeposit listingPurpose availabilityStatus images"
  );

  if (!booking) throw new ApiError(404, "Booking not found.");

  const [history, documents, payments] = await Promise.all([
    BookingStatusHistory.find({ booking: booking._id })
      .populate("changedBy", "fullName role")
      .sort({ createdAt: 1 }),
    Document.find({ booking: booking._id, owner: customerId, isDeleted: false })
      .select("-storageKey -encryptionIv -encryptionAuthTag")
      .sort({ createdAt: -1 }),
    PaymentRecord.find({ booking: booking._id }).sort({ paymentDate: -1 }),
  ]);

  return { booking, history, documents, payments };
};

export const cancelCustomerBooking = async (bookingId, reason, customer, req) => {
  const booking = await Booking.findOne({
    _id: bookingId,
    customer: customer._id,
  });

  if (!booking) throw new ApiError(404, "Booking not found.");

  if (TERMINAL_BOOKING_STATUSES.includes(booking.status)) {
    throw new ApiError(
      400,
      `Booking cannot be cancelled because it is already ${booking.status}.`
    );
  }

  const prevStatus = booking.status;
  const wasReserved = booking.isConfirmedReservation;

  booking.status = BOOKING_STATUSES.CANCELLED;
  booking.isActiveRequest = false;
  booking.isConfirmedReservation = false;
  booking.cancelledBy = customer._id;
  booking.cancellationReason = reason;
  await booking.save();

  if (wasReserved) {
    await Property.findOneAndUpdate(
      {
        _id: booking.property,
        availabilityStatus: {
          $in: [AVAILABILITY_STATUSES.RESERVED, AVAILABILITY_STATUSES.UNDER_PROCESS],
        },
      },
      { availabilityStatus: AVAILABILITY_STATUSES.AVAILABLE }
    );
  }

  await BookingStatusHistory.create({
    booking: booking._id,
    fromStatus: prevStatus,
    toStatus: BOOKING_STATUSES.CANCELLED,
    remarks: `Cancelled by customer: ${reason}`,
    changedBy: customer._id,
    changedByRole: customer.role,
  });

  await logAudit({
    actor: customer._id,
    actorRole: customer.role,
    action: "BOOKING_CANCELLED_BY_CUSTOMER",
    resourceType: "Booking",
    resourceId: booking._id,
    req,
  });

  return booking;
};

export const getAdminBookings = async (query) => {
  const { page, limit, skip } = getPaginationParams(query);
  const filter = {};
  if (query.status) filter.status = query.status;
  if (query.transactionType) filter.transactionType = query.transactionType;
  if (query.search) {
    const regex = new RegExp(escapeRegex(query.search), "i");
    filter.$or = [
      { bookingCode: regex },
      { "customerInfo.fullName": regex },
      { "customerInfo.email": regex },
      { "customerInfo.mobile": regex },
    ];
  }

  const [rawItems, total] = await Promise.all([
    Booking.find(filter)
      .populate("property", "title propertyCode slug city locality listingPurpose availabilityStatus")
      .populate("customer", "fullName email mobile")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Booking.countDocuments(filter),
  ]);

  const bookingIds = rawItems.map((item) => item._id);
  const docStats = bookingIds.length
    ? await Document.aggregate([
        { $match: { booking: { $in: bookingIds }, isDeleted: false } },
        {
          $group: {
            _id: "$booking",
            count: { $sum: 1 },
            verifiedCount: {
              $sum: {
                $cond: [{ $eq: ["$status", DOCUMENT_STATUSES.VERIFIED] }, 1, 0],
              },
            },
            rejectedCount: {
              $sum: {
                $cond: [
                  {
                    $in: [
                      "$status",
                      [
                        DOCUMENT_STATUSES.REJECTED,
                        DOCUMENT_STATUSES.RESUBMISSION_REQUIRED,
                      ],
                    ],
                  },
                  1,
                  0,
                ],
              },
            },
          },
        },
      ])
    : [];

  const statsMap = new Map(docStats.map((s) => [String(s._id), s]));
  const items = rawItems.map((b) => {
    const stat = statsMap.get(String(b._id));
    return {
      ...b,
      documentCount: stat?.count || 0,
      verifiedDocumentCount: stat?.verifiedCount || 0,
      rejectedDocumentCount: stat?.rejectedCount || 0,
    };
  });

  return {
    items,
    pagination: buildPaginationMeta({ total, page, limit }),
  };
};

export const getAdminBookingById = async (bookingId) => {
  const booking = await Booking.findById(bookingId)
    .populate("property")
    .populate("customer", "fullName email mobile address city state");

  if (!booking) throw new ApiError(404, "Booking not found.");

  const [history, documents, payments] = await Promise.all([
    BookingStatusHistory.find({ booking: booking._id })
      .populate("changedBy", "fullName role")
      .sort({ createdAt: 1 }),
    Document.find({ booking: booking._id, isDeleted: false })
      .select("-storageKey -encryptionIv -encryptionAuthTag")
      .sort({ createdAt: -1 }),
    PaymentRecord.find({ booking: booking._id })
      .populate("recordedBy", "fullName")
      .sort({ paymentDate: -1 }),
  ]);

  return { booking, history, documents, payments };
};

export const updateAdminBookingStatus = async (
  bookingId,
  payload,
  admin,
  req
) => {
  const booking = await Booking.findById(bookingId).populate("property");
  if (!booking) throw new ApiError(404, "Booking not found.");

  const currentStatus = booking.status;
  const targetStatus = payload.status;

  if (currentStatus === targetStatus) {
    throw new ApiError(400, `Booking is already in ${targetStatus} status.`);
  }

  const allowedNext = ALLOWED_BOOKING_TRANSITIONS[currentStatus] || [];
  if (!allowedNext.includes(targetStatus)) {
    throw new ApiError(
      400,
      `Invalid status transition from "${currentStatus}" to "${targetStatus}".`
    );
  }

  const requiresVerifiedDocs = [
    BOOKING_STATUSES.DOCUMENTS_VERIFIED,
    BOOKING_STATUSES.AGREEMENT_PENDING,
    BOOKING_STATUSES.PAYMENT_PENDING,
    BOOKING_STATUSES.CONFIRMED,
    BOOKING_STATUSES.COMPLETED,
  ].includes(targetStatus);

  if (requiresVerifiedDocs) {
    const bookingDocs = await Document.find({
      booking: booking._id,
      isDeleted: false,
    });
    const requiredTypes = Array.isArray(booking.requiredDocumentTypes)
      ? booking.requiredDocumentTypes
      : [];

    if (requiredTypes.length > 0 || bookingDocs.length > 0) {
      const hasBlockingRejection = bookingDocs.some((d) =>
        [DOCUMENT_STATUSES.REJECTED, DOCUMENT_STATUSES.RESUBMISSION_REQUIRED].includes(
          d.status
        )
      );
      const verifiedTypes = new Set(
        bookingDocs
          .filter((d) => d.status === DOCUMENT_STATUSES.VERIFIED)
          .map((d) => d.documentType)
      );
      const allRequiredVerified =
        requiredTypes.length > 0
          ? requiredTypes.every((t) => verifiedTypes.has(t))
          : bookingDocs.every((d) => d.status === DOCUMENT_STATUSES.VERIFIED);

      if (hasBlockingRejection || !allRequiredVerified) {
        throw new ApiError(
          400,
          "All mandatory booking documents must be verified before confirming or advancing this booking."
        );
      }

      booking.documentVerificationStatus = "verified";
    }
  }

  const property = booking.property;
  const wasConfirmed = booking.isConfirmedReservation;

  // Atomic reservation check on confirmation
  if (targetStatus === BOOKING_STATUSES.CONFIRMED) {
    const existingConfirmed = await Booking.findOne({
      property: property._id,
      _id: { $ne: booking._id },
      isConfirmedReservation: true,
    });
    if (existingConfirmed) {
      throw new ApiError(
        409,
        `Property is already reserved by confirmed booking ${existingConfirmed.bookingCode}.`
      );
    }

    const reservedProperty = await Property.findOneAndUpdate(
      {
        _id: property._id,
        availabilityStatus: {
          $in: [AVAILABILITY_STATUSES.AVAILABLE, AVAILABILITY_STATUSES.UNDER_PROCESS],
        },
      },
      { availabilityStatus: AVAILABILITY_STATUSES.RESERVED, updatedBy: admin._id },
      { new: true }
    );

    if (!reservedProperty) {
      throw new ApiError(
        409,
        "Property is no longer available for reservation (concurrent booking conflict)."
      );
    }

    booking.isConfirmedReservation = true;
  }

  if (targetStatus === BOOKING_STATUSES.COMPLETED) {
    const finalAvailability =
      booking.transactionType === LISTING_PURPOSES.RENT
        ? AVAILABILITY_STATUSES.RENTED
        : AVAILABILITY_STATUSES.SOLD;

    await Property.findByIdAndUpdate(property._id, {
      availabilityStatus: finalAvailability,
      updatedBy: admin._id,
    });

    booking.isActiveRequest = false;
    booking.isConfirmedReservation = false;

    if (booking.transactionType === LISTING_PURPOSES.RENT) {
      const existingRental = await Rental.findOne({ booking: booking._id });
      if (!existingRental) {
        const leaseStart = payload.leaseStartDate
          ? new Date(payload.leaseStartDate)
          : new Date();
        const leaseEnd = payload.leaseEndDate
          ? new Date(payload.leaseEndDate)
          : new Date(leaseStart.getTime() + 365 * 24 * 60 * 60 * 1000);

        await Rental.create({
          property: property._id,
          booking: booking._id,
          tenant: booking.customer,
          monthlyRent: property.monthlyRent || booking.quotedAmount || 0,
          securityDeposit: property.securityDeposit || 0,
          maintenanceCharges: property.maintenanceCharges || 0,
          leaseStartDate: leaseStart,
          leaseEndDate: leaseEnd,
          agreementReference: payload.agreementReference || booking.bookingCode,
          rentalRules: property.rentalRules || "",
          status: "active",
        });
      }
    }
  }

  if (
    targetStatus === BOOKING_STATUSES.REJECTED ||
    targetStatus === BOOKING_STATUSES.CANCELLED
  ) {
    booking.isActiveRequest = false;
    booking.isConfirmedReservation = false;
    if (wasConfirmed) {
      await Property.findOneAndUpdate(
        {
          _id: property._id,
          availabilityStatus: {
            $in: [AVAILABILITY_STATUSES.RESERVED, AVAILABILITY_STATUSES.UNDER_PROCESS],
          },
        },
        { availabilityStatus: AVAILABILITY_STATUSES.AVAILABLE, updatedBy: admin._id }
      );
    }
  }

  if (payload.quotedAmount !== undefined) {
    booking.quotedAmount = payload.quotedAmount;
  }

  booking.status = targetStatus;
  if (payload.remarks) {
    booking.adminNotes = payload.remarks;
  }

  await booking.save();

  await BookingStatusHistory.create({
    booking: booking._id,
    fromStatus: currentStatus,
    toStatus: targetStatus,
    remarks: payload.remarks || "",
    changedBy: admin._id,
    changedByRole: admin.role,
  });

  await createNotification({
    userId: booking.customer,
    title: `Booking ${booking.bookingCode} Updated`,
    message: `Status changed to ${targetStatus.replace(/_/g, " ")}.`,
    type: "booking",
    link: `/account/bookings/${booking._id}`,
  });

  const emailTemplate = buildBookingStatusUpdateEmail({
    fullName: booking.customerInfo.fullName,
    bookingCode: booking.bookingCode,
    propertyTitle: property.title,
    status: targetStatus,
    remarks: payload.remarks,
    bookingUrl: `${env.frontendUrl}/account/bookings/${booking._id}`,
  });

  await sendEmail({
    to: booking.customerInfo.email,
    subject: emailTemplate.subject,
    html: emailTemplate.html,
    templateName: "bookingStatusUpdate",
  });

  await logAudit({
    actor: admin._id,
    actorRole: admin.role,
    action: "BOOKING_STATUS_UPDATED",
    resourceType: "Booking",
    resourceId: booking._id,
    details: { fromStatus: currentStatus, toStatus: targetStatus },
    req,
  });

  return booking;
};
