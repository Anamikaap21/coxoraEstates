import { z } from "zod";
import {
  isTodayOrFutureIndiaDate,
  isValidMobileNumber,
  isValidPersonName,
  normalizeMobileNumber,
} from "../utils/validation";

export const enquirySchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(1, "Full name is required.")
    .max(100, "Full name must not exceed 100 characters.")
    .refine(isValidPersonName, "Please enter a valid full name."),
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
  enquiryType: z.enum([
    "buy_property",
    "sell_property",
    "rent_property",
    "property_specific",
    "general",
  ]),
  preferredLocation: z
    .string()
    .trim()
    .max(150, "Preferred location must not exceed 150 characters.")
    .optional()
    .default(""),
  budgetRange: z
    .string()
    .trim()
    .max(100, "Budget range must not exceed 100 characters.")
    .optional()
    .default(""),
  message: z
    .string()
    .trim()
    .min(5, "Please enter a message of at least 5 characters.")
    .max(2000, "Message must not exceed 2000 characters."),
  consentAccepted: z.literal(true, {
    errorMap: () => ({
      message: "Please confirm contact consent.",
    }),
  }),
});

export const siteVisitSchema = z.object({
  visitorName: z
    .string()
    .trim()
    .min(1, "Full name is required.")
    .max(100, "Full name must not exceed 100 characters.")
    .refine(isValidPersonName, "Please enter a valid full name."),
  visitorEmail: z
    .string()
    .trim()
    .min(1, "Email address is required.")
    .max(160, "Email address must not exceed 160 characters.")
    .email("Please enter a valid email address.")
    .refine((v) => !/\s/.test(v), "Email address must not contain spaces."),
  visitorMobile: z
    .string()
    .trim()
    .min(1, "Mobile number is required.")
    .refine(
      isValidMobileNumber,
      "Please enter a valid 10-digit Indian mobile number."
    )
    .transform(normalizeMobileNumber),
  preferredDate: z
    .string()
    .trim()
    .min(1, "Please select a preferred visit date.")
    .refine(
      isTodayOrFutureIndiaDate,
      "Please select today or a future date."
    ),
  preferredTime: z.string().trim().min(1, "Please select a time slot."),
  message: z
    .string()
    .trim()
    .max(800, "Message must not exceed 800 characters.")
    .optional()
    .default(""),
});
