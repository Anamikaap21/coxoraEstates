import { Router } from "express";
import * as contentController from "../controllers/contentController.js";
import { authenticateAdmin } from "../middleware/authMiddleware.js";
import { requireAdmin } from "../middleware/roleMiddleware.js";
import { validate } from "../middleware/validateMiddleware.js";
import { testimonialSchema } from "../validators/settingsValidator.js";

export const publicContentRouter = Router();
publicContentRouter.get("/banners", contentController.getPublicBanners);
publicContentRouter.get("/testimonials", contentController.getPublicTestimonials);

export const adminContentRouter = Router();
adminContentRouter.use(authenticateAdmin, requireAdmin);

const disableObsoleteBannerRoute = (_req, res) =>
  res.status(410).json({
    success: false,
    message:
      "Website Content Management has been removed from the admin panel.",
  });

adminContentRouter.use("/banners", disableObsoleteBannerRoute);

adminContentRouter.get("/testimonials", contentController.getAdminTestimonials);
adminContentRouter.post(
  "/testimonials",
  validate(testimonialSchema),
  contentController.createTestimonial
);
adminContentRouter.patch(
  "/testimonials/:id",
  validate(testimonialSchema.partial()),
  contentController.updateTestimonial
);
adminContentRouter.delete("/testimonials/:id", contentController.deleteTestimonial);

export default publicContentRouter;
