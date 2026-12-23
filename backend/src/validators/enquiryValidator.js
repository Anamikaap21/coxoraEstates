import { z } from "zod";
import { ENQUIRY_STATUSES, ENQUIRY_TYPES } from "../constants/enquiryStatus.js";
import { stripHtmlTags } from "../utils/sanitize.js";
import {
  emailSchema,
  isValidCalendarDate,
  mobileSchema,
  objectIdSchema,
  personNameSchema,
} from "./common.js";

export const createEnquirySchema = z.object({
  fullName: personNameSchema,
  email: emailSchema,
  mobile: mobileSchema,
  enquiryType: z.enum(ENQUIRY_TYPES),
  preferredLocation: z.string().trim().max(150).optional().default(""),
  budgetRange: z.string().trim().max(100).optional().default(""),
  propertyId: objectIdSchema.optional().nullable().or(z.literal("")),
  message: z
    .string()
    .trim()
    .min(5, "Please enter a brief message (at least 5 characters).")
    .max(2000)
    .transform(stripHtmlTags),
  consentAccepted: z.literal(true, {
    errorMap: () => ({ message: "Please accept contact consent to submit." }),
  }),
});

export const updateEnquiryStatusSchema = z.object({
  status: z.enum(Object.values(ENQUIRY_STATUSES)),
  nextFollowUpDate: z
    .string()
    .nullable()
    .optional()
    .refine((v) => !v || isValidCalendarDate(v), "Invalid follow-up date."),
});

export const addEnquiryFollowUpSchema = z.object({
  note: z
    .string()
    .trim()
    .min(2, "Follow-up note is required.")
    .max(1000)
    .transform(stripHtmlTags),
  nextFollowUpDate: z
    .string()
    .nullable()
    .optional()
    .refine((v) => !v || isValidCalendarDate(v), "Invalid follow-up date."),
  status: z.enum(Object.values(ENQUIRY_STATUSES)).optional(),
});
