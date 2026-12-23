import { escapeHtml } from "../../utils/sanitize.js";
import { renderEmailTemplate } from "./baseTemplate.js";

export const buildWelcomeEmail = ({ fullName, dashboardUrl }) => {
  return {
    subject: "Welcome to Coxora Estates",
    html: renderEmailTemplate({
      title: "Welcome to Coxora Estates",
      preheader: "Your Coxora Estates customer account has been created.",
      heading: `Welcome, ${fullName}`,
      bodyHtml: `
        <p>Thank you for registering with <strong>Coxora Estates</strong>. Your account gives you direct access to our curated residential and commercial properties, booking tracking, site visit scheduling, and secure document management.</p>
        <p>Every property listed with us is directly managed and evaluated by our in-house team—never through third-party brokers.</p>
      `,
      ctaLabel: "Open Your Dashboard",
      ctaUrl: dashboardUrl,
    }),
  };
};
