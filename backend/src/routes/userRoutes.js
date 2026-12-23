import { Router } from "express";
import * as userController from "../controllers/userController.js";
import { authenticate, authenticateAdmin } from "../middleware/authMiddleware.js";
import { requireAdmin } from "../middleware/roleMiddleware.js";
import { validate } from "../middleware/validateMiddleware.js";
import { updateProfileSchema } from "../validators/authValidator.js";

export const userRouter = Router();
userRouter.patch(
  "/profile",
  authenticate,
  validate(updateProfileSchema),
  userController.updateMyProfile
);

export const adminCustomerRouter = Router();
adminCustomerRouter.use(authenticateAdmin, requireAdmin);
adminCustomerRouter.get("/", userController.listCustomers);
adminCustomerRouter.get("/:id", userController.getCustomerDetails);
adminCustomerRouter.patch("/:id/status", userController.updateCustomerStatus);

export default userRouter;
