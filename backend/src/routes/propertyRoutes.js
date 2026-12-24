import { Router } from "express";
import * as propertyController from "../controllers/propertyController.js";
import { authenticateAdmin } from "../middleware/authMiddleware.js";
import { requireAdmin } from "../middleware/roleMiddleware.js";
import { uploadPropertyImages, uploadSingleImage } from "../middleware/uploadMiddleware.js";
import { validate, validateObjectId } from "../middleware/validateMiddleware.js";
import {
  propertyBodySchema,
  publicPropertyQuerySchema,
  updatePropertyImageMetaSchema,
  updatePropertyPublishSchema,
  updatePropertySchema,
  updatePropertyStatusSchema,
} from "../validators/propertyValidator.js";

export const publicPropertyRouter = Router();
publicPropertyRouter.get(
  "/",
  validate(publicPropertyQuerySchema, "query"),
  propertyController.getPublicProperties
);
publicPropertyRouter.get("/featured", propertyController.getFeaturedProperties);
publicPropertyRouter.get("/latest", propertyController.getLatestProperties);
publicPropertyRouter.get("/:slug", propertyController.getPublicPropertyBySlug);

export const adminPropertyRouter = Router();
adminPropertyRouter.use(authenticateAdmin, requireAdmin);
adminPropertyRouter.get("/", propertyController.getAdminProperties);
adminPropertyRouter.post(
  "/",
  validate(propertyBodySchema),
  propertyController.createProperty
);
adminPropertyRouter.get(
  "/:id",
  validateObjectId("id"),
  propertyController.getAdminPropertyById
);
adminPropertyRouter.patch(
  "/:id",
  validateObjectId("id"),
  validate(updatePropertySchema),
  propertyController.updateProperty
);
adminPropertyRouter.delete(
  "/:id",
  validateObjectId("id"),
  propertyController.deleteProperty
);
adminPropertyRouter.patch(
  "/:id/status",
  validateObjectId("id"),
  validate(updatePropertyStatusSchema),
  propertyController.updatePropertyStatus
);
adminPropertyRouter.patch(
  "/:id/publish",
  validateObjectId("id"),
  validate(updatePropertyPublishSchema),
  propertyController.updatePropertyPublish
);
adminPropertyRouter.post(
  "/:id/images",
  validateObjectId("id"),
  uploadPropertyImages.array("images", 15),
  propertyController.uploadPropertyImages
);
adminPropertyRouter.patch(
  "/:id/images/order",
  validateObjectId("id"),
  propertyController.reorderPropertyImages
);
adminPropertyRouter.delete(
  "/:id/images/:imageId",
  validateObjectId("id"),
  validateObjectId("imageId"),
  propertyController.deletePropertyImage
);
adminPropertyRouter.patch(
  "/:id/images/:imageId",
  validateObjectId("id"),
  validateObjectId("imageId"),
  validate(updatePropertyImageMetaSchema),
  propertyController.updatePropertyImageMeta
);
adminPropertyRouter.post(
  "/:id/images/:imageId/replace",
  validateObjectId("id"),
  validateObjectId("imageId"),
  uploadSingleImage.single("image"),
  propertyController.replacePropertyImage
);
adminPropertyRouter.post(
  "/:id/floor-plan",
  validateObjectId("id"),
  uploadSingleImage.single("floorPlan"),
  propertyController.uploadPropertyFloorPlan
);
adminPropertyRouter.delete(
  "/:id/floor-plan",
  validateObjectId("id"),
  propertyController.deletePropertyFloorPlan
);

export default publicPropertyRouter;
