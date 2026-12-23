import { escapeHtml } from "../../utils/sanitize.js";
import { renderEmailTemplate } from "./baseTemplate.js";

export const buildSellRequestEmail = ({
  ownerName,
  sellRequestCode,
  propertyTitle,
  status,
  remarks,
  portalUrl,
}) => {
  const formattedStatus = String(status).replace(/_/g, " ").toUpperCase();
  return {
    subject: `Sell Request ${sellRequestCode}: ${formattedStatus} — Coxora Estates`,
    html: renderEmailTemplate({
      title: "Property Selling Request Update",
      preheader: `Selling request ${sellRequestCode} is ${formattedStatus}.`,
      heading: `Selling Request: ${sellRequestCode}`,
      bodyHtml: `
        <p>Dear ${escapeHtml(ownerName)},</p>
        <p>Your property selling request for <strong>${escapeHtml(propertyTitle)}</strong> is currently marked as <strong>${escapeHtml(formattedStatus)}</strong>.</p>
        ${
          remarks
            ? `<p style="background:#FAF7F2;border-left:3px solid #C6A15B;padding:12px 16px;"><strong>Remarks:</strong> ${escapeHtml(remarks)}</p>`
            : ""
        }
        <p>Our property advisory team conducts ownership verification and physical inspection before approving any listing for publication on Coxora Estates.</p>
      `,
      ctaLabel: "View Sell Requests",
      ctaUrl: portalUrl,
    }),
  };
};
