import { env } from "../config/env.js";
import Banner from "../models/Banner.js";
import Testimonial from "../models/Testimonial.js";
import ApiError from "../utils/ApiError.js";
import { logAudit } from "./auditService.js";
import { deletePublicImage, processAndUploadPublicImage } from "./storage/storageService.js";

export const getPublicBanners = async () => {
  const filter = { isActive: true };
  if (env.isProduction && !env.presentationMode) {
    filter.isDemo = { $ne: true };
  }
  return Banner.find(filter).sort({ displayOrder: 1, createdAt: -1 });
};

export const getAdminBanners = async () => {
  return Banner.find().sort({ displayOrder: 1, createdAt: -1 });
};

export const createBanner = async (payload, file, actor, req) => {
  if (!file) throw new ApiError(400, "Banner image is required.");
  const uploaded = await processAndUploadPublicImage(file, "banners");

  try {
    const banner = await Banner.create({
      ...payload,
      image: uploaded,
    });
    await logAudit({
      actor: actor._id,
      actorRole: actor.role,
      action: "BANNER_CREATED",
      resourceType: "Banner",
      resourceId: banner._id,
      req,
    });
    return banner;
  } catch (err) {
    await deletePublicImage(uploaded);
    throw err;
  }
};

export const updateBanner = async (id, payload, file, actor, req) => {
  const banner = await Banner.findById(id);
  if (!banner) throw new ApiError(404, "Banner not found.");

  Object.assign(banner, payload);
  let newImg = null;
  const oldImg = banner.image?.publicId ? { ...banner.image.toObject?.() || banner.image } : null;

  if (file) {
    newImg = await processAndUploadPublicImage(file, "banners");
    banner.image = newImg;
  }

  try {
    await banner.save();
    if (newImg && oldImg?.publicId) {
      await deletePublicImage(oldImg);
    }
  } catch (err) {
    if (newImg) await deletePublicImage(newImg);
    throw err;
  }

  await logAudit({
    actor: actor._id,
    actorRole: actor.role,
    action: "BANNER_UPDATED",
    resourceType: "Banner",
    resourceId: banner._id,
    req,
  });

  return banner;
};

export const deleteBanner = async (id, actor, req) => {
  const banner = await Banner.findById(id);
  if (!banner) throw new ApiError(404, "Banner not found.");
  if (banner.image?.publicId) {
    await deletePublicImage(banner.image);
  }
  await banner.deleteOne();

  await logAudit({
    actor: actor._id,
    actorRole: actor.role,
    action: "BANNER_DELETED",
    resourceType: "Banner",
    resourceId: id,
    req,
  });

  return true;
};

export const getPublicTestimonials = async () => {
  const filter = { isPublished: true };
  if (env.isProduction && !env.presentationMode) {
    filter.isDemo = { $ne: true };
  }
  return Testimonial.find(filter).sort({
    displayOrder: 1,
    createdAt: -1,
  });
};

export const getAdminTestimonials = async () => {
  return Testimonial.find().sort({ displayOrder: 1, createdAt: -1 });
};

export const createTestimonial = async (payload, actor, req) => {
  const testimonial = await Testimonial.create(payload);
  await logAudit({
    actor: actor._id,
    actorRole: actor.role,
    action: "TESTIMONIAL_CREATED",
    resourceType: "Testimonial",
    resourceId: testimonial._id,
    req,
  });
  return testimonial;
};

export const updateTestimonial = async (id, payload, actor, req) => {
  const testimonial = await Testimonial.findByIdAndUpdate(id, payload, {
    new: true,
    runValidators: true,
  });
  if (!testimonial) throw new ApiError(404, "Testimonial not found.");
  await logAudit({
    actor: actor._id,
    actorRole: actor.role,
    action: "TESTIMONIAL_UPDATED",
    resourceType: "Testimonial",
    resourceId: id,
    req,
  });
  return testimonial;
};

export const deleteTestimonial = async (id, actor, req) => {
  const testimonial = await Testimonial.findByIdAndDelete(id);
  if (!testimonial) throw new ApiError(404, "Testimonial not found.");
  await logAudit({
    actor: actor._id,
    actorRole: actor.role,
    action: "TESTIMONIAL_DELETED",
    resourceType: "Testimonial",
    resourceId: id,
    req,
  });
  return true;
};
