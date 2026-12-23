import { escapeHtml } from "../../utils/sanitize.js";
import { renderEmailTemplate } from "./baseTemplate.js";

export const buildBookingConfirmationEmail = ({
  fullName,
  bookingCode,
  propertyTitle,
  propertyCode,
  transactionType,
  bookingUrl,
}) => {
  return {
    subject: `Booking Request Received (${bookingCode}) — Coxora Estates`,
    html: renderEmailTemplate({
      title: "Booking Request Received",
      preheader: `Your booking request ${bookingCode} has been received.`,
      heading: "Booking Request Submitted",
      bodyHtml: `
        <p>Dear ${escapeHtml(fullName)},</p>
        <p>We have received your ${escapeHtml(transactionType)} booking request for <strong>${escapeHtml(propertyTitle)}</strong> (${escapeHtml(propertyCode)}).</p>
        <p style="background:#FAF7F2;border-left:3px solid #C6A15B;padding:12px 16px;">
          <strong>Booking Reference:</strong> ${escapeHtml(bookingCode)}<br/>
          <strong>Current Status:</strong> Submitted
        </p>
        <p>Please note that submitting a booking request initiates a formal review and does not guarantee reservation or ownership until documents are verified and confirmation is issued by Coxora Estates.</p>
      `,
      ctaLabel: "View Booking Status",
      ctaUrl: bookingUrl,
    }),
  };
};
