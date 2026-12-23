import { Router } from "express";
import * as adminController from "../controllers/adminController.js";
import * as userController from "../controllers/userController.js";
import { authenticateAdmin } from "../middleware/authMiddleware.js";
import { requireAdmin } from "../middleware/roleMiddleware.js";
import { validate } from "../middleware/validateMiddleware.js";
import { createAdminSchema, updateProfileSchema } from "../validators/authValidator.js";

const router = Router();
router.use(authenticateAdmin, requireAdmin);

router.patch("/profile", validate(updateProfileSchema), userController.updateMyProfile);
router.get("/admins", adminController.listAdmins);
router.post("/admins", validate(createAdminSchema), adminController.createAdmin);
router.patch("/admins/:id/status", adminController.toggleAdminStatus);
router.get("/audit-logs", adminController.getAuditLogs);

export default router;
