import { z } from "zod";
import {
  isValidMobileNumber,
  isValidPersonName,
  normalizeMobileNumber,
} from "../utils/validation";

export const sellRequestSchema = z.object({
  ownerName: z
    .string()
    .trim()
    .min(1, "Owner name is required.")
    .max(100, "Owner name must not exceed 100 characters.")
    .refine(isValidPersonName, "Please enter a valid owner name."),
  email: z
    .string()
    .trim()
    .min(1, "Email address is required.")
    .max(160, "Email address must not exceed 160 characters.")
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
  propertyTitle: z
    .string()
    .trim()
    .min(4, "Property title must be at least 4 characters.")
    .max(180, "Property title must not exceed 180 characters."),
  category: z.string().min(1, "Please select a property category."),
  listingPurpose: z.enum(["sale", "rent"]).default("sale"),
  city: z.string().trim().min(2, "City is required.").max(100),
  locality: z.string().trim().min(2, "Locality is required.").max(140),
  fullAddress: z
    .string()
    .trim()
    .min(5, "Complete property address is required.")
    .max(350),
  propertyArea: z.coerce
    .number({ invalid_type_error: "Enter a valid property area" })
    .finite()
    .positive("Property area must be greater than zero."),
  areaUnit: z
    .enum(["sq.ft", "sq.yd", "sq.m", "acres", "hectares"])
    .default("sq.ft"),
  expectedPrice: z.coerce
    .number({ invalid_type_error: "Enter a valid expected price" })
    .finite()
    .positive("Expected price must be greater than zero."),
  description: z
    .string()
    .trim()
    .min(15, "Please describe the property (at least 15 characters).")
    .max(3000),
  ownershipDetails: z
    .string()
    .trim()
    .min(5, "Ownership details are required.")
    .max(1000),
  message: z.string().trim().max(1000).optional().default(""),
  consentAccepted: z.literal(true, {
    errorMap: () => ({
      message: "Please accept the submission consent.",
    }),
  }),
});
