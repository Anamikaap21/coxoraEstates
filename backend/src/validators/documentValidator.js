import { z } from "zod";
import { DOCUMENT_STATUSES, DOCUMENT_TYPES } from "../constants/documentStatus.js";
import { stripHtmlTags } from "../utils/sanitize.js";
import { isValidAadhaar, objectIdSchema, PAN_REGEX } from "./common.js";

export const uploadDocumentSchema = z.object({
  documentType: z.enum(DOCUMENT_TYPES),
  title: z
    .string()
    .trim()
    .min(2, "Document title must be at least 2 characters.")
    .max(140)
    .transform(stripHtmlTags),
  bookingId: objectIdSchema.optional().nullable().or(z.literal("")),
  sellRequestId: objectIdSchema.optional().nullable().or(z.literal("")),
  identifierNumber: z
    .string()
    .trim()
    .max(40)
    .optional()
    .default("")
    .transform((v) => v.toUpperCase())
    .refine((val) => {
      if (!val) return true;
      const compact = val.replace(/[\s-]/g, "");
      if (PAN_REGEX.test(compact)) return true;
      if (/^[0-9]{12}$/.test(compact)) return isValidAadhaar(compact);
      return /^[A-Z0-9-]{4,30}$/.test(val);
    }, "Please enter a valid PAN (10 chars), Aadhaar (12 digits), or document ID."),
});

export const verifyDocumentSchema = z
  .object({
    status: z.enum([
      DOCUMENT_STATUSES.UNDER_REVIEW,
      DOCUMENT_STATUSES.VERIFIED,
      DOCUMENT_STATUSES.REJECTED,
      DOCUMENT_STATUSES.RESUBMISSION_REQUIRED,
    ]),
    rejectionReason: z.string().trim().max(500).optional().default(""),
    adminRemarks: z.string().trim().max(1000).optional().default(""),
  })
  .superRefine((data, ctx) => {
    if (
      [
        DOCUMENT_STATUSES.REJECTED,
        DOCUMENT_STATUSES.RESUBMISSION_REQUIRED,
      ].includes(data.status) &&
      (!data.rejectionReason || data.rejectionReason.trim().length < 5)
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["rejectionReason"],
        message:
          "Please provide a clear rejection or resubmission reason (min 5 characters).",
      });
    }
  });
