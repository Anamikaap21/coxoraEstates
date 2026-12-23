import { z } from "zod";
import { BOOKING_STATUSES } from "../constants/bookingStatus.js";
import { stripHtmlTags } from "../utils/sanitize.js";
import {
  emailSchema,
  isTodayOrFutureIndiaDate,
  isValidCalendarDate,
  mobileSchema,
  objectIdSchema,
  optionalMobileSchema,
  optionalPinCodeSchema,
  personNameSchema,
} from "./common.js";

const bookingDocMetaItemSchema = z.object({
  documentType: z.string().trim().min(1),
  title: z.string().trim().max(140).optional().default(""),
  identifierNumber: z.string().trim().max(40).optional().default(""),
});

export const createBookingSchema = z.object({
  propertyId: objectIdSchema,
  customerInfo: z.object({
    fullName: personNameSchema,
    email: emailSchema,
    mobile: mobileSchema,
    alternateMobile: optionalMobileSchema,
    residentialAddress: z
      .string()
      .trim()
      .min(5, "Residential address must be at least 5 characters.")
      .max(300),
    city: z.string().trim().max(100).optional().default(""),
    state: z.string().trim().max(100).optional().default(""),
    pinCode: optionalPinCodeSchema,
    occupation: z.string().trim().max(120).optional().default(""),
  }),
  preferredVisitDate: z
    .string()
    .nullable()
    .optional()
    .refine(
      (v) => !v || isTodayOrFutureIndiaDate(v),
      "Preferred visit date cannot be in the past."
    ),
  requirements: z
    .string()
    .trim()
    .max(1000)
    .transform(stripHtmlTags)
    .optional()
    .default(""),
  message: z
    .string()
    .trim()
    .max(1000)
    .transform(stripHtmlTags)
    .optional()
    .default(""),
  documentMeta: z.array(bookingDocMetaItemSchema).optional().default([]),
  consentAccepted: z.literal(true, {
    errorMap: () => ({
      message: "You must consent to privacy and document processing terms.",
    }),
  }),
});

export const cancelBookingSchema = z.object({
  reason: z
    .string()
    .trim()
    .min(3, "Please provide a cancellation reason.")
    .max(500)
    .transform(stripHtmlTags),
});

export const updateBookingStatusSchema = z
  .object({
    status: z.enum(Object.values(BOOKING_STATUSES)),
    remarks: z.string().trim().max(1000).optional().default(""),
    quotedAmount: z.coerce.number().finite().min(0).optional(),
    leaseStartDate: z
      .string()
      .optional()
      .refine((v) => !v || isValidCalendarDate(v), "Invalid lease start date."),
    leaseEndDate: z
      .string()
      .optional()
      .refine((v) => !v || isValidCalendarDate(v), "Invalid lease end date."),
    agreementReference: z.string().trim().max(120).optional(),
  })
  .superRefine((data, ctx) => {
    if (
      data.leaseStartDate &&
      data.leaseEndDate &&
      new Date(data.leaseEndDate) <= new Date(data.leaseStartDate)
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["leaseEndDate"],
        message: "Lease end date must be after lease start date.",
      });
    }
  });

export const recordPaymentSchema = z.object({
  amount: z.coerce
    .number({ invalid_type_error: "Payment amount must be a number." })
    .finite("Payment amount must be finite.")
    .positive("Amount must be greater than zero."),
  paymentDate: z
    .string()
    .min(1, "Payment date is required.")
    .refine(isValidCalendarDate, "Invalid payment date."),
  paymentMethod: z.enum([
    "bank_transfer",
    "neft_rtgs",
    "cheque",
    "demand_draft",
    "upi",
    "cash",
    "other",
  ]),
  paymentReference: z
    .string()
    .trim()
    .min(2, "Payment reference is required.")
    .max(120),
  paymentStatus: z
    .enum(["pending", "verified", "cleared", "refunded", "cancelled"])
    .default("verified"),
  remarks: z.string().trim().max(500).optional().default(""),
});
