import { z } from "zod";
import { stripHtmlTags } from "../utils/sanitize.js";

export const releaseRentalSchema = z.object({
  status: z.enum(["completed", "terminated"]).default("completed"),
  notes: z
    .string()
    .trim()
    .max(500)
    .transform(stripHtmlTags)
    .optional()
    .default(""),
});
