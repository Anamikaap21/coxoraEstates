import { z } from "zod";
import {
  AVAILABILITY_STATUSES,
  CONSTRUCTION_STATUSES,
  FURNISHING_STATUSES,
  LISTING_PURPOSES,
  PUBLICATION_STATUSES,
  ROOM_TAGS,
  SPECIFICATION_STATUSES,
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

const roomDetailSchema = z.object({
  key: z.enum(ROOM_TAGS).optional().default("other"),
  title: z.string().trim().min(1, "Room title is required.").max(120).transform(stripHtmlTags),
  description: z.string().trim().max(2000).optional().default("").transform(stripHtmlTags),
  statusNote: z.string().trim().max(400).optional().default("").transform(stripHtmlTags),
  isRepresentative: z.boolean().optional().default(false),
});

const specSectionSchema = z.object({
  key: z.string().trim().max(80).optional().default(""),
  title: z.string().trim().min(1, "Section title is required.").max(120).transform(stripHtmlTags),
  items: z.array(z.string().trim().max(500).transform(stripHtmlTags)).max(40).optional().default([]),
  note: z.string().trim().max(500).optional().default("").transform(stripHtmlTags),
});

const extraSpecsSchema = z.object({
  items: z.array(z.string().trim().max(500).transform(stripHtmlTags)).max(40).optional().default([]),
  note: z.string().trim().max(800).optional().default("").transform(stripHtmlTags),
});

const propertyBaseSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, "Property title must be at least 2 characters.")
    .max(180, "Property title must not exceed 180 characters.")
    .transform(stripHtmlTags),
  slug: z.string().trim().max(200).optional(),
  category: objectIdSchema,
  listingPurpose: z.enum(Object.values(LISTING_PURPOSES)).optional().default("unassigned"),
  shortDescription: z
    .string()
    .trim()
    .max(400)
    .optional()
    .default("")
    .transform(stripHtmlTags),
  description: z
    .string()
    .trim()
    .max(10000)
    .optional()
    .default("")
    .transform(stripHtmlTags),
  builderName: z.string().trim().max(120).optional(),
  projectName: z.string().trim().max(140).optional(),
  price: positiveOrZeroNumber.optional().default(0),
  monthlyRent: positiveOrZeroNumber.optional().default(0),
  securityDeposit: positiveOrZeroNumber.optional().default(0),
  maintenanceCharges: positiveOrZeroNumber.optional().default(0),
  isNegotiable: z.boolean().optional().default(false),
  city: z.string().trim().max(100).optional().default(""),
  state: z.string().trim().max(100).optional().default(""),
  locality: z.string().trim().max(140).optional().default(""),
  sector: z.string().trim().max(100).optional().default(""),
  fullAddress: z.string().trim().max(350).optional().default(""),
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
  roomDetails: z.array(roomDetailSchema).max(20).optional().default([]),
  technicalSpecifications: z.array(specSectionSchema).max(25).optional().default([]),
  extraSpecifications: extraSpecsSchema.optional(),
  specificationsStatus: z.enum(SPECIFICATION_STATUSES).optional().default("pending_confirmation"),
  specificationsSourceNote: z.string().trim().max(500).optional().default("").transform(stripHtmlTags),
  isDetailsComplete: z.boolean().optional().default(false),
  isPreviewListing: z.boolean().optional().default(false),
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
  const isStrictConfirmed =
    !data.isPreviewListing && data.listingPurpose !== "unassigned";

  if (isStrictConfirmed) {
    if (data.listingPurpose === "sale" && data.price <= 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["price"],
        message: "Property price must be greater than zero for confirmed sale listings.",
      });
    }
    if (data.listingPurpose === "rent" && data.monthlyRent <= 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["monthlyRent"],
        message: "Monthly rent must be greater than zero for confirmed rental listings.",
      });
    }
    if (data.carpetArea <= 0 && data.builtUpArea <= 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["carpetArea"],
        message: "Property carpet area or built-up area must be greater than zero.",
      });
    }
    if (data.publicationStatus === "published" && (!data.city || data.city.length < 2)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["city"],
        message: "City is required for confirmed published listings.",
      });
    }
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
    const isStrictConfirmed =
      data.publicationStatus !== "draft" &&
      data.isPreviewListing !== true &&
      data.listingPurpose !== "unassigned";

    if (isStrictConfirmed && data.listingPurpose === "sale" && data.price !== undefined && data.price <= 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["price"],
        message: "Property price must be greater than zero for confirmed sale listings.",
      });
    }
    if (isStrictConfirmed && data.listingPurpose === "rent" && data.monthlyRent !== undefined && data.monthlyRent <= 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["monthlyRent"],
        message: "Monthly rent must be greater than zero for confirmed rental listings.",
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

export const updatePropertyImageMetaSchema = z.object({
  caption: z.string().trim().max(300).optional().transform((v) => (v === undefined ? undefined : stripHtmlTags(v))),
  label: z.string().trim().max(120).optional().transform((v) => (v === undefined ? undefined : stripHtmlTags(v))),
  roomTag: z.enum(ROOM_TAGS).optional(),
  isRepresentative: z.boolean().optional(),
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
