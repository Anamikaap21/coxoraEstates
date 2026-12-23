import { Router } from "express";
import * as settingsController from "../controllers/settingsController.js";
import { authenticateAdmin } from "../middleware/authMiddleware.js";
import { requireAdmin } from "../middleware/roleMiddleware.js";
import { uploadSingleImage } from "../middleware/uploadMiddleware.js";
import { validate } from "../middleware/validateMiddleware.js";
import { updateSettingsSchema } from "../validators/settingsValidator.js";

export const publicSettingsRouter = Router();
publicSettingsRouter.get("/public", settingsController.getPublicSettings);

export const adminSettingsRouter = Router();
adminSettingsRouter.use(authenticateAdmin, requireAdmin);
adminSettingsRouter.get("/", settingsController.getAdminSettings);
adminSettingsRouter.patch(
  "/",
  validate(updateSettingsSchema),
  settingsController.updateAdminSettings
);
adminSettingsRouter.post(
  "/logo",
  uploadSingleImage.single("logo"),
  settingsController.uploadLogo
);

export default publicSettingsRouter;
