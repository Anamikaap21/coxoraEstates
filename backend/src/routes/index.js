import { Router } from "express";
import { PUBLICATION_STATUSES } from "../constants/propertyStatus.js";
import { env } from "../config/env.js";
import Property from "../models/Property.js";
import adminRoutes from "./adminRoutes.js";
import authRoutes from "./authRoutes.js";
import { adminBookingRouter, customerBookingRouter } from "./bookingRoutes.js";
import { adminCategoryRouter, publicCategoryRouter } from "./categoryRoutes.js";
import { adminContentRouter, publicContentRouter } from "./contentRoutes.js";
import {
  adminDashboardRouter,
  customerDashboardRouter,
  publicDashboardRouter,
} from "./dashboardRoutes.js";
import { adminDocumentRouter, customerDocumentRouter } from "./documentRoutes.js";
import { adminEnquiryRouter, publicEnquiryRouter } from "./enquiryRoutes.js";
import healthRoutes from "./healthRoutes.js";
import notificationRoutes from "./notificationRoutes.js";
import { adminPropertyRouter, publicPropertyRouter } from "./propertyRoutes.js";
import rentalRoutes from "./rentalRoutes.js";
import reportRoutes from "./reportRoutes.js";
import {
  adminSellRequestRouter,
  customerSellRequestRouter,
} from "./sellRequestRoutes.js";
import { adminSettingsRouter, publicSettingsRouter } from "./settingsRoutes.js";
import {
  adminSiteVisitRouter,
  publicSiteVisitRouter,
} from "./siteVisitRoutes.js";
import userRoutes, { adminCustomerRouter } from "./userRoutes.js";
import wishlistRoutes from "./wishlistRoutes.js";

const router = Router();

router.use("/health", healthRoutes);
router.use("/auth", authRoutes);
router.use("/users", userRoutes);
router.use("/properties", publicPropertyRouter);
router.use("/categories", publicCategoryRouter);
router.use("/bookings", customerBookingRouter);
router.use("/documents", customerDocumentRouter);
router.use("/sell-requests", customerSellRequestRouter);
router.use("/enquiries", publicEnquiryRouter);
router.use("/site-visits", publicSiteVisitRouter);
router.use("/wishlist", wishlistRoutes);
router.use("/notifications", notificationRoutes);
router.use("/content", publicContentRouter);
router.use("/settings", publicSettingsRouter);
router.use("/customer/dashboard", customerDashboardRouter);
router.use("/dashboard", publicDashboardRouter);

// Admin APIs
router.use("/admin/dashboard", adminDashboardRouter);
router.use("/admin/properties", adminPropertyRouter);
router.use("/admin/categories", adminCategoryRouter);
router.use("/admin/bookings", adminBookingRouter);
router.use("/admin/documents", adminDocumentRouter);
router.use("/admin/sell-requests", adminSellRequestRouter);
router.use("/admin/rentals", rentalRoutes);
router.use("/admin/enquiries", adminEnquiryRouter);
router.use("/admin/site-visits", adminSiteVisitRouter);
router.use("/admin/customers", adminCustomerRouter);
router.use("/admin/content", adminContentRouter);
router.use("/admin/settings", adminSettingsRouter);
router.use("/admin/reports", reportRoutes);
router.use("/admin", adminRoutes);

// Dynamic sitemap XML for published properties
router.get("/sitemap.xml", async (_req, res, next) => {
  try {
    const baseUrl = env.frontendUrl.replace(/\/$/, "");
    const properties = await Property.find({
      publicationStatus: PUBLICATION_STATUSES.PUBLISHED,
      isDeleted: false,
    }).select("slug updatedAt");

    const staticUrls = ["", "/buy", "/sell", "/rent", "/properties", "/about", "/contact"];
    const urls = [
      ...staticUrls.map(
        (u) => `<url><loc>${baseUrl}${u}</loc><changefreq>weekly</changefreq></url>`
      ),
      ...properties.map(
        (p) =>
          `<url><loc>${baseUrl}/properties/${p.slug}</loc><lastmod>${p.updatedAt.toISOString()}</lastmod><changefreq>daily</changefreq></url>`
      ),
    ];

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join("\n")}
</urlset>`;

    res.setHeader("Content-Type", "application/xml");
    res.send(xml);
  } catch (err) {
    next(err);
  }
});

export default router;
