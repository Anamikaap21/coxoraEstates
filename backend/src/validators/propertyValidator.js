import { z } from "zod";
import {
  AVAILABILITY_STATUSES,
  CONSTRUCTION_STATUSES,
  FURNISHING_STATUSES,
  LISTING_PURPOSES,
  PUBLICATION_STATUSES,
} from "../constants/propertyStatus.js";
import { stripHtmlTags } from "../utils/sanitize.js";
import {
  isValidCalendarDate,
  objectIdSchema,
  optionalPinCodeSchema,
  safeHttpUrlSchema,
} from "./common.js";

const numberOrNull = z.preprocess(
  (val) => (val === "" || val === undefined || val === null ? null : Number(val)),
  z
    .number({ invalid_type_error: "Enter a valid number." })
    .finite("Value must be finite.")
    .nullable()
    .optional()
);

const nonNegativeIntOrNull = z.preprocess(
  (val) => (val === "" || val === undefined || val === null ? null : Number(val)),
  z
    .number({ invalid_type_error: "Enter a valid whole number." })
    .int("Value must be a whole number.")
    .min(0, "Value cannot be negative.")
    .finite("Value must be finite.")
    .nullable()
    .optional()
);

const positiveOrZeroNumber = z.preprocess(
  (val) => (val === "" || val === undefined || val === null ? 0 : Number(val)),
  z
    .number({ invalid_type_error: "Enter a valid numeric amount." })
    .finite("Amount must be finite.")
    .min(0, "Amount cannot be negative.")
);

const optionalQueryNumber = z.preprocess(
  (val) => (val === "" || val === undefined || val === null ? undefined : Number(val)),
  z.number().finite().min(0).optional()
);

const propertyBaseSchema = z.object({
  title: z
    .string()
    .trim()
    .min(4, "Property title must be at least 4 characters.")
    .max(180, "Property title must not exceed 180 characters.")
    .transform(stripHtmlTags),
  slug: z.string().trim().max(200).optional(),
  category: objectIdSchema,
  listingPurpose: z.enum(Object.values(LISTING_PURPOSES)),
  shortDescription: z
    .string()
    .trim()
    .min(10, "Short summary must be at least 10 characters.")
    .max(400)
    .transform(stripHtmlTags),
  description: z
    .string()
    .trim()
    .min(20, "Complete description must be at least 20 characters.")
    .max(10000)
    .transform(stripHtmlTags),
  builderName: z.string().trim().max(120).optional(),
  projectName: z.string().trim().max(140).optional(),
  price: positiveOrZeroNumber.optional().default(0),
  monthlyRent: positiveOrZeroNumber.optional().default(0),
  securityDeposit: positiveOrZeroNumber.optional().default(0),
  maintenanceCharges: positiveOrZeroNumber.optional().default(0),
  isNegotiable: z.boolean().optional().default(false),
  city: z.string().trim().min(2, "City is required.").max(100),
  state: z.string().trim().min(2, "State is required.").max(100),
  locality: z.string().trim().min(2, "Locality is required.").max(140),
  sector: z.string().trim().max(100).optional().default(""),
  fullAddress: z.string().trim().min(5, "Complete address is required.").max(350),
  pinCode: optionalPinCodeSchema,
  latitude: numberOrNull,
  longitude: numberOrNull,
  carpetArea: positiveOrZeroNumber.optional().default(0),
  builtUpArea: positiveOrZeroNumber.optional().default(0),
  areaUnit: z
    .enum(["sq.ft", "sq.yd", "sq.m", "acres", "hectares"])
    .optional()
    .default("sq.ft"),
  bedrooms: nonNegativeIntOrNull,
  bathrooms: nonNegativeIntOrNull,
  balconies: nonNegativeIntOrNull,
  floorNumber: numberOrNull.refine(
    (v) => v === null || v === undefined || (Number.isInteger(v) && v >= -3 && v <= 150),
    "Floor number must be a whole number between -3 and 150."
  ),
  totalFloors: nonNegativeIntOrNull,
  furnishingStatus: z.enum(FURNISHING_STATUSES).optional().default("unfurnished"),
  propertyFacing: z.string().trim().max(60).optional().default(""),
  parkingAvailability: z.string().trim().max(80).optional().default(""),
  propertyAge: z.string().trim().max(60).optional().default(""),
  constructionStatus: z.enum(CONSTRUCTION_STATUSES).optional().default("ready_to_move"),
  possessionDate: z
    .string()
    .nullable()
    .optional()
    .refine((v) => !v || isValidCalendarDate(v), "Invalid possession date."),
  availableFrom: z
    .string()
    .nullable()
    .optional()
    .refine((v) => !v || isValidCalendarDate(v), "Invalid available-from date."),
  leaseDuration: z.string().trim().max(100).optional().default(""),
  rentalRules: z.string().trim().max(1000).optional().default(""),
  commercialSpecs: z
    .object({
      washrooms: nonNegativeIntOrNull,
      pantry: z.boolean().optional(),
      conferenceRoom: z.boolean().optional(),
      powerBackupKva: z.string().trim().max(40).optional(),
    })
    .optional(),
  amenities: z.array(z.string().trim().max(80)).max(40).optional().default([]),
  reraNumber: z.string().trim().max(80).optional().default(""),
  videoUrl: safeHttpUrlSchema,
  isFeatured: z.boolean().optional().default(false),
  isPremiumProject: z.boolean().optional().default(false),
  publicationStatus: z
    .enum(Object.values(PUBLICATION_STATUSES))
    .optional()
    .default("draft"),
  availabilityStatus: z
    .enum(Object.values(AVAILABILITY_STATUSES))
    .optional()
    .default("available"),
});

export const propertyBodySchema = propertyBaseSchema.superRefine((data, ctx) => {
  if (data.listingPurpose === "sale" && data.price <= 0) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["price"],
      message: "Property price must be greater than zero for sale listings.",
    });
  }
  if (data.listingPurpose === "rent" && data.monthlyRent <= 0) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["monthlyRent"],
      message: "Monthly rent must be greater than zero for rental listings.",
    });
  }
  if (data.carpetArea <= 0 && data.builtUpArea <= 0) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["carpetArea"],
      message: "Property carpet area or built-up area must be greater than zero.",
    });
  }
  if (
    data.floorNumber !== null &&
    data.floorNumber !== undefined &&
    data.totalFloors !== null &&
    data.totalFloors !== undefined &&
    data.floorNumber > data.totalFloors
  ) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["floorNumber"],
      message: "Floor number cannot exceed total floors.",
    });
  }
});

export const updatePropertySchema = propertyBaseSchema
  .partial()
  .superRefine((data, ctx) => {
    if (
      data.listingPurpose === "sale" &&
      data.price !== undefined &&
      data.price <= 0
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["price"],
        message: "Property price must be greater than zero for sale listings.",
      });
    }
    if (
      data.listingPurpose === "rent" &&
      data.monthlyRent !== undefined &&
      data.monthlyRent <= 0
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["monthlyRent"],
        message: "Monthly rent must be greater than zero for rental listings.",
      });
    }
    if (
      data.floorNumber !== null &&
      data.floorNumber !== undefined &&
      data.totalFloors !== null &&
      data.totalFloors !== undefined &&
      data.floorNumber > data.totalFloors
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["floorNumber"],
        message: "Floor number cannot exceed total floors.",
      });
    }
  });

export const updatePropertyStatusSchema = z.object({
  availabilityStatus: z.enum(Object.values(AVAILABILITY_STATUSES)),
});

export const updatePropertyPublishSchema = z.object({
  publicationStatus: z.enum(Object.values(PUBLICATION_STATUSES)),
});

export const publicPropertyQuerySchema = z
  .object({
    search: z.string().trim().max(120).optional(),
    location: z.string().trim().max(120).optional(),
    purpose: z.enum(["sale", "rent", ""]).optional(),
    category: z.string().trim().max(120).optional(),
    minBudget: optionalQueryNumber,
    maxBudget: optionalQueryNumber,
    minArea: optionalQueryNumber,
    maxArea: optionalQueryNumber,
    bedrooms: optionalQueryNumber,
    furnishingStatus: z.enum([...FURNISHING_STATUSES, ""]).optional(),
    availabilityStatus: z.enum([...Object.values(AVAILABILITY_STATUSES), ""]).optional(),
    amenities: z.string().trim().max(500).optional(),
    isFeatured: z.string().trim().optional(),
    isPremiumProject: z.string().trim().optional(),
    sort: z.enum(["newest", "price_asc", "price_desc", "oldest"]).optional(),
    page: z.coerce.number().int().min(1).max(1000).optional(),
    limit: z.coerce.number().int().min(1).max(100).optional(),
  })
  .superRefine((q, ctx) => {
    if (
      q.minBudget !== undefined &&
      q.maxBudget !== undefined &&
      q.minBudget > q.maxBudget
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["minBudget"],
        message: "Minimum budget cannot exceed maximum budget.",
      });
    }
    if (
      q.minArea !== undefined &&
      q.maxArea !== undefined &&
      q.minArea > q.maxArea
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["minArea"],
        message: "Minimum area cannot exceed maximum area.",
      });
    }
  });
