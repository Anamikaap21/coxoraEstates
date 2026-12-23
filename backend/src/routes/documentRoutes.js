import { Router } from "express";
import * as documentController from "../controllers/documentController.js";
import {
  authenticate,
  authenticateAdmin,
  authenticateAnyPortal,
} from "../middleware/authMiddleware.js";
import { requireAdmin } from "../middleware/roleMiddleware.js";
import { uploadPrivateDocument } from "../middleware/uploadMiddleware.js";
import { validate } from "../middleware/validateMiddleware.js";
import {
  uploadDocumentSchema,
  verifyDocumentSchema,
} from "../validators/documentValidator.js";

export const customerDocumentRouter = Router();
customerDocumentRouter.get("/requirements", documentController.getRequirements);
customerDocumentRouter.get(
  "/:id/access",
  authenticateAnyPortal,
  documentController.accessDocument
);
customerDocumentRouter.use(authenticate);
customerDocumentRouter.post(
  "/upload",
  uploadPrivateDocument.single("document"),
  validate(uploadDocumentSchema),
  documentController.uploadDocument
);
customerDocumentRouter.get("/my", documentController.getMyDocuments);
customerDocumentRouter.patch(
  "/:id/resubmit",
  uploadPrivateDocument.single("document"),
  documentController.resubmitDocument
);

export const adminDocumentRouter = Router();
adminDocumentRouter.use(authenticateAdmin, requireAdmin);
adminDocumentRouter.get("/", documentController.getAdminDocuments);
adminDocumentRouter.patch(
  "/:id/verify",
  validate(verifyDocumentSchema),
  documentController.verifyDocument
);
adminDocumentRouter.post("/requirements", documentController.upsertRequirement);
adminDocumentRouter.patch("/requirements/:id", documentController.upsertRequirement);
adminDocumentRouter.delete("/requirements/:id", documentController.deleteRequirement);

export default customerDocumentRouter;
