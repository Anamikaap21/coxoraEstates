import { z } from "zod";
import {
  isTodayOrFutureIndiaDate,
  isValidIndianPin,
  isValidMobileNumber,
  isValidPersonName,
  normalizeMobileNumber,
} from "../utils/validation";

export const bookingSchema = z.object({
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
  alternateMobile: z
    .string()
    .trim()
    .optional()
    .default("")
    .refine(
      (v) => !v || isValidMobileNumber(v),
      "Please enter a valid 10-digit Indian mobile number."
    )
    .transform((v) => (v ? normalizeMobileNumber(v) : "")),
  residentialAddress: z
    .string()
    .trim()
    .min(5, "Residential address must be at least 5 characters.")
    .max(300, "Residential address must not exceed 300 characters."),
  city: z
    .string()
    .trim()
    .min(2, "City is required.")
    .max(100, "City must not exceed 100 characters."),
  state: z
    .string()
    .trim()
    .min(2, "State is required.")
    .max(100, "State must not exceed 100 characters."),
  pinCode: z
    .string()
    .trim()
    .min(1, "PIN code is required.")
    .refine(isValidIndianPin, "Please enter a valid 6-digit PIN code."),
  occupation: z
    .string()
    .trim()
    .max(120, "Occupation must not exceed 120 characters.")
    .optional()
    .default(""),
  preferredVisitDate: z
    .string()
    .trim()
    .optional()
    .default("")
    .refine(
      (v) => !v || isTodayOrFutureIndiaDate(v),
      "Preferred visit date cannot be in the past."
    ),
  requirements: z
    .string()
    .trim()
    .max(1000, "Requirements must not exceed 1000 characters.")
    .optional()
    .default(""),
  message: z
    .string()
    .trim()
    .max(1000, "Message must not exceed 1000 characters.")
    .optional()
    .default(""),
  consentAccepted: z.literal(true, {
    errorMap: () => ({
      message: "You must accept the privacy and document processing consent.",
    }),
  }),
});
