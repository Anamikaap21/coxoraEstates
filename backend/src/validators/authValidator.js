import { z } from "zod";
import {
  emailSchema,
  mobileSchema,
  optionalMobileSchema,
  optionalPinCodeSchema,
  personNameSchema,
} from "./common.js";

// Keep password untrimmed so passphrases with spaces work faithfully up to bcrypt limit
const passwordSchema = z
  .string()
  .min(6, "Password must contain at least 6 characters.")
  .max(128, "Password must not exceed 128 characters.")
  .regex(/[A-Z]/, "Password must include at least one uppercase letter.")
  .regex(/[a-z]/, "Password must include at least one lowercase letter.")
  .regex(/[0-9]/, "Password must include at least one number.")
  .regex(/[^A-Za-z0-9]/, "Password must include at least one special character.");

export const registerSchema = z
  .object({
    fullName: personNameSchema,
    email: emailSchema,
    mobile: mobileSchema,
    password: passwordSchema,
    confirmPassword: z.string().min(1, "Please confirm your password."),
    consentAccepted: z.literal(true, {
      errorMap: () => ({
        message: "You must accept the Terms & Conditions and Privacy Policy.",
      }),
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

// Existing login never enforces new-password complexity rules
export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Password is required."),
});

export const forgotPasswordSchema = z.object({
  email: emailSchema,
});

export const resetPasswordSchema = z
  .object({
    token: z.string().trim().min(10, "Invalid reset token."),
    password: passwordSchema,
    confirmPassword: z.string().min(1, "Please confirm your new password."),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export const verifyEmailSchema = z.object({
  token: z.string().trim().min(10, "Verification token is required."),
});

export const resendVerificationSchema = z.object({
  email: emailSchema,
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required."),
    newPassword: passwordSchema,
    confirmPassword: z.string().min(1, "Please confirm your new password."),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export const updateProfileSchema = z.object({
  fullName: personNameSchema.optional(),
  mobile: mobileSchema.optional(),
  alternateMobile: optionalMobileSchema,
  address: z.string().trim().max(300, "Address must not exceed 300 characters.").optional(),
  city: z.string().trim().max(100, "City must not exceed 100 characters.").optional(),
  state: z.string().trim().max(100, "State must not exceed 100 characters.").optional(),
  pinCode: optionalPinCodeSchema,
  occupation: z.string().trim().max(120, "Occupation must not exceed 120 characters.").optional(),
});

export const createAdminSchema = z.object({
  fullName: personNameSchema,
  email: emailSchema,
  mobile: mobileSchema,
  password: passwordSchema,
  role: z.enum(["admin", "super_admin"]).default("admin"),
});
