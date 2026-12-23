import { escapeHtml } from "../../utils/sanitize.js";

export const renderEmailTemplate = ({
  title,
  preheader = "",
  heading,
  bodyHtml,
  ctaLabel = "",
  ctaUrl = "",
  footerNote = "Coxora Estates — Direct Luxury & Verified Real Estate",
}) => {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(title)}</title>
</head>
<body style="margin:0;padding:0;background-color:#FAF7F2;font-family:'Inter',Arial,sans-serif;color:#171717;">
  <span style="display:none;max-height:0;overflow:hidden;opacity:0;">${escapeHtml(preheader)}</span>
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#FAF7F2;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width:600px;width:100%;background-color:#FFFFFF;border:1px solid #EDE5D8;border-radius:12px;overflow:hidden;">
          <tr>
            <td style="background-color:#171717;padding:28px 32px;text-align:center;border-bottom:3px solid #C6A15B;">
              <div style="font-family:'Georgia',serif;font-size:24px;letter-spacing:3px;color:#C6A15B;font-weight:bold;">
                COXORA ESTATES
              </div>
              <div style="font-size:11px;letter-spacing:2px;color:#D5B374;margin-top:6px;text-transform:uppercase;">
                Curated Luxury &bull; Verified Real Estate
              </div>
            </td>
          </tr>
          <tr>
            <td style="padding:36px 32px;">
              <h1 style="margin:0 0 18px 0;font-family:'Georgia',serif;font-size:22px;color:#171717;line-height:1.35;">
                ${escapeHtml(heading)}
              </h1>
              <div style="font-size:15px;line-height:1.65;color:#333333;">
                ${bodyHtml}
              </div>
              ${
                ctaLabel && ctaUrl
                  ? `<div style="margin:28px 0 8px 0;text-align:center;">
                      <a href="${escapeHtml(ctaUrl)}" style="display:inline-block;background-color:#C6A15B;color:#171717;text-decoration:none;font-weight:600;font-size:14px;padding:13px 28px;border-radius:8px;letter-spacing:0.5px;">
                        ${escapeHtml(ctaLabel)}
                      </a>
                    </div>`
                  : ""
              }
            </td>
          </tr>
          <tr>
            <td style="background-color:#FAF7F2;padding:20px 32px;border-top:1px solid #EDE5D8;text-align:center;font-size:12px;color:#666666;">
              <p style="margin:0 0 6px 0;color:#795020;font-weight:600;">${escapeHtml(footerNote)}</p>
              <p style="margin:0;">This is an automated communication from Coxora Estates. Please do not share sensitive credentials via email.</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
};
