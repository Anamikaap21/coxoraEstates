import { env } from "../config/env.js";
import { PUBLICATION_STATUSES } from "../constants/propertyStatus.js";
import Category from "../models/Category.js";
import Property from "../models/Property.js";
import ApiError from "../utils/ApiError.js";
import slugify from "../utils/slugify.js";
import { logAudit } from "./auditService.js";
import { deletePublicImage, processAndUploadPublicImage } from "./storage/storageService.js";

export const getPublicCategories = async () => {
  const categories = await Category.find({ isActive: true }).sort({
    displayOrder: 1,
    name: 1,
  });

  const propMatch = {
    isDeleted: false,
    publicationStatus: PUBLICATION_STATUSES.PUBLISHED,
  };
  if (env.isProduction && !env.presentationMode) {
    propMatch.isDemo = { $ne: true };
  }

  const counts = await Property.aggregate([
    { $match: propMatch },
    { $group: { _id: "$category", count: { $sum: 1 } } },
  ]);

  const countMap = new Map(counts.map((c) => [String(c._id), c.count]));
  return categories.map((cat) => ({
    ...cat.toObject(),
    propertyCount: countMap.get(String(cat._id)) || 0,
  }));
};

export const getAdminCategories = async () => {
  const categories = await Category.find().sort({ displayOrder: 1, name: 1 });
  const counts = await Property.aggregate([
    { $match: { isDeleted: false } },
    { $group: { _id: "$category", count: { $sum: 1 } } },
  ]);
  const countMap = new Map(counts.map((c) => [String(c._id), c.count]));
  return categories.map((cat) => ({
    ...cat.toObject(),
    propertyCount: countMap.get(String(cat._id)) || 0,
  }));
};

export const createCategory = async (payload, file, actor, req) => {
  const slug = slugify(payload.slug || payload.name);
  const existing = await Category.findOne({
    $or: [{ name: payload.name }, { slug }],
  });
  if (existing) {
    throw new ApiError(409, "A category with this name or slug already exists.");
  }

  let image = { url: "", publicId: "", provider: "local" };
  if (file) {
    image = await processAndUploadPublicImage(file, "categories");
  }

  try {
    const category = await Category.create({
      name: payload.name,
      slug,
      description: payload.description || "",
      propertyTypeGroup: payload.propertyTypeGroup || "residential",
      isActive: payload.isActive ?? true,
      displayOrder: payload.displayOrder ?? 0,
      image,
    });

    await logAudit({
      actor: actor._id,
      actorRole: actor.role,
      action: "CATEGORY_CREATED",
      resourceType: "Category",
      resourceId: category._id,
      req,
    });

    return category;
  } catch (err) {
    if (image.publicId) {
      await deletePublicImage(image);
    }
    throw err;
  }
};

export const updateCategory = async (id, payload, file, actor, req) => {
  const category = await Category.findById(id);
  if (!category) throw new ApiError(404, "Category not found.");

  if (payload.name && payload.name !== category.name) {
    const duplicate = await Category.findOne({
      _id: { $ne: id },
      name: payload.name,
    });
    if (duplicate) {
      throw new ApiError(409, "Another category with this name exists.");
    }
    category.name = payload.name;
  }

  if (payload.slug) {
    category.slug = slugify(payload.slug);
  }
  if (payload.description !== undefined) category.description = payload.description;
  if (payload.propertyTypeGroup !== undefined)
    category.propertyTypeGroup = payload.propertyTypeGroup;
  if (payload.isActive !== undefined) category.isActive = payload.isActive;
  if (payload.displayOrder !== undefined) category.displayOrder = payload.displayOrder;

  let uploaded = null;
  const oldImage = category.image?.publicId ? { ...category.image.toObject?.() || category.image } : null;

  if (file) {
    uploaded = await processAndUploadPublicImage(file, "categories");
    category.image = uploaded;
  }

  try {
    await category.save();
    if (uploaded && oldImage?.publicId) {
      await deletePublicImage(oldImage);
    }
  } catch (err) {
    if (uploaded?.publicId) {
      await deletePublicImage(uploaded);
    }
    throw err;
  }

  await logAudit({
    actor: actor._id,
    actorRole: actor.role,
    action: "CATEGORY_UPDATED",
    resourceType: "Category",
    resourceId: category._id,
    req,
  });

  return category;
};

export const deleteCategory = async (id, actor, req) => {
  const category = await Category.findById(id);
  if (!category) throw new ApiError(404, "Category not found.");

  const linkedCount = await Property.countDocuments({
    category: id,
    isDeleted: false,
  });

  if (linkedCount > 0) {
    throw new ApiError(
      409,
      `Cannot delete category while ${linkedCount} active or archived properties reference it. Reassign properties or deactivate the category instead.`
    );
  }

  if (category.image?.publicId) {
    await deletePublicImage(category.image);
  }

  await category.deleteOne();

  await logAudit({
    actor: actor._id,
    actorRole: actor.role,
    action: "CATEGORY_DELETED",
    resourceType: "Category",
    resourceId: id,
    req,
  });

  return true;
};
