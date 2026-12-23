import { z } from "zod";
import { isValidCalendarDate } from "./common.js";

export const reportQuerySchema = z
  .object({
    type: z
      .enum([
        "properties",
        "bookings",
        "sales",
        "rentals",
        "customers",
        "enquiries",
        "documents",
        "site_visits",
        "payments",
      ])
      .default("bookings"),
    startDate: z
      .string()
      .optional()
      .refine((v) => !v || isValidCalendarDate(v), "Invalid start date."),
    endDate: z
      .string()
      .optional()
      .refine((v) => !v || isValidCalendarDate(v), "Invalid end date."),
    status: z.string().trim().max(60).optional(),
    category: z.string().trim().max(120).optional(),
    transactionType: z.enum(["sale", "rent", ""]).optional(),
    format: z.enum(["json", "csv"]).optional().default("json"),
  })
  .superRefine((q, ctx) => {
    if (q.startDate && q.endDate && new Date(q.startDate) > new Date(q.endDate)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["endDate"],
        message: "To Date cannot be earlier than From Date.",
      });
    }
  });
