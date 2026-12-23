import { escapeHtml } from "../../utils/sanitize.js";
import { renderEmailTemplate } from "./baseTemplate.js";

export const buildDocumentStatusUpdateEmail = ({
  fullName,
  documentTitle,
  status,
  remarks,
  documentsUrl,
}) => {
  const formattedStatus = String(status).replace(/_/g, " ").toUpperCase();
  return {
    subject: `Document Review Update: ${formattedStatus} — Coxora Estates`,
    html: renderEmailTemplate({
      title: "Document Review Update",
      preheader: `Your document "${documentTitle}" is ${formattedStatus}.`,
      heading: "Document Review Update",
      bodyHtml: `
        <p>Dear ${escapeHtml(fullName)},</p>
        <p>Your uploaded document <strong>${escapeHtml(documentTitle)}</strong> has been reviewed by the Coxora Estates verification team.</p>
        <p style="background:#FAF7F2;border-left:3px solid #C6A15B;padding:12px 16px;">
          <strong>Status:</strong> ${escapeHtml(formattedStatus)}<br/>
          ${remarks ? `<strong>Remarks:</strong> ${escapeHtml(remarks)}` : ""}
        </p>
        <p style="font-size:13px;color:#666666;">Note: For your privacy, no sensitive document identifiers or files are attached to email notifications.</p>
      `,
      ctaLabel: "Manage My Documents",
      ctaUrl: documentsUrl,
    }),
  };
};
