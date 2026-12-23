import * as categoryService from "../services/categoryService.js";
import { sendSuccess } from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";

export const getPublicCategories = asyncHandler(async (_req, res) => {
  const categories = await categoryService.getPublicCategories();
  return sendSuccess(res, 200, { categories }, "Categories fetched");
});

export const getAdminCategories = asyncHandler(async (_req, res) => {
  const categories = await categoryService.getAdminCategories();
  return sendSuccess(res, 200, { categories }, "Admin categories fetched");
});

export const createCategory = asyncHandler(async (req, res) => {
  const category = await categoryService.createCategory(
    req.body,
    req.file,
    req.user,
    req
  );
  return sendSuccess(res, 201, { category }, "Category created successfully");
});

export const updateCategory = asyncHandler(async (req, res) => {
  const category = await categoryService.updateCategory(
    req.params.id,
    req.body,
    req.file,
    req.user,
    req
  );
  return sendSuccess(res, 200, { category }, "Category updated successfully");
});

export const deleteCategory = asyncHandler(async (req, res) => {
  await categoryService.deleteCategory(req.params.id, req.user, req);
  return sendSuccess(res, 200, null, "Category deleted successfully");
});
