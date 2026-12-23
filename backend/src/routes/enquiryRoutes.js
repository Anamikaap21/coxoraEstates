import { Router } from "express";
import * as enquiryController from "../controllers/enquiryController.js";
import { authenticateAdmin, optionalAuthenticate } from "../middleware/authMiddleware.js";
import { enquiryLimiter } from "../middleware/rateLimitMiddleware.js";
import { requireAdmin } from "../middleware/roleMiddleware.js";
import { validate } from "../middleware/validateMiddleware.js";
import {
  addEnquiryFollowUpSchema,
  createEnquirySchema,
  updateEnquiryStatusSchema,
} from "../validators/enquiryValidator.js";

export const publicEnquiryRouter = Router();
publicEnquiryRouter.post(
  "/",
  enquiryLimiter,
  optionalAuthenticate,
  validate(createEnquirySchema),
  enquiryController.createEnquiry
);

export const adminEnquiryRouter = Router();
adminEnquiryRouter.use(authenticateAdmin, requireAdmin);
adminEnquiryRouter.get("/", enquiryController.getAdminEnquiries);
adminEnquiryRouter.get("/:id", enquiryController.getAdminEnquiryById);
adminEnquiryRouter.patch(
  "/:id/status",
  validate(updateEnquiryStatusSchema),
  enquiryController.updateEnquiryStatus
);
adminEnquiryRouter.post(
  "/:id/follow-ups",
  validate(addEnquiryFollowUpSchema),
  enquiryController.addFollowUp
);

export default publicEnquiryRouter;
