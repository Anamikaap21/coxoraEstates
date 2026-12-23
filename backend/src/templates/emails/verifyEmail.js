import { escapeHtml } from "../../utils/sanitize.js";
import { renderEmailTemplate } from "./baseTemplate.js";

export const buildVerifyEmail = ({ fullName, verifyUrl }) => {
  return {
    subject: "Verify Your Email Address — Coxora Estates",
    html: renderEmailTemplate({
      title: "Verify Your Email",
      preheader: "Please confirm your email address to activate full access.",
      heading: "Confirm Your Email Address",
      bodyHtml: `
        <p>Dear ${escapeHtml(fullName)},</p>
        <p>Please verify your email address by clicking the button below. This verification link will expire in 24 hours.</p>
        <p style="font-size:13px;color:#666666;">If you did not create an account with Coxora Estates, you may safely ignore this message.</p>
      `,
      ctaLabel: "Verify Email Address",
      ctaUrl: verifyUrl,
    }),
  };
};
