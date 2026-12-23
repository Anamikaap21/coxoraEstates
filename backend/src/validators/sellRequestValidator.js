import { z } from "zod";
import { SELL_REQUEST_STATUSES } from "../constants/enquiryStatus.js";
import { stripHtmlTags } from "../utils/sanitize.js";
import {
  emailSchema,
  isValidCalendarDate,
  mobileSchema,
  objectIdSchema,
  personNameSchema,
} from "./common.js";

export const createSellRequestSchema = z.object({
  ownerName: personNameSchema,
  email: emailSchema,
  mobile: mobileSchema,
  propertyTitle: z
    .string()
    .trim()
    .min(4, "Property title must be at least 4 characters.")
    .max(180)
    .transform(stripHtmlTags),
  category: objectIdSchema,
  listingPurpose: z.enum(["sale", "rent"]).optional().default("sale"),
  fullAddress: z
    .string()
    .trim()
    .min(5, "Complete property address is required.")
    .max(350),
  city: z.string().trim().min(2, "City is required.").max(100),
  state: z.string().trim().max(100).optional().default(""),
  locality: z.string().trim().min(2, "Locality is required.").max(140),
  propertyArea: z.coerce
    .number({ invalid_type_error: "Property area must be numeric." })
    .finite("Property area must be finite.")
    .positive("Property area must be greater than zero."),
  areaUnit: z
    .enum(["sq.ft", "sq.yd", "sq.m", "acres", "hectares"])
    .default("sq.ft"),
  expectedPrice: z.coerce
    .number({ invalid_type_error: "Expected price must be numeric." })
    .finite("Expected price must be finite.")
    .positive("Expected price must be greater than zero."),
  description: z
    .string()
    .trim()
    .min(15, "Please describe the property (at least 15 characters).")
    .max(3000)
    .transform(stripHtmlTags),
  ownershipDetails: z
    .string()
    .trim()
    .min(5, "Ownership details are required.")
    .max(1000)
    .transform(stripHtmlTags),
  message: z
    .string()
    .trim()
    .max(1000)
    .transform(stripHtmlTags)
    .optional()
    .default(""),
  consentAccepted: z
    .union([z.literal(true), z.literal("true")])
    .transform(() => true),
});

export const updateSellRequestStatusSchema = z.object({
  status: z.enum(Object.values(SELL_REQUEST_STATUSES)),
  inspectionDate: z
    .string()
    .nullable()
    .optional()
    .refine((v) => !v || isValidCalendarDate(v), "Invalid inspection date."),
  adminRemarks: z.string().trim().max(1000).optional().default(""),
});
