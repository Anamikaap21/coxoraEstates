import { escapeHtml } from "../../utils/sanitize.js";
import { renderEmailTemplate } from "./baseTemplate.js";

export const buildSiteVisitEmail = ({
  visitorName,
  visitCode,
  propertyTitle,
  preferredDate,
  preferredTime,
  status,
  remarks,
  visitsUrl,
}) => {
  const formattedStatus = String(status).replace(/_/g, " ").toUpperCase();
  const dateLabel = preferredDate
    ? new Date(preferredDate).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "";
  return {
    subject: `Site Visit ${visitCode}: ${formattedStatus} — Coxora Estates`,
    html: renderEmailTemplate({
      title: "Site Visit Update",
      preheader: `Site visit ${visitCode} status: ${formattedStatus}.`,
      heading: `Site Visit ${formattedStatus}`,
      bodyHtml: `
        <p>Dear ${escapeHtml(visitorName)},</p>
        <p>Here is the latest update on your site visit request <strong>${escapeHtml(visitCode)}</strong> for <strong>${escapeHtml(propertyTitle)}</strong>.</p>
        <p style="background:#FAF7F2;border-left:3px solid #C6A15B;padding:12px 16px;">
          <strong>Status:</strong> ${escapeHtml(formattedStatus)}<br/>
          <strong>Scheduled Date:</strong> ${escapeHtml(dateLabel)}<br/>
          <strong>Time Slot:</strong> ${escapeHtml(preferredTime)}<br/>
          ${remarks ? `<strong>Notes:</strong> ${escapeHtml(remarks)}` : ""}
        </p>
      `,
      ctaLabel: "View Site Visits",
      ctaUrl: visitsUrl,
    }),
  };
};
