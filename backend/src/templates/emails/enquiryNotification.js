import { escapeHtml } from "../../utils/sanitize.js";
import { renderEmailTemplate } from "./baseTemplate.js";

export const buildEnquiryNotificationEmail = ({
  enquiryCode,
  fullName,
  email,
  mobile,
  enquiryType,
  preferredLocation,
  budgetRange,
  message,
  adminUrl,
}) => {
  return {
    subject: `New Enquiry (${enquiryCode}) — Coxora Estates`,
    html: renderEmailTemplate({
      title: "New Customer Enquiry",
      preheader: `New ${enquiryType} enquiry ${enquiryCode} from ${fullName}.`,
      heading: `New Enquiry Received: ${enquiryCode}`,
      bodyHtml: `
        <p>A new enquiry has been submitted on the Coxora Estates website:</p>
        <table style="width:100%;border-collapse:collapse;font-size:14px;">
          <tr><td style="padding:6px 0;color:#666;">Reference:</td><td><strong>${escapeHtml(enquiryCode)}</strong></td></tr>
          <tr><td style="padding:6px 0;color:#666;">Name:</td><td>${escapeHtml(fullName)}</td></tr>
          <tr><td style="padding:6px 0;color:#666;">Email:</td><td>${escapeHtml(email)}</td></tr>
          <tr><td style="padding:6px 0;color:#666;">Mobile:</td><td>${escapeHtml(mobile)}</td></tr>
          <tr><td style="padding:6px 0;color:#666;">Type:</td><td>${escapeHtml(enquiryType.replace(/_/g, " "))}</td></tr>
          ${preferredLocation ? `<tr><td style="padding:6px 0;color:#666;">Location:</td><td>${escapeHtml(preferredLocation)}</td></tr>` : ""}
          ${budgetRange ? `<tr><td style="padding:6px 0;color:#666;">Budget:</td><td>${escapeHtml(budgetRange)}</td></tr>` : ""}
        </table>
        <p style="margin-top:16px;background:#FAF7F2;padding:12px 16px;border-left:3px solid #C6A15B;">
          ${escapeHtml(message)}
        </p>
      `,
      ctaLabel: "Open Enquiries in Admin",
      ctaUrl: adminUrl,
    }),
  };
};
