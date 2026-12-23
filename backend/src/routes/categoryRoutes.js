import { Router } from "express";
import * as categoryController from "../controllers/categoryController.js";
import { authenticateAdmin } from "../middleware/authMiddleware.js";
import { requireAdmin } from "../middleware/roleMiddleware.js";
import { uploadSingleImage } from "../middleware/uploadMiddleware.js";
import { validate } from "../middleware/validateMiddleware.js";
import {
  createCategorySchema,
  updateCategorySchema,
} from "../validators/categoryValidator.js";

export const publicCategoryRouter = Router();
publicCategoryRouter.get("/", categoryController.getPublicCategories);

export const adminCategoryRouter = Router();
adminCategoryRouter.use(authenticateAdmin, requireAdmin);
adminCategoryRouter.get("/", categoryController.getAdminCategories);
adminCategoryRouter.post(
  "/",
  uploadSingleImage.single("image"),
  validate(createCategorySchema),
  categoryController.createCategory
);
adminCategoryRouter.patch(
  "/:id",
  uploadSingleImage.single("image"),
  validate(updateCategorySchema),
  categoryController.updateCategory
);
adminCategoryRouter.delete("/:id", categoryController.deleteCategory);

export default publicCategoryRouter;
