import { z } from "zod";
import {
  emailSchema,
  isValidMobileNumber,
  isValidPersonName,
  safeHttpUrlSchema,
} from "./common.js";

const optionalPhoneField = z
  .string()
  .trim()
  .max(30)
  .optional()
  .refine(
    (v) => !v || isValidMobileNumber(v),
    "Please enter a valid 10-digit Indian mobile number."
  );

export const updateSettingsSchema = z.object({
  companyName: z.string().trim().min(2, "Company name is required.").max(120).optional(),
  companyTagline: z.string().trim().max(200).optional(),
  companyDescription: z.string().trim().max(1000).optional(),
  contactPhone: optionalPhoneField,
  whatsappNumber: optionalPhoneField,
  supportEmail: z
    .union([emailSchema, z.literal("")])
    .optional(),
  officeAddress: z.string().trim().max(400).optional(),
  businessHours: z.string().trim().max(150).optional(),
  socialLinks: z
    .object({
      instagram: safeHttpUrlSchema,
      linkedin: safeHttpUrlSchema,
      facebook: safeHttpUrlSchema,
      youtube: safeHttpUrlSchema,
    })
    .optional(),
  mapLocation: z
    .object({
      latitude: z.number().finite().min(-90).max(90).nullable().optional(),
      longitude: z.number().finite().min(-180).max(180).nullable().optional(),
      googleMapsLink: safeHttpUrlSchema,
      embedUrl: safeHttpUrlSchema,
    })
    .optional(),
  bookingInstructions: z.string().trim().max(1000).optional(),
  propertySettings: z
    .object({
      defaultCurrency: z.string().trim().max(10).optional(),
      defaultAreaUnit: z.string().trim().max(20).optional(),
      reservationExpiryHours: z.coerce.number().int().min(1).max(720).optional(),
      documentRetentionDays: z.coerce.number().int().min(30).max(3650).optional(),
    })
    .optional(),
  websiteContent: z
    .object({
      heroHeading: z.string().trim().max(200).optional(),
      heroSubheading: z.string().trim().max(400).optional(),
      aboutHeadline: z.string().trim().max(200).optional(),
      aboutStory: z.string().trim().max(3000).optional(),
      aboutMission: z.string().trim().max(1500).optional(),
      privacyPolicyText: z.string().trim().max(10000).optional(),
      termsText: z.string().trim().max(10000).optional(),
    })
    .optional(),
});

export const bannerSchema = z.object({
  title: z.string().trim().min(2, "Banner title is required.").max(160),
  subtitle: z.string().trim().max(400).optional().default(""),
  ctaLabel: z.string().trim().max(60).optional().default("Explore Properties"),
  ctaLink: z
    .string()
    .trim()
    .max(200)
    .optional()
    .default("/properties")
    .refine(
      (v) =>
        !v ||
        (v.startsWith("/") && !v.startsWith("//")) ||
        /^https?:\/\//i.test(v),
      "CTA link must be a relative path or valid HTTP/HTTPS URL."
    ),
  displayOrder: z.coerce.number().int().min(0).optional().default(0),
  isActive: z
    .union([z.boolean(), z.literal("true"), z.literal("false")])
    .transform((v) => v === true || v === "true")
    .optional()
    .default(true),
});

export const testimonialSchema = z.object({
  clientName: z
    .string()
    .trim()
    .min(2, "Client name is required.")
    .max(100)
    .refine(isValidPersonName, "Please enter a valid client name."),
  clientTitle: z.string().trim().max(120).optional().default(""),
  location: z.string().trim().max(120).optional().default(""),
  transactionType: z.enum(["buy", "sell", "rent", "general"]).optional().default("buy"),
  quote: z.string().trim().min(10, "Quote must be at least 10 characters.").max(1000),
  rating: z.coerce.number().int().min(1).max(5).optional().default(5),
  isPublished: z.boolean().optional().default(false),
  displayOrder: z.coerce.number().int().min(0).optional().default(0),
});
