import { Router } from "express";
import * as dashboardController from "../controllers/dashboardController.js";
import { authenticate, authenticateAdmin } from "../middleware/authMiddleware.js";
import { requireAdmin } from "../middleware/roleMiddleware.js";

export const adminDashboardRouter = Router();
adminDashboardRouter.use(authenticateAdmin, requireAdmin);
adminDashboardRouter.get("/", dashboardController.getAdminDashboard);

export const customerDashboardRouter = Router();
customerDashboardRouter.use(authenticate);
customerDashboardRouter.get("/", dashboardController.getCustomerDashboard);

export const publicDashboardRouter = Router();
publicDashboardRouter.get("/public-stats", dashboardController.getPublicStats);

export default adminDashboardRouter;
