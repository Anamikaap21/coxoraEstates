import { env } from "../config/env.js";
import { SELL_REQUEST_STATUSES } from "../constants/enquiryStatus.js";
import { AVAILABILITY_STATUSES, PUBLICATION_STATUSES } from "../constants/propertyStatus.js";
import Category from "../models/Category.js";
import Document from "../models/Document.js";
import Property from "../models/Property.js";
import SellRequest from "../models/SellRequest.js";
import { buildSellRequestEmail } from "../templates/emails/sellRequestEmail.js";
import ApiError from "../utils/ApiError.js";
import { generateReadableId } from "../utils/generateId.js";
import { buildPaginationMeta, getPaginationParams } from "../utils/pagination.js";
import { escapeRegex } from "../utils/sanitize.js";
import slugify from "../utils/slugify.js";
import { logAudit } from "./auditService.js";
import { sendEmail } from "./emailService.js";
import { createNotification, notifyAdmins } from "./notificationService.js";
import { deletePublicImage, processAndUploadPublicImage } from "./storage/storageService.js";

export const createSellRequest = async (payload, files, customer, req) => {
  const category = await Category.findById(payload.category);
  if (!category) throw new ApiError(400, "Invalid property category.");

  const uploadedImages = [];
  try {
    if (files && files.length > 0) {
      for (const file of files) {
        const img = await processAndUploadPublicImage(file, "sell-requests");
        uploadedImages.push(img);
      }
    }

    const sellRequestCode = await generateReadableId("sellRequest");

    const sellRequest = await SellRequest.create({
      ...payload,
      sellRequestCode,
      customer: customer._id,
      images: uploadedImages,
      status: SELL_REQUEST_STATUSES.NEW,
    });

    await notifyAdmins({
      title: `New Sell Request ${sellRequestCode}`,
      message: `${payload.ownerName} submitted "${payload.propertyTitle}" in ${payload.city}.`,
      type: "sell_request",
      link: `/admin/sell-requests/${sellRequest._id}`,
    });

    const emailTemplate = buildSellRequestEmail({
      ownerName: payload.ownerName,
      sellRequestCode,
      propertyTitle: payload.propertyTitle,
      status: SELL_REQUEST_STATUSES.NEW,
      portalUrl: `${env.frontendUrl}/account/sell-requests`,
    });

    await sendEmail({
      to: payload.email,
      subject: emailTemplate.subject,
      html: emailTemplate.html,
      templateName: "sellRequestEmail",
    });

    await logAudit({
      actor: customer._id,
      actorRole: customer.role,
      action: "SELL_REQUEST_SUBMITTED",
      resourceType: "SellRequest",
      resourceId: sellRequest._id,
      req,
    });

    return sellRequest.populate("category", "name");
  } catch (err) {
    await Promise.all(uploadedImages.map((img) => deletePublicImage(img)));
    throw err;
  }
};

export const getMySellRequests = async (customerId, query) => {
  const { page, limit, skip } = getPaginationParams(query);
  const [items, total] = await Promise.all([
    SellRequest.find({ customer: customerId })
      .populate("category", "name")
      .populate("convertedProperty", "title slug propertyCode publicationStatus")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    SellRequest.countDocuments({ customer: customerId }),
  ]);

  return {
    items,
    pagination: buildPaginationMeta({ total, page, limit }),
  };
};

export const getMySellRequestById = async (id, customerId) => {
  const sellRequest = await SellRequest.findOne({
    _id: id,
    customer: customerId,
  })
    .populate("category", "name slug propertyTypeGroup")
    .populate("convertedProperty", "propertyCode title slug publicationStatus");

  if (!sellRequest) {
    throw new ApiError(404, "Selling request not found.");
  }

  const documents = await Document.find({
    sellRequest: sellRequest._id,
    owner: customerId,
    isDeleted: false,
  })
    .select("-storageKey -encryptionIv -encryptionAuthTag")
    .sort({ createdAt: -1 });

  return { sellRequest, documents };
};

export const getAdminSellRequests = async (query) => {
  const { page, limit, skip } = getPaginationParams(query);
  const filter = {};
  if (query.status) filter.status = query.status;
  if (query.search) {
    const regex = new RegExp(escapeRegex(query.search), "i");
    filter.$or = [
      { sellRequestCode: regex },
      { ownerName: regex },
      { propertyTitle: regex },
      { city: regex },
      { email: regex },
    ];
  }

  const [items, total] = await Promise.all([
    SellRequest.find(filter)
      .populate("category", "name")
      .populate("customer", "fullName email mobile")
      .populate("convertedProperty", "propertyCode title slug")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    SellRequest.countDocuments(filter),
  ]);

  return {
    items,
    pagination: buildPaginationMeta({ total, page, limit }),
  };
};

export const getAdminSellRequestById = async (id) => {
  const sellRequest = await SellRequest.findById(id)
    .populate("category", "name slug propertyTypeGroup")
    .populate("customer", "fullName email mobile")
    .populate("convertedProperty", "propertyCode title slug publicationStatus");

  if (!sellRequest) throw new ApiError(404, "Selling request not found.");

  const documents = await Document.find({
    sellRequest: sellRequest._id,
    isDeleted: false,
  })
    .select("-storageKey -encryptionIv -encryptionAuthTag")
    .sort({ createdAt: -1 });

  return { sellRequest, documents };
};

export const updateAdminSellRequestStatus = async (id, payload, admin, req) => {
  const sellRequest = await SellRequest.findById(id);
  if (!sellRequest) throw new ApiError(404, "Selling request not found.");

  sellRequest.status = payload.status;
  if (payload.inspectionDate !== undefined) {
    sellRequest.inspectionDate = payload.inspectionDate
      ? new Date(payload.inspectionDate)
      : null;
  }
  if (payload.adminRemarks !== undefined) {
    sellRequest.adminRemarks = payload.adminRemarks;
  }
  await sellRequest.save();

  await createNotification({
    userId: sellRequest.customer,
    title: `Sell Request ${sellRequest.sellRequestCode} Updated`,
    message: `Status updated to ${payload.status.replace(/_/g, " ")}.`,
    type: "sell_request",
    link: "/account/sell-requests",
  });

  const emailTemplate = buildSellRequestEmail({
    ownerName: sellRequest.ownerName,
    sellRequestCode: sellRequest.sellRequestCode,
    propertyTitle: sellRequest.propertyTitle,
    status: payload.status,
    remarks: payload.adminRemarks,
    portalUrl: `${env.frontendUrl}/account/sell-requests`,
  });

  await sendEmail({
    to: sellRequest.email,
    subject: emailTemplate.subject,
    html: emailTemplate.html,
    templateName: "sellRequestEmail",
  });

  await logAudit({
    actor: admin._id,
    actorRole: admin.role,
    action: "SELL_REQUEST_STATUS_UPDATED",
    resourceType: "SellRequest",
    resourceId: sellRequest._id,
    details: { status: payload.status },
    req,
  });

  return sellRequest;
};

export const convertSellRequestToProperty = async (id, admin, req) => {
  const sellRequest = await SellRequest.findById(id);
  if (!sellRequest) throw new ApiError(404, "Selling request not found.");

  if (sellRequest.convertedProperty) {
    throw new ApiError(
      409,
      "A property listing has already been created from this selling request."
    );
  }

  if (sellRequest.status !== SELL_REQUEST_STATUSES.APPROVED) {
    throw new ApiError(
      400,
      "Only approved selling requests can be converted into a draft property listing."
    );
  }

  const propertyCode = await generateReadableId("property");
  let baseSlug = slugify(sellRequest.propertyTitle) || "coxora-property";
  let candidateSlug = baseSlug;
  let counter = 1;
  while (await Property.exists({ slug: candidateSlug })) {
    candidateSlug = `${baseSlug}-${counter}`;
    counter += 1;
  }

  const property = await Property.create({
    propertyCode,
    title: sellRequest.propertyTitle,
    slug: candidateSlug,
    category: sellRequest.category,
    listingPurpose: sellRequest.listingPurpose || "sale",
    shortDescription: sellRequest.description.slice(0, 350),
    description: sellRequest.description,
    price: sellRequest.listingPurpose === "sale" ? sellRequest.expectedPrice : 0,
    monthlyRent:
      sellRequest.listingPurpose === "rent" ? sellRequest.expectedPrice : 0,
    city: sellRequest.city,
    state: sellRequest.state || "India",
    locality: sellRequest.locality,
    fullAddress: sellRequest.fullAddress,
    carpetArea: sellRequest.propertyArea,
    builtUpArea: sellRequest.propertyArea,
    areaUnit: sellRequest.areaUnit,
    images: sellRequest.images.map((img, idx) => ({
      url: img.url,
      publicId: img.publicId,
      provider: img.provider || "local",
      isCover: idx === 0,
      order: idx,
    })),
    publicationStatus: PUBLICATION_STATUSES.DRAFT,
    availabilityStatus: AVAILABILITY_STATUSES.AVAILABLE,
    sourceSellRequest: sellRequest._id,
    createdBy: admin._id,
    updatedBy: admin._id,
  });

  sellRequest.status = SELL_REQUEST_STATUSES.CONVERTED_TO_LISTING;
  sellRequest.convertedProperty = property._id;
  sellRequest.convertedAt = new Date();
  sellRequest.convertedBy = admin._id;
  await sellRequest.save();

  await logAudit({
    actor: admin._id,
    actorRole: admin.role,
    action: "SELL_REQUEST_CONVERTED_TO_DRAFT_PROPERTY",
    resourceType: "SellRequest",
    resourceId: sellRequest._id,
    details: { propertyId: property._id, propertyCode },
    req,
  });

  return { sellRequest, property };
};
