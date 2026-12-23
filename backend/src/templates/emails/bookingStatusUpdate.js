import { escapeHtml } from "../../utils/sanitize.js";
import { renderEmailTemplate } from "./baseTemplate.js";

export const buildBookingStatusUpdateEmail = ({
  fullName,
  bookingCode,
  propertyTitle,
  status,
  remarks,
  bookingUrl,
}) => {
  const formattedStatus = String(status).replace(/_/g, " ").toUpperCase();
  return {
    subject: `Booking Update (${bookingCode}): ${formattedStatus} — Coxora Estates`,
    html: renderEmailTemplate({
      title: "Booking Status Updated",
      preheader: `Booking ${bookingCode} is now ${formattedStatus}.`,
      heading: "Booking Status Updated",
      bodyHtml: `
        <p>Dear ${escapeHtml(fullName)},</p>
        <p>Your booking <strong>${escapeHtml(bookingCode)}</strong> for <strong>${escapeHtml(propertyTitle)}</strong> has been updated.</p>
        <p style="background:#FAF7F2;border-left:3px solid #C6A15B;padding:12px 16px;">
          <strong>New Status:</strong> ${escapeHtml(formattedStatus)}<br/>
          ${remarks ? `<strong>Team Remarks:</strong> ${escapeHtml(remarks)}` : ""}
        </p>
      `,
      ctaLabel: "Open Booking Details",
      ctaUrl: bookingUrl,
    }),
  };
};
