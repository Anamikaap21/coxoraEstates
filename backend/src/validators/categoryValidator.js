import { z } from "zod";
import { stripHtmlTags } from "../utils/sanitize.js";

export const createCategorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Category name must be at least 2 characters.")
    .max(80, "Category name must not exceed 80 characters.")
    .transform(stripHtmlTags),
  slug: z.string().trim().max(100).optional(),
  description: z
    .string()
    .trim()
    .max(400)
    .transform(stripHtmlTags)
    .optional()
    .default(""),
  propertyTypeGroup: z
    .enum(["residential", "plot", "commercial"])
    .optional()
    .default("residential"),
  isActive: z
    .union([z.boolean(), z.literal("true"), z.literal("false")])
    .transform((v) => v === true || v === "true")
    .optional()
    .default(true),
  displayOrder: z.coerce
    .number()
    .int("Display order must be a whole number.")
    .min(0, "Display order cannot be negative.")
    .optional()
    .default(0),
});

export const updateCategorySchema = createCategorySchema.partial();
