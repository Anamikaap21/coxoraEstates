import { Router } from "express";
import * as reportController from "../controllers/reportController.js";
import { authenticateAdmin } from "../middleware/authMiddleware.js";
import { requireAdmin } from "../middleware/roleMiddleware.js";
import { validate } from "../middleware/validateMiddleware.js";
import { reportQuerySchema } from "../validators/reportValidator.js";

const router = Router();
router.use(authenticateAdmin, requireAdmin);

router.get("/", validate(reportQuerySchema, "query"), reportController.getReport);

export default router;
