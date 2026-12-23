import { z } from "zod";
import {
  isValidIndianPin,
  isValidMobileNumber,
  isValidPersonName,
  normalizeMobileNumber,
} from "../utils/validation";

const personNameSchema = z
  .string()
  .trim()
  .min(1, "Full name is required")
  .max(100, "Full name must not exceed 100 characters")
  .refine(
    isValidPersonName,
    "Please enter a valid full name (letters, spaces, hyphens, and apostrophes only)"
  );

const emailSchema = z
  .string()
  .trim()
  .min(1, "Email address is required")
  .max(160, "Email address must not exceed 160 characters")
  .email("Please enter a valid email address.")
  .refine((v) => !/\s/.test(v), "Email address must not contain spaces");

const mobileSchema = z
  .string()
  .trim()
  .min(1, "Mobile number is required")
  .refine(
    isValidMobileNumber,
    "Please enter a valid 10-digit Indian mobile number."
  )
  .transform(normalizeMobileNumber);

const optionalMobileSchema = z
  .string()
  .trim()
  .optional()
  .default("")
  .refine(
    (v) => !v || isValidMobileNumber(v),
    "Please enter a valid 10-digit Indian mobile number."
  )
  .transform((v) => (v ? normalizeMobileNumber(v) : ""));

// Do not trim passwords; allow passphrases with spaces and special characters up to bcrypt safe bounds
const strongPassword = z
  .string()
  .min(6, "Password must contain at least 6 characters.")
  .max(128, "Password must not exceed 128 characters.")
  .regex(/[A-Z]/, "Include at least one uppercase letter")
  .regex(/[a-z]/, "Include at least one lowercase letter")
  .regex(/[0-9]/, "Include at least one number")
  .regex(/[^A-Za-z0-9]/, "Include at least one special character or symbol");

export const signupSchema = z
  .object({
    fullName: personNameSchema,
    email: emailSchema,
    mobile: mobileSchema,
    password: strongPassword,
    confirmPassword: z.string().min(1, "Please confirm your password"),
    consentAccepted: z.literal(true, {
      errorMap: () => ({
        message: "Please accept the Terms & Conditions and Privacy Policy",
      }),
    }),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Password is required"),
});

export const forgotPasswordSchema = z.object({
  email: emailSchema,
});

export const resetPasswordSchema = z
  .object({
    password: strongPassword,
    confirmPassword: z.string().min(1, "Please confirm your new password"),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required"),
    newPassword: strongPassword,
    confirmPassword: z.string().min(1, "Please confirm your new password"),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export const profileUpdateSchema = z.object({
  fullName: personNameSchema,
  mobile: mobileSchema,
  alternateMobile: optionalMobileSchema,
  occupation: z.string().trim().max(120, "Occupation must not exceed 120 characters").optional().default(""),
  address: z.string().trim().max(300, "Address must not exceed 300 characters").optional().default(""),
  city: z.string().trim().max(100, "City must not exceed 100 characters").optional().default(""),
  state: z.string().trim().max(100, "State must not exceed 100 characters").optional().default(""),
  pinCode: z
    .string()
    .trim()
    .optional()
    .default("")
    .refine((v) => !v || isValidIndianPin(v), "Please enter a valid 6-digit PIN code."),
});
