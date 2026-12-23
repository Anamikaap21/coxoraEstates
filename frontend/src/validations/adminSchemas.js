import { z } from "zod";
import {
  isValidMobileNumber,
  isValidPersonName,
  isValidSafeHttpUrl,
  normalizeMobileNumber,
} from "../utils/validation";

export const categorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Category name must be at least 2 characters.")
    .max(80, "Category name must not exceed 80 characters."),
  description: z.string().trim().max(400).optional().default(""),
  propertyTypeGroup: z
    .enum(["residential", "plot", "commercial"])
    .default("residential"),
  displayOrder: z.coerce
    .number()
    .int("Display order must be a whole number.")
    .min(0, "Display order cannot be negative.")
    .default(0),
  isActive: z.boolean().default(true),
});

export const offlinePaymentSchema = z.object({
  amount: z.coerce
    .number({ invalid_type_error: "Enter a valid numeric amount" })
    .finite()
    .positive("Payment amount must be greater than zero."),
  paymentDate: z.string().min(1, "Payment date is required."),
  paymentMethod: z.enum([
    "bank_transfer",
    "neft_rtgs",
    "cheque",
    "demand_draft",
    "upi",
    "cash",
    "other",
  ]),
  paymentReference: z
    .string()
    .trim()
    .min(2, "Payment reference is required.")
    .max(120),
  paymentStatus: z
    .enum(["pending", "verified", "cleared", "refunded", "cancelled"])
    .default("verified"),
  remarks: z.string().trim().max(500).optional().default(""),
});

export const verifyDocumentDecisionSchema = z
  .object({
    status: z.enum([
      "under_review",
      "verified",
      "resubmission_required",
      "rejected",
    ]),
    rejectionReason: z.string().trim().max(500).optional().default(""),
    adminRemarks: z.string().trim().max(1000).optional().default(""),
  })
  .superRefine((data, ctx) => {
    if (
      ["rejected", "resubmission_required"].includes(data.status) &&
      (!data.rejectionReason || data.rejectionReason.trim().length < 5)
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["rejectionReason"],
        message:
          "Please provide a clear rejection or resubmission reason (min 5 characters).",
      });
    }
  });

export const createAdminAccountSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(1, "Administrator name is required.")
    .max(100)
    .refine(isValidPersonName, "Please enter a valid full name."),
  email: z
    .string()
    .trim()
    .min(1, "Email address is required.")
    .max(160)
    .email("Please enter a valid email address.")
    .refine((v) => !/\s/.test(v), "Email address must not contain spaces."),
  mobile: z
    .string()
    .trim()
    .min(1, "Mobile number is required.")
    .refine(
      isValidMobileNumber,
      "Please enter a valid 10-digit Indian mobile number."
    )
    .transform(normalizeMobileNumber),
  password: z
    .string()
    .min(6, "Password must contain at least 6 characters.")
    .max(128, "Password must not exceed 128 characters.")
    .regex(/[A-Z]/, "Include at least one uppercase letter")
    .regex(/[a-z]/, "Include at least one lowercase letter")
    .regex(/[0-9]/, "Include at least one number")
    .regex(/[^A-Za-z0-9]/, "Include at least one special character"),
  role: z.enum(["admin", "super_admin"]).default("admin"),
});

export const testimonialFormSchema = z.object({
  clientName: z
    .string()
    .trim()
    .min(2, "Client name is required.")
    .max(100)
    .refine(isValidPersonName, "Please enter a valid client name."),
  clientTitle: z.string().trim().max(120).optional().default(""),
  location: z.string().trim().max(120).optional().default(""),
  transactionType: z.enum(["buy", "sell", "rent", "general"]).default("buy"),
  quote: z
    .string()
    .trim()
    .min(10, "Quote must be at least 10 characters.")
    .max(1000),
  rating: z.coerce.number().int().min(1).max(5).default(5),
  isPublished: z.boolean().default(true),
});

export const generalSettingsSchema = z.object({
  companyName: z.string().trim().min(2, "Company name is required.").max(120),
  companyTagline: z.string().trim().max(200).optional().default(""),
  companyDescription: z.string().trim().max(1000).optional().default(""),
  contactPhone: z
    .string()
    .trim()
    .optional()
    .default("")
    .refine(
      (v) => !v || isValidMobileNumber(v),
      "Please enter a valid 10-digit Indian mobile number."
    ),
  whatsappNumber: z
    .string()
    .trim()
    .optional()
    .default("")
    .refine(
      (v) => !v || isValidMobileNumber(v),
      "Please enter a valid WhatsApp mobile number."
    ),
  supportEmail: z
    .string()
    .trim()
    .optional()
    .default("")
    .refine(
      (v) => !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v),
      "Please enter a valid email address."
    ),
  officeAddress: z.string().trim().max(400).optional().default(""),
  businessHours: z.string().trim().max(150).optional().default(""),
  googleMapsLink: z
    .string()
    .trim()
    .optional()
    .default("")
    .refine(
      isValidSafeHttpUrl,
      "Please enter a valid HTTP or HTTPS Google Maps URL."
    ),
  bookingInstructions: z.string().trim().max(1000).optional().default(""),
});
