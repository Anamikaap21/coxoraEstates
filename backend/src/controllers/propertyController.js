import * as propertyService from "../services/propertyService.js";
import { sendSuccess } from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";

export const getPublicProperties = asyncHandler(async (req, res) => {
  const data = await propertyService.getPublicProperties(req.query);
  return sendSuccess(res, 200, data, "Properties fetched");
});

export const getFeaturedProperties = asyncHandler(async (req, res) => {
  const properties = await propertyService.getFeaturedProperties(
    Number(req.query.limit) || 6
  );
  return sendSuccess(res, 200, { properties }, "Featured properties fetched");
});

export const getLatestProperties = asyncHandler(async (req, res) => {
  const properties = await propertyService.getLatestProperties(
    Number(req.query.limit) || 6
  );
  return sendSuccess(res, 200, { properties }, "Latest properties fetched");
});

export const getPublicPropertyBySlug = asyncHandler(async (req, res) => {
  const data = await propertyService.getPublicPropertyBySlug(req.params.slug);
  return sendSuccess(res, 200, data, "Property details fetched");
});

export const getAdminProperties = asyncHandler(async (req, res) => {
  const data = await propertyService.getAdminProperties(req.query);
  return sendSuccess(res, 200, data, "Admin properties fetched");
});

export const getAdminPropertyById = asyncHandler(async (req, res) => {
  const property = await propertyService.getAdminPropertyById(req.params.id);
  return sendSuccess(res, 200, { property }, "Property details fetched");
});

export const createProperty = asyncHandler(async (req, res) => {
  const property = await propertyService.createProperty(req.body, req.user, req);
  return sendSuccess(res, 201, { property }, "Property created successfully");
});

export const updateProperty = asyncHandler(async (req, res) => {
  const property = await propertyService.updateProperty(
    req.params.id,
    req.body,
    req.user,
    req
  );
  return sendSuccess(res, 200, { property }, "Property updated successfully");
});

export const deleteProperty = asyncHandler(async (req, res) => {
  await propertyService.softDeleteProperty(req.params.id, req.user, req);
  return sendSuccess(res, 200, null, "Property archived successfully");
});

export const updatePropertyStatus = asyncHandler(async (req, res) => {
  const property = await propertyService.updatePropertyAvailability(
    req.params.id,
    req.body.availabilityStatus,
    req.user,
    req
  );
  return sendSuccess(
    res,
    200,
    { property },
    "Property availability status updated"
  );
});

export const updatePropertyPublish = asyncHandler(async (req, res) => {
  const property = await propertyService.updatePropertyPublication(
    req.params.id,
    req.body.publicationStatus,
    req.user,
    req
  );
  return sendSuccess(
    res,
    200,
    { property },
    "Property publication status updated"
  );
});

export const uploadPropertyImages = asyncHandler(async (req, res) => {
  const property = await propertyService.uploadPropertyPhotos(
    req.params.id,
    req.files,
    req.body,
    req.user,
    req
  );
  return sendSuccess(res, 200, { property }, "Property images uploaded");
});

export const reorderPropertyImages = asyncHandler(async (req, res) => {
  const property = await propertyService.setCoverOrReorderImages(
    req.params.id,
    req.body,
    req.user
  );
  return sendSuccess(res, 200, { property }, "Property image settings updated");
});

export const deletePropertyImage = asyncHandler(async (req, res) => {
  const property = await propertyService.removePropertyImage(
    req.params.id,
    req.params.imageId,
    req.user,
    req
  );
  return sendSuccess(res, 200, { property }, "Property image deleted");
});

export const updatePropertyImageMeta = asyncHandler(async (req, res) => {
  const property = await propertyService.updatePropertyImageMeta(
    req.params.id,
    req.params.imageId,
    req.body,
    req.user
  );
  return sendSuccess(res, 200, { property }, "Image details updated");
});

export const replacePropertyImage = asyncHandler(async (req, res) => {
  const property = await propertyService.replacePropertyImage(
    req.params.id,
    req.params.imageId,
    req.file,
    req.user,
    req
  );
  return sendSuccess(res, 200, { property }, "Property image replaced");
});

export const uploadPropertyFloorPlan = asyncHandler(async (req, res) => {
  const property = await propertyService.uploadPropertyFloorPlan(
    req.params.id,
    req.file,
    req.body,
    req.user,
    req
  );
  return sendSuccess(res, 200, { property }, "Floor plan uploaded");
});

export const deletePropertyFloorPlan = asyncHandler(async (req, res) => {
  const property = await propertyService.deletePropertyFloorPlan(
    req.params.id,
    req.user,
    req
  );
  return sendSuccess(res, 200, { property }, "Floor plan removed");
});
