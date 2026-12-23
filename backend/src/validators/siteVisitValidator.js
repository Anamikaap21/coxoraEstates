import { z } from "zod";
import { SITE_VISIT_STATUSES } from "../constants/enquiryStatus.js";
import { stripHtmlTags } from "../utils/sanitize.js";
import {
  emailSchema,
  isTodayOrFutureIndiaDate,
  isValidCalendarDate,
  mobileSchema,
  objectIdSchema,
  personNameSchema,
} from "./common.js";

export const createSiteVisitSchema = z.object({
  propertyId: objectIdSchema,
  visitorName: personNameSchema,
  visitorEmail: emailSchema,
  visitorMobile: mobileSchema,
  preferredDate: z
    .string()
    .trim()
    .min(1, "Preferred date is required.")
    .refine(
      isTodayOrFutureIndiaDate,
      "Site visit date cannot be in the past."
    ),
  preferredTime: z
    .string()
    .trim()
    .min(1, "Preferred time slot is required.")
    .max(60),
  message: z
    .string()
    .trim()
    .max(800)
    .transform(stripHtmlTags)
    .optional()
    .default(""),
});

export const rescheduleSiteVisitSchema = z.object({
  preferredDate: z
    .string()
    .trim()
    .min(1, "Preferred date is required.")
    .refine(
      isTodayOrFutureIndiaDate,
      "Rescheduled visit date cannot be in the past."
    ),
  preferredTime: z
    .string()
    .trim()
    .min(1, "Preferred time slot is required.")
    .max(60),
});

export const updateSiteVisitStatusSchema = z.object({
  status: z.enum(Object.values(SITE_VISIT_STATUSES)),
  preferredDate: z
    .string()
    .optional()
    .refine((v) => !v || isValidCalendarDate(v), "Invalid visit date."),
  preferredTime: z.string().trim().max(60).optional(),
  adminRemarks: z.string().trim().max(800).optional().default(""),
});
