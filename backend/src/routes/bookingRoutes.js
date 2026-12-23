import { Router } from "express";
import * as bookingController from "../controllers/bookingController.js";
import { ROLES } from "../constants/roles.js";
import { authenticate, authenticateAdmin } from "../middleware/authMiddleware.js";
import { authorize, requireAdmin } from "../middleware/roleMiddleware.js";
import { uploadBookingDocuments } from "../middleware/uploadMiddleware.js";
import { validate, validateObjectId } from "../middleware/validateMiddleware.js";
import ApiError from "../utils/ApiError.js";
import {
  cancelBookingSchema,
  createBookingSchema,
  recordPaymentSchema,
  updateBookingStatusSchema,
} from "../validators/bookingValidator.js";

const parseBookingMultipartBody = (req, _res, next) => {
  try {
    if (typeof req.body?.customerInfo === "string") {
      req.body.customerInfo = JSON.parse(req.body.customerInfo);
    }
    if (typeof req.body?.documentMeta === "string") {
      req.body.documentMeta = JSON.parse(req.body.documentMeta);
    }
    if (req.body?.consentAccepted === "true") {
      req.body.consentAccepted = true;
    } else if (req.body?.consentAccepted === "false") {
      req.body.consentAccepted = false;
    }
    if (req.body?.preferredVisitDate === "" || req.body?.preferredVisitDate === "null") {
      req.body.preferredVisitDate = null;
    }
    next();
  } catch {
    next(new ApiError(400, "Invalid multipart booking payload format."));
  }
};

export const customerBookingRouter = Router();
customerBookingRouter.use(authenticate);
customerBookingRouter.post(
  "/",
  authorize(ROLES.CUSTOMER),
  uploadBookingDocuments.array("documents", 10),
  parseBookingMultipartBody,
  validate(createBookingSchema),
  bookingController.createBooking
);
customerBookingRouter.get("/my", bookingController.getMyBookings);
customerBookingRouter.get(
  "/my/:id",
  validateObjectId("id"),
  bookingController.getMyBookingById
);
customerBookingRouter.patch(
  "/:id/cancel",
  validateObjectId("id"),
  validate(cancelBookingSchema),
  bookingController.cancelBooking
);

export const adminBookingRouter = Router();
adminBookingRouter.use(authenticateAdmin, requireAdmin);
adminBookingRouter.get("/", bookingController.getAdminBookings);
adminBookingRouter.get(
  "/:id",
  validateObjectId("id"),
  bookingController.getAdminBookingById
);
adminBookingRouter.patch(
  "/:id/status",
  validateObjectId("id"),
  validate(updateBookingStatusSchema),
  bookingController.updateBookingStatus
);
adminBookingRouter.post(
  "/:id/payments",
  validateObjectId("id"),
  validate(recordPaymentSchema),
  bookingController.recordPayment
);

export default customerBookingRouter;
