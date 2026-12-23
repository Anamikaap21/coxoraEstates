import { escapeHtml } from "../../utils/sanitize.js";
import { renderEmailTemplate } from "./baseTemplate.js";

export const buildResetPasswordEmail = ({ fullName, resetUrl }) => {
  return {
    subject: "Password Reset Request — Coxora Estates",
    html: renderEmailTemplate({
      title: "Reset Your Password",
      preheader: "Secure single-use link to reset your Coxora Estates password.",
      heading: "Reset Your Account Password",
      bodyHtml: `
        <p>Dear ${escapeHtml(fullName)},</p>
        <p>We received a request to reset the password for your Coxora Estates account. Click the button below to choose a new password.</p>
        <p><strong>Security notice:</strong> This link is valid for 30 minutes and can only be used once. If you did not request a password reset, please ignore this email—your existing password remains unchanged.</p>
      `,
      ctaLabel: "Reset Password",
      ctaUrl: resetUrl,
    }),
  };
};
