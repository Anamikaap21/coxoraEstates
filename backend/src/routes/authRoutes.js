import { Router } from "express";
import * as authController from "../controllers/authController.js";
import { authenticate, authenticateAdmin } from "../middleware/authMiddleware.js";
import { requireAdmin } from "../middleware/roleMiddleware.js";
import { authLimiter, passwordResetLimiter } from "../middleware/rateLimitMiddleware.js";
import { validate } from "../middleware/validateMiddleware.js";
import {
  changePasswordSchema,
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resendVerificationSchema,
  resetPasswordSchema,
  verifyEmailSchema,
} from "../validators/authValidator.js";

const router = Router();

router.post("/register", authLimiter, validate(registerSchema), authController.register);
router.post("/login", authLimiter, validate(loginSchema), authController.login);
router.post(
  "/admin/login",
  authLimiter,
  validate(loginSchema),
  authController.adminLogin
);
router.post("/admin/logout", authController.adminLogout);
router.post("/admin/refresh", authController.adminRefresh);
router.get("/admin/me", authenticateAdmin, requireAdmin, authController.getAdminMe);
router.patch(
  "/admin/change-password",
  authenticateAdmin,
  requireAdmin,
  validate(changePasswordSchema),
  authController.changeAdminPassword
);
router.post("/logout", authController.logout);
router.post("/refresh", authController.refresh);
router.post(
  "/forgot-password",
  passwordResetLimiter,
  validate(forgotPasswordSchema),
  authController.forgotPassword
);
router.post(
  "/reset-password",
  passwordResetLimiter,
  validate(resetPasswordSchema),
  authController.resetPassword
);
router.post("/verify-email", validate(verifyEmailSchema), authController.verifyEmail);
router.post(
  "/resend-verification",
  passwordResetLimiter,
  validate(resendVerificationSchema),
  authController.resendVerification
);
router.get("/me", authenticate, authController.getMe);
router.patch(
  "/change-password",
  authenticate,
  validate(changePasswordSchema),
  authController.changePassword
);

export default router;
