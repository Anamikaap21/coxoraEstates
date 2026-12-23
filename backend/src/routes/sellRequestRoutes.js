import { Router } from "express";
import * as sellRequestController from "../controllers/sellRequestController.js";
import { authenticate, authenticateAdmin } from "../middleware/authMiddleware.js";
import { requireAdmin } from "../middleware/roleMiddleware.js";
import { uploadPropertyImages } from "../middleware/uploadMiddleware.js";
import { validate } from "../middleware/validateMiddleware.js";
import {
  createSellRequestSchema,
  updateSellRequestStatusSchema,
} from "../validators/sellRequestValidator.js";

export const customerSellRequestRouter = Router();
customerSellRequestRouter.use(authenticate);
customerSellRequestRouter.post(
  "/",
  uploadPropertyImages.array("images", 10),
  validate(createSellRequestSchema),
  sellRequestController.createSellRequest
);
customerSellRequestRouter.get("/my", sellRequestController.getMySellRequests);
customerSellRequestRouter.get("/my/:id", sellRequestController.getMySellRequestById);

export const adminSellRequestRouter = Router();
adminSellRequestRouter.use(authenticateAdmin, requireAdmin);
adminSellRequestRouter.get("/", sellRequestController.getAdminSellRequests);
adminSellRequestRouter.get("/:id", sellRequestController.getAdminSellRequestById);
adminSellRequestRouter.patch(
  "/:id/status",
  validate(updateSellRequestStatusSchema),
  sellRequestController.updateSellRequestStatus
);
adminSellRequestRouter.post(
  "/:id/convert",
  sellRequestController.convertToPropertyListing
);

export default customerSellRequestRouter;
