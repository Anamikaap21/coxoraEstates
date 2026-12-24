import mongoose from "mongoose";
import { env } from "../config/env.js";
import { AVAILABILITY_STATUSES, PUBLICATION_STATUSES } from "../constants/propertyStatus.js";
import Category from "../models/Category.js";
import Property from "../models/Property.js";
import ApiError from "../utils/ApiError.js";
import { generateReadableId } from "../utils/generateId.js";
import { buildPaginationMeta, getPaginationParams } from "../utils/pagination.js";
import { escapeRegex } from "../utils/sanitize.js";
import slugify from "../utils/slugify.js";
import { logAudit } from "./auditService.js";
import {
  deletePublicImage,
  processAndUploadPublicImage,
} from "./storage/storageService.js";

const buildUniqueSlug = async (baseTitle, excludeId = null) => {
  const baseSlug = slugify(baseTitle) || "coxora-property";
  let candidate = baseSlug;
  let counter = 1;

  while (true) {
    const query = { slug: candidate };
    if (excludeId) query._id = { $ne: excludeId };
    const exists = await Property.exists(query);
    if (!exists) return candidate;
    candidate = `${baseSlug}-${counter}`;
    counter += 1;
  }
};

const buildPublicFilter = async (query) => {
  const filter = {
    publicationStatus: PUBLICATION_STATUSES.PUBLISHED,
    isDeleted: false,
  };
  if (env.isProduction && !env.presentationMode) {
    filter.isDemo = { $ne: true };
  }

  if (query.purpose && ["sale", "rent"].includes(query.purpose)) {
    filter.listingPurpose = query.purpose;
  }

  if (query.category) {
    if (mongoose.Types.ObjectId.isValid(query.category)) {
      filter.category = query.category;
    } else {
      const cat = await Category.findOne({ slug: query.category.toLowerCase() });
      if (cat) {
        filter.category = cat._id;
      } else {
        filter.category = null;
      }
    }
  }

  if (query.location) {
    const locRegex = new RegExp(escapeRegex(query.location), "i");
    filter.$or = [
      { city: locRegex },
      { locality: locRegex },
      { sector: locRegex },
      { state: locRegex },
      { fullAddress: locRegex },
    ];
  }

  if (query.search) {
    const searchRegex = new RegExp(escapeRegex(query.search), "i");
    const searchOr = [
      { title: searchRegex },
      { propertyCode: searchRegex },
      { city: searchRegex },
      { locality: searchRegex },
      { projectName: searchRegex },
      { builderName: searchRegex },
      { shortDescription: searchRegex },
    ];
    if (filter.$or) {
      filter.$and = [{ $or: filter.$or }, { $or: searchOr }];
      delete filter.$or;
    } else {
      filter.$or = searchOr;
    }
  }

  const priceField = query.purpose === "rent" ? "monthlyRent" : "price";
  if (query.minBudget || query.maxBudget) {
    filter[priceField] = {};
    if (query.minBudget) filter[priceField].$gte = Number(query.minBudget);
    if (query.maxBudget) filter[priceField].$lte = Number(query.maxBudget);
  }

  if (query.bedrooms) {
    const bhk = Number(query.bedrooms);
    if (bhk >= 4) {
      filter.bedrooms = { $gte: 4 };
    } else if (!Number.isNaN(bhk)) {
      filter.bedrooms = bhk;
    }
  }

  if (query.minArea || query.maxArea) {
    filter.carpetArea = {};
    if (query.minArea) filter.carpetArea.$gte = Number(query.minArea);
    if (query.maxArea) filter.carpetArea.$lte = Number(query.maxArea);
  }

  if (query.furnishingStatus) {
    filter.furnishingStatus = query.furnishingStatus;
  }

  if (query.availabilityStatus) {
    filter.availabilityStatus = query.availabilityStatus;
  }

  if (query.amenities) {
    const list = Array.isArray(query.amenities)
      ? query.amenities
      : String(query.amenities)
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);
    if (list.length > 0) {
      filter.amenities = { $all: list };
    }
  }

  if (query.isFeatured === "true") filter.isFeatured = true;
  if (query.isPremiumProject === "true") filter.isPremiumProject = true;

  return filter;
};

const resolveSort = (sortKey, purpose) => {
  const priceField = purpose === "rent" ? "monthlyRent" : "price";
  switch (sortKey) {
    case "price_asc":
      return { [priceField]: 1, createdAt: -1 };
    case "price_desc":
      return { [priceField]: -1, createdAt: -1 };
    case "newest":
    default:
      return { createdAt: -1 };
  }
};

export const getPublicProperties = async (query) => {
  const { page, limit, skip } = getPaginationParams(query);
  const filter = await buildPublicFilter(query);
  const sort = resolveSort(query.sort, query.purpose);

  const [items, total] = await Promise.all([
    Property.find(filter)
      .populate("category", "name slug propertyTypeGroup")
      .sort(sort)
      .skip(skip)
      .limit(limit),
    Property.countDocuments(filter),
  ]);

  return {
    items,
    pagination: buildPaginationMeta({ total, page, limit }),
  };
};

export const getFeaturedProperties = async (limit = 6) => {
  const filter = {
    publicationStatus: PUBLICATION_STATUSES.PUBLISHED,
    isDeleted: false,
    isFeatured: true,
  };
  if (env.isProduction && !env.presentationMode) {
    filter.isDemo = { $ne: true };
  }
  return Property.find(filter)
    .populate("category", "name slug propertyTypeGroup")
    .sort({ createdAt: -1 })
    .limit(limit);
};

export const getLatestProperties = async (limit = 6) => {
  const filter = {
    publicationStatus: PUBLICATION_STATUSES.PUBLISHED,
    isDeleted: false,
  };
  if (env.isProduction && !env.presentationMode) {
    filter.isDemo = { $ne: true };
  }
  return Property.find(filter)
    .populate("category", "name slug propertyTypeGroup")
    .sort({ createdAt: -1 })
    .limit(limit);
};

const deletePublicImageIfUnreferenced = async (imageMeta, excludePropertyId = null) => {
  if (!imageMeta?.publicId) return;
  const query = {
    $or: [
      { "images.publicId": imageMeta.publicId },
      { "floorPlan.publicId": imageMeta.publicId },
    ],
  };
  if (excludePropertyId) {
    query._id = { $ne: excludePropertyId };
  }
  const stillUsed = await Property.exists(query);
  if (!stillUsed) {
    await deletePublicImage(imageMeta).catch(() => {});
  }
};

export const getPublicPropertyBySlug = async (slug) => {
  const filter = {
    slug: slug.toLowerCase(),
    publicationStatus: PUBLICATION_STATUSES.PUBLISHED,
    isDeleted: false,
  };
  if (env.isProduction && !env.presentationMode) {
    filter.isDemo = { $ne: true };
  }
  const property = await Property.findOne(filter).populate(
    "category",
    "name slug propertyTypeGroup"
  );

  if (!property) {
    throw new ApiError(404, "Property listing not found.");
  }

  const relatedOr = [];
  if (property.category?._id) relatedOr.push({ category: property.category._id });
  if (property.city) relatedOr.push({ city: property.city });

  const relatedFilter = {
    _id: { $ne: property._id },
    publicationStatus: PUBLICATION_STATUSES.PUBLISHED,
    isDeleted: false,
  };
  if (property.listingPurpose && property.listingPurpose !== "unassigned") {
    relatedFilter.listingPurpose = property.listingPurpose;
  }
  if (relatedOr.length > 0) {
    relatedFilter.$or = relatedOr;
  }
  if (env.isProduction && !env.presentationMode) {
    relatedFilter.isDemo = { $ne: true };
  }

  const relatedProperties = await Property.find(relatedFilter)
    .populate("category", "name slug")
    .sort({ createdAt: -1 })
    .limit(3);

  return { property, relatedProperties };
};

export const getAdminProperties = async (query) => {
  const { page, limit, skip } = getPaginationParams(query);
  const filter = { isDeleted: false };

  if (query.publicationStatus) filter.publicationStatus = query.publicationStatus;
  if (query.availabilityStatus) filter.availabilityStatus = query.availabilityStatus;
  if (query.listingPurpose) filter.listingPurpose = query.listingPurpose;
  if (query.category) filter.category = query.category;
  if (query.search) {
    const regex = new RegExp(escapeRegex(query.search), "i");
    filter.$or = [
      { title: regex },
      { propertyCode: regex },
      { city: regex },
      { locality: regex },
    ];
  }

  const [items, total] = await Promise.all([
    Property.find(filter)
      .populate("category", "name slug propertyTypeGroup")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Property.countDocuments(filter),
  ]);

  return {
    items,
    pagination: buildPaginationMeta({ total, page, limit }),
  };
};

export const getAdminPropertyById = async (id) => {
  const property = await Property.findOne({ _id: id, isDeleted: false }).populate(
    "category",
    "name slug propertyTypeGroup"
  );
  if (!property) throw new ApiError(404, "Property not found.");
  return property;
};

export const createProperty = async (payload, actor, req) => {
  const category = await Category.findById(payload.category);
  if (!category) {
    throw new ApiError(400, "Selected property category does not exist.");
  }

  const [propertyCode, slug] = await Promise.all([
    generateReadableId("property"),
    buildUniqueSlug(payload.slug || payload.title),
  ]);

  const property = await Property.create({
    ...payload,
    propertyCode,
    slug,
    createdBy: actor._id,
    updatedBy: actor._id,
  });

  await logAudit({
    actor: actor._id,
    actorRole: actor.role,
    action: "PROPERTY_CREATED",
    resourceType: "Property",
    resourceId: property._id,
    details: { propertyCode, title: property.title },
    req,
  });

  return property.populate("category", "name slug propertyTypeGroup");
};

export const updateProperty = async (id, payload, actor, req) => {
  const property = await Property.findOne({ _id: id, isDeleted: false });
  if (!property) throw new ApiError(404, "Property not found.");

  if (payload.category) {
    const category = await Category.findById(payload.category);
    if (!category) throw new ApiError(400, "Invalid category specified.");
  }

  if (payload.slug && payload.slug !== property.slug) {
    payload.slug = await buildUniqueSlug(payload.slug, id);
  }

  Object.assign(property, payload, { updatedBy: actor._id });
  await property.save();

  await logAudit({
    actor: actor._id,
    actorRole: actor.role,
    action: "PROPERTY_UPDATED",
    resourceType: "Property",
    resourceId: property._id,
    details: { propertyCode: property.propertyCode },
    req,
  });

  return property.populate("category", "name slug propertyTypeGroup");
};

export const updatePropertyAvailability = async (
  id,
  availabilityStatus,
  actor,
  req
) => {
  const property = await Property.findOneAndUpdate(
    { _id: id, isDeleted: false },
    { availabilityStatus, updatedBy: actor._id },
    { new: true, runValidators: true }
  ).populate("category", "name slug");

  if (!property) throw new ApiError(404, "Property not found.");

  await logAudit({
    actor: actor._id,
    actorRole: actor.role,
    action: "PROPERTY_AVAILABILITY_UPDATED",
    resourceType: "Property",
    resourceId: property._id,
    details: { availabilityStatus },
    req,
  });

  return property;
};

export const updatePropertyPublication = async (
  id,
  publicationStatus,
  actor,
  req
) => {
  const property = await Property.findOneAndUpdate(
    { _id: id, isDeleted: false },
    { publicationStatus, updatedBy: actor._id },
    { new: true, runValidators: true }
  ).populate("category", "name slug");

  if (!property) throw new ApiError(404, "Property not found.");

  await logAudit({
    actor: actor._id,
    actorRole: actor.role,
    action: "PROPERTY_PUBLICATION_UPDATED",
    resourceType: "Property",
    resourceId: property._id,
    details: { publicationStatus },
    req,
  });

  return property;
};

export const softDeleteProperty = async (id, actor, req) => {
  const property = await Property.findOneAndUpdate(
    { _id: id, isDeleted: false },
    {
      isDeleted: true,
      deletedAt: new Date(),
      publicationStatus: PUBLICATION_STATUSES.ARCHIVED,
      availabilityStatus: AVAILABILITY_STATUSES.UNAVAILABLE,
      updatedBy: actor._id,
    },
    { new: true }
  );

  if (!property) throw new ApiError(404, "Property not found.");

  await logAudit({
    actor: actor._id,
    actorRole: actor.role,
    action: "PROPERTY_ARCHIVED",
    resourceType: "Property",
    resourceId: property._id,
    req,
  });

  return property;
};

export const uploadPropertyPhotos = async (id, files, body, actor, req) => {
  const property = await Property.findOne({ _id: id, isDeleted: false });
  if (!property) throw new ApiError(404, "Property not found.");

  if (!files || files.length === 0) {
    throw new ApiError(400, "Please select at least one image to upload.");
  }

  const uploadedImages = [];
  try {
    const roomTag = body?.roomTag || "other";
    const label = body?.label || "";
    const caption = body?.caption || "";
    const isRepresentative = String(body?.isRepresentative) === "true";

    for (let i = 0; i < files.length; i += 1) {
      const uploaded = await processAndUploadPublicImage(files[i], "properties");
      uploadedImages.push({
        ...uploaded,
        isCover:
          property.images.length === 0 && i === 0
            ? true
            : String(body?.coverIndex) === String(i),
        order: property.images.length + i,
        caption,
        label,
        roomTag,
        isRepresentative,
      });
    }

    if (uploadedImages.some((img) => img.isCover)) {
      property.images.forEach((img) => {
        img.isCover = false;
      });
    }

    property.images.push(...uploadedImages);
    property.updatedBy = actor._id;
    await property.save();

    await logAudit({
      actor: actor._id,
      actorRole: actor.role,
      action: "PROPERTY_IMAGES_UPLOADED",
      resourceType: "Property",
      resourceId: property._id,
      details: { count: uploadedImages.length },
      req,
    });

    return property;
  } catch (err) {
    await Promise.all(uploadedImages.map((img) => deletePublicImage(img)));
    throw err;
  }
};

export const setCoverOrReorderImages = async (id, body, actor) => {
  const property = await Property.findOne({ _id: id, isDeleted: false });
  if (!property) throw new ApiError(404, "Property not found.");

  if (body.coverImageId) {
    let found = false;
    property.images.forEach((img) => {
      if (String(img._id) === String(body.coverImageId)) {
        img.isCover = true;
        found = true;
      } else {
        img.isCover = false;
      }
    });
    if (!found) throw new ApiError(404, "Specified image not found.");
  }

  if (Array.isArray(body.orderedIds)) {
    const orderMap = new Map(
      body.orderedIds.map((imgId, idx) => [String(imgId), idx])
    );
    property.images.forEach((img) => {
      if (orderMap.has(String(img._id))) {
        img.order = orderMap.get(String(img._id));
      }
    });
    property.images.sort((a, b) => a.order - b.order);
  }

  property.updatedBy = actor._id;
  await property.save();
  return property;
};

export const removePropertyImage = async (propertyId, imageId, actor, req) => {
  const property = await Property.findOne({ _id: propertyId, isDeleted: false });
  if (!property) throw new ApiError(404, "Property not found.");

  const target = property.images.id(imageId);
  if (!target) throw new ApiError(404, "Property image not found.");

  const wasCover = target.isCover;
  const imageMeta = { publicId: target.publicId, provider: target.provider };

  target.deleteOne();

  if (wasCover && property.images.length > 0) {
    property.images[0].isCover = true;
  }

  property.updatedBy = actor._id;
  await property.save();
  await deletePublicImageIfUnreferenced(imageMeta, property._id);

  await logAudit({
    actor: actor._id,
    actorRole: actor.role,
    action: "PROPERTY_IMAGE_DELETED",
    resourceType: "Property",
    resourceId: property._id,
    details: { imageId },
    req,
  });

  return property;
};

export const updatePropertyImageMeta = async (propertyId, imageId, body, actor) => {
  const property = await Property.findOne({ _id: propertyId, isDeleted: false });
  if (!property) throw new ApiError(404, "Property not found.");

  const target = property.images.id(imageId);
  if (!target) throw new ApiError(404, "Property image not found.");

  if (body.caption !== undefined) target.caption = body.caption;
  if (body.label !== undefined) target.label = body.label;
  if (body.roomTag !== undefined) target.roomTag = body.roomTag;
  if (body.isRepresentative !== undefined) target.isRepresentative = body.isRepresentative;

  property.updatedBy = actor._id;
  await property.save();
  return property;
};

export const replacePropertyImage = async (propertyId, imageId, file, actor, req) => {
  const property = await Property.findOne({ _id: propertyId, isDeleted: false });
  if (!property) throw new ApiError(404, "Property not found.");

  const target = property.images.id(imageId);
  if (!target) throw new ApiError(404, "Property image not found.");
  if (!file) throw new ApiError(400, "Please select a replacement image.");

  const oldMeta = { publicId: target.publicId, provider: target.provider };
  const uploaded = await processAndUploadPublicImage(file, "properties");

  target.url = uploaded.url;
  target.publicId = uploaded.publicId;
  target.provider = uploaded.provider;
  property.updatedBy = actor._id;

  try {
    await property.save();
  } catch (err) {
    await deletePublicImage(uploaded).catch(() => {});
    throw err;
  }

  await deletePublicImageIfUnreferenced(oldMeta, property._id);

  await logAudit({
    actor: actor._id,
    actorRole: actor.role,
    action: "PROPERTY_IMAGE_REPLACED",
    resourceType: "Property",
    resourceId: property._id,
    details: { imageId },
    req,
  });

  return property;
};

export const uploadPropertyFloorPlan = async (propertyId, file, body, actor, req) => {
  const property = await Property.findOne({ _id: propertyId, isDeleted: false });
  if (!property) throw new ApiError(404, "Property not found.");
  if (!file) throw new ApiError(400, "Please select a floor plan image.");

  const oldMeta = property.floorPlan?.publicId
    ? { publicId: property.floorPlan.publicId, provider: property.floorPlan.provider }
    : null;
  const uploaded = await processAndUploadPublicImage(file, "properties");

  property.floorPlan = {
    ...uploaded,
    caption: body?.caption || property.floorPlan?.caption || "Floor Plan",
    isRepresentative: String(body?.isRepresentative) === "true",
    note: body?.note || "",
  };
  property.updatedBy = actor._id;

  try {
    await property.save();
  } catch (err) {
    await deletePublicImage(uploaded).catch(() => {});
    throw err;
  }

  if (oldMeta) {
    await deletePublicImageIfUnreferenced(oldMeta, property._id);
  }

  await logAudit({
    actor: actor._id,
    actorRole: actor.role,
    action: "PROPERTY_FLOOR_PLAN_UPLOADED",
    resourceType: "Property",
    resourceId: property._id,
    req,
  });

  return property;
};

export const deletePropertyFloorPlan = async (propertyId, actor, req) => {
  const property = await Property.findOne({ _id: propertyId, isDeleted: false });
  if (!property) throw new ApiError(404, "Property not found.");

  const oldMeta = property.floorPlan?.publicId
    ? { publicId: property.floorPlan.publicId, provider: property.floorPlan.provider }
    : null;

  property.floorPlan = {
    url: "",
    publicId: "",
    provider: "local",
    caption: "",
    isRepresentative: false,
    note: "",
  };
  property.updatedBy = actor._id;
  await property.save();

  if (oldMeta) {
    await deletePublicImageIfUnreferenced(oldMeta, property._id);
  }

  await logAudit({
    actor: actor._id,
    actorRole: actor.role,
    action: "PROPERTY_FLOOR_PLAN_DELETED",
    resourceType: "Property",
    resourceId: property._id,
    req,
  });

  return property;
};
