import { Router } from "express";
import * as siteVisitController from "../controllers/siteVisitController.js";
import {
  authenticate,
  authenticateAdmin,
  optionalAuthenticate,
} from "../middleware/authMiddleware.js";
import { enquiryLimiter } from "../middleware/rateLimitMiddleware.js";
import { requireAdmin } from "../middleware/roleMiddleware.js";
import { validate, validateObjectId } from "../middleware/validateMiddleware.js";
import {
  createSiteVisitSchema,
  rescheduleSiteVisitSchema,
  updateSiteVisitStatusSchema,
} from "../validators/siteVisitValidator.js";

export const publicSiteVisitRouter = Router();
publicSiteVisitRouter.post(
  "/",
  enquiryLimiter,
  optionalAuthenticate,
  validate(createSiteVisitSchema),
  siteVisitController.createSiteVisit
);
publicSiteVisitRouter.get("/my", authenticate, siteVisitController.getMySiteVisits);
publicSiteVisitRouter.patch(
  "/my/:id/cancel",
  authenticate,
  validateObjectId("id"),
  siteVisitController.cancelMySiteVisit
);
publicSiteVisitRouter.patch(
  "/my/:id/reschedule",
  authenticate,
  validateObjectId("id"),
  validate(rescheduleSiteVisitSchema),
  siteVisitController.rescheduleMySiteVisit
);

export const adminSiteVisitRouter = Router();
adminSiteVisitRouter.use(authenticateAdmin, requireAdmin);
adminSiteVisitRouter.get("/", siteVisitController.getAdminSiteVisits);
adminSiteVisitRouter.patch(
  "/:id/status",
  validateObjectId("id"),
  validate(updateSiteVisitStatusSchema),
  siteVisitController.updateSiteVisitStatus
);

export default publicSiteVisitRouter;
