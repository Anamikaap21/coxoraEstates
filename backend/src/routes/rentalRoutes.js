import { Router } from "express";
import * as rentalController from "../controllers/rentalController.js";
import { authenticateAdmin } from "../middleware/authMiddleware.js";
import { requireAdmin } from "../middleware/roleMiddleware.js";
import { validate, validateObjectId } from "../middleware/validateMiddleware.js";
import { releaseRentalSchema } from "../validators/rentalValidator.js";

const router = Router();
router.use(authenticateAdmin, requireAdmin);

router.get("/", rentalController.getAdminRentals);
router.patch(
  "/:id/release",
  validateObjectId("id"),
  validate(releaseRentalSchema),
  rentalController.releaseRental
);

export default router;
