import * as contentService from "../services/contentService.js";
import { sendSuccess } from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";

export const getPublicBanners = asyncHandler(async (_req, res) => {
  const banners = await contentService.getPublicBanners();
  return sendSuccess(res, 200, { banners }, "Banners fetched");
});

export const getAdminBanners = asyncHandler(async (_req, res) => {
  const banners = await contentService.getAdminBanners();
  return sendSuccess(res, 200, { banners }, "Admin banners fetched");
});

export const createBanner = asyncHandler(async (req, res) => {
  const banner = await contentService.createBanner(
    req.body,
    req.file,
    req.user,
    req
  );
  return sendSuccess(res, 201, { banner }, "Banner created");
});

export const updateBanner = asyncHandler(async (req, res) => {
  const banner = await contentService.updateBanner(
    req.params.id,
    req.body,
    req.file,
    req.user,
    req
  );
  return sendSuccess(res, 200, { banner }, "Banner updated");
});

export const deleteBanner = asyncHandler(async (req, res) => {
  await contentService.deleteBanner(req.params.id, req.user, req);
  return sendSuccess(res, 200, null, "Banner deleted");
});

export const getPublicTestimonials = asyncHandler(async (_req, res) => {
  const testimonials = await contentService.getPublicTestimonials();
  return sendSuccess(res, 200, { testimonials }, "Testimonials fetched");
});

export const getAdminTestimonials = asyncHandler(async (_req, res) => {
  const testimonials = await contentService.getAdminTestimonials();
  return sendSuccess(res, 200, { testimonials }, "Admin testimonials fetched");
});

export const createTestimonial = asyncHandler(async (req, res) => {
  const testimonial = await contentService.createTestimonial(
    req.body,
    req.user,
    req
  );
  return sendSuccess(res, 201, { testimonial }, "Testimonial created");
});

export const updateTestimonial = asyncHandler(async (req, res) => {
  const testimonial = await contentService.updateTestimonial(
    req.params.id,
    req.body,
    req.user,
    req
  );
  return sendSuccess(res, 200, { testimonial }, "Testimonial updated");
});

export const deleteTestimonial = asyncHandler(async (req, res) => {
  await contentService.deleteTestimonial(req.params.id, req.user, req);
  return sendSuccess(res, 200, null, "Testimonial deleted");
});
