import { z } from "zod";
import { isValidIndianPin, isValidSafeHttpUrl } from "../utils/validation";

const optionalInt = z.preprocess(
  (v) => (v === "" || v === null || v === undefined ? null : Number(v)),
  z
    .number({ invalid_type_error: "Enter a valid whole number" })
    .int("Must be a whole number")
    .min(0, "Cannot be negative")
    .finite()
    .nullable()
    .optional()
);

const optionalFloorInt = z.preprocess(
  (v) => (v === "" || v === null || v === undefined ? null : Number(v)),
  z
    .number({ invalid_type_error: "Enter a valid floor number" })
    .int("Floor must be a whole number")
    .min(-3, "Floor cannot be lower than -3")
    .max(150, "Floor cannot exceed 150")
    .finite()
    .nullable()
    .optional()
);

const finiteAmount = z.preprocess(
  (v) => (v === "" || v === null || v === undefined ? 0 : Number(v)),
  z
    .number({ invalid_type_error: "Enter a valid numeric amount" })
    .finite("Must be a finite number")
    .min(0, "Amount cannot be negative")
);

export const propertySchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(2, "Property title must be at least 2 characters.")
      .max(180, "Property title must not exceed 180 characters."),
    category: z.string().min(1, "Please select a property category."),
    listingPurpose: z.enum(["unassigned", "sale", "rent"]).default("unassigned"),
    shortDescription: z
      .string()
      .trim()
      .max(400, "Short summary must not exceed 400 characters.")
      .optional()
      .default(""),
    description: z
      .string()
      .trim()
      .max(10000, "Description must not exceed 10000 characters.")
      .optional()
      .default(""),
    price: finiteAmount.optional().default(0),
    monthlyRent: finiteAmount.optional().default(0),
    securityDeposit: finiteAmount.optional().default(0),
    maintenanceCharges: finiteAmount.optional().default(0),
    isNegotiable: z.boolean().optional().default(false),
    city: z.string().trim().max(100).optional().default(""),
    state: z.string().trim().max(100).optional().default(""),
    locality: z.string().trim().max(140).optional().default(""),
    sector: z.string().trim().max(100).optional().default(""),
    fullAddress: z.string().trim().max(350).optional().default(""),
    pinCode: z
      .string()
      .trim()
      .optional()
      .default("")
      .refine(
        (v) => !v || isValidIndianPin(v),
        "Please enter a valid 6-digit PIN code."
      ),
    carpetArea: finiteAmount.optional().default(0),
    builtUpArea: finiteAmount.optional().default(0),
    areaUnit: z
      .enum(["sq.ft", "sq.yd", "sq.m", "acres", "hectares"])
      .default("sq.ft"),
    bedrooms: optionalInt,
    bathrooms: optionalInt,
    balconies: optionalInt,
    floorNumber: optionalFloorInt,
    totalFloors: optionalInt,
    furnishingStatus: z
      .enum(["unfurnished", "semi_furnished", "fully_furnished"])
      .default("unfurnished"),
    propertyFacing: z.string().trim().max(60).optional().default(""),
    parkingAvailability: z.string().trim().max(80).optional().default(""),
    propertyAge: z.string().trim().max(60).optional().default(""),
    constructionStatus: z
      .enum(["ready_to_move", "under_construction", "new_launch", "resale"])
      .default("ready_to_move"),
    leaseDuration: z.string().trim().max(100).optional().default(""),
    rentalRules: z.string().trim().max(1000).optional().default(""),
    reraNumber: z.string().trim().max(80).optional().default(""),
    videoUrl: z
      .string()
      .trim()
      .optional()
      .default("")
      .refine(
        isValidSafeHttpUrl,
        "Please enter a valid HTTP or HTTPS video URL."
      ),
    specificationsStatus: z
      .enum(["draft", "pending_confirmation", "confirmed"])
      .optional()
      .default("pending_confirmation"),
    specificationsSourceNote: z.string().trim().max(500).optional().default(""),
    isDetailsComplete: z.boolean().optional().default(false),
    isPreviewListing: z.boolean().optional().default(false),
    isFeatured: z.boolean().optional().default(false),
    isPremiumProject: z.boolean().optional().default(false),
    publicationStatus: z
      .enum(["draft", "published", "unpublished", "archived"])
      .default("draft"),
    availabilityStatus: z
      .enum([
        "available",
        "reserved",
        "under_process",
        "sold",
        "rented",
        "unavailable",
      ])
      .default("available"),
  })
  .superRefine((data, ctx) => {
    const isStrictConfirmed =
      !data.isPreviewListing && data.listingPurpose !== "unassigned";

    if (isStrictConfirmed) {
      if (
        data.listingPurpose === "sale" &&
        (!Number.isFinite(data.price) || data.price <= 0)
      ) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["price"],
          message: "Please enter a valid property price greater than zero.",
        });
      }
      if (
        data.listingPurpose === "rent" &&
        (!Number.isFinite(data.monthlyRent) || data.monthlyRent <= 0)
      ) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["monthlyRent"],
          message: "Monthly rent must be greater than zero for rental listings.",
        });
      }
      if ((data.carpetArea || 0) <= 0 && (data.builtUpArea || 0) <= 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["carpetArea"],
          message: "Please enter a positive carpet area or built-up area.",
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
