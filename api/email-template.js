/**
 * Shared Gmail-safe HTML Email Template & CID Logo Helper
 * Used across /api/send-email (SMTP test, Invoices, Proposals, Reports)
 * and /api/auth-otp (Registration, Password Reset, Login OTP emails).
 */

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Resolve company logo input for email delivery.
 * - Base64 raster data URLs (png/jpeg/jpg/gif/webp) -> inline CID attachment (`cid:company-logo`)
 *   so Gmail renders the image reliably without stripping `data:image/...` URIs.
 * - Public HTTPS/HTTP URLs -> used directly as <img src="https://...">.
 * - Empty, relative paths, or inline SVGs (blocked by Gmail) -> omitted cleanly (`hasLogo: false`).
 */
function resolveEmailLogo(logoInput) {
  if (!logoInput || typeof logoInput !== 'string') {
    return { hasLogo: false, src: null, nodemailerAttachment: null, resendAttachment: null };
  }

  const trimmed = logoInput.trim();
  if (!trimmed) {
    return { hasLogo: false, src: null, nodemailerAttachment: null, resendAttachment: null };
  }

  if (/^https?:\/\/\S+$/i.test(trimmed)) {
    return {
      hasLogo: true,
      mode: 'url',
      src: trimmed,
      nodemailerAttachment: null,
      resendAttachment: null
    };
  }

  const dataUrlMatch = trimmed.match(/^data:image\/(png|jpeg|jpg|gif|webp);base64,([A-Za-z0-9+/=\s]+)$/i);
  if (dataUrlMatch) {
    const rawSubtype = dataUrlMatch[1].toLowerCase();
    const ext = rawSubtype === 'jpeg' ? 'jpg' : rawSubtype;
    const contentType = `image/${rawSubtype === 'jpg' ? 'jpeg' : rawSubtype}`;
    const cleanBase64 = dataUrlMatch[2].replace(/\s+/g, '');
    const buffer = Buffer.from(cleanBase64, 'base64');

    if (buffer.length > 0) {
      const filename = `company-logo.${ext}`;
      return {
        hasLogo: true,
        mode: 'cid',
        src: 'cid:company-logo',
        nodemailerAttachment: {
          filename,
          content: buffer,
          contentType,
          cid: 'company-logo',
          contentDisposition: 'inline'
        },
        resendAttachment: {
          filename,
          content: cleanBase64,
          content_id: 'company-logo'
        }
      };
    }
  }

  return { hasLogo: false, src: null, nodemailerAttachment: null, resendAttachment: null };
}

/**
 * Render high-contrast Gmail-safe email header cell contents.
 * Always displays company name as crisp white HTML text (#FFFFFF) and omits <img> when no logo is active.
 */
function buildEmailHeaderRow({ companyName = 'BelScale Digital', subtitle = '', logoSrc = null } = {}) {
  const safeName = (companyName && String(companyName).trim()) ? String(companyName).trim() : 'BelScale Digital';
  const safeSub = (subtitle && String(subtitle).trim()) ? String(subtitle).trim() : '';

  const logoImgHtml = logoSrc
    ? `<img src="${escapeHtml(logoSrc)}" alt="${escapeHtml(safeName)}" style="max-height: 44px; max-width: 180px; width: auto; height: auto; display: block; margin: 0 auto 10px auto; border: 0; outline: none; text-decoration: none; color: #FFFFFF; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 16px; font-weight: 700;" />`
    : '';

  const subtitleHtml = safeSub
    ? `<div style="color: #c084fc; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 1.2px; line-height: 1.4; margin: 6px 0 0 0;">${escapeHtml(safeSub)}</div>`
    : '';

  return `
    <tr>
      <td align="center" bgcolor="#11131c" style="background-color: #11131c; background: linear-gradient(135deg, #181924 0%, #11131c 100%); padding: 28px 32px; text-align: center; border-bottom: 1px solid #262938;">
        ${logoImgHtml}
        <div style="color: #FFFFFF; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 20px; font-weight: 700; letter-spacing: 0.5px; line-height: 1.3; margin: 0;">${escapeHtml(safeName)}</div>
        ${subtitleHtml}
      </td>
    </tr>`;
}

/**
 * Shared HTML email wrapper used across all outgoing emails.
 */
function buildBrandedEmailHtml({
  companyName = 'BelScale Digital',
  subtitle = '',
  logoSrc = null,
  bodyHtml = '',
  title = '',
  footerNote = ''
} = {}) {
  const safeName = (companyName && String(companyName).trim()) ? String(companyName).trim() : 'BelScale Digital';
  const safeTitle = title ? escapeHtml(title) : escapeHtml(safeName);
  const safeFooterNote = footerNote
    ? `<p style="margin: 0 0 6px 0; color: #9ca3af; font-size: 12px; line-height: 1.5;">${escapeHtml(footerNote)}</p>`
    : `<p style="margin: 0 0 6px 0; color: #9ca3af; font-size: 12px; line-height: 1.5;">This is an automated notification from <strong style="color: #e5e7eb;">${escapeHtml(safeName)}</strong>.</p>`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="color-scheme" content="dark light">
  <title>${safeTitle}</title>
  <style>
    @media only screen and (max-width: 600px) {
      .email-card { width: 100% !important; border-radius: 0 !important; }
      .email-pad { padding: 24px 20px !important; }
    }
  </style>
</head>
<body style="margin: 0; padding: 0; background-color: #0a0b10; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #e5e7eb; -webkit-font-smoothing: antialiased;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#0a0b10" style="background-color: #0a0b10; width: 100%; border-collapse: collapse;">
    <tr>
      <td align="center" style="padding: 24px 12px;">
        <table role="presentation" class="email-card" width="600" cellpadding="0" cellspacing="0" border="0" bgcolor="#11131c" style="width: 100%; max-width: 600px; background-color: #11131c; border: 1px solid #262938; border-radius: 16px; overflow: hidden; border-collapse: separate;">
          ${buildEmailHeaderRow({ companyName: safeName, subtitle, logoSrc })}
          <tr>
            <td class="email-pad" bgcolor="#11131c" style="background-color: #11131c; padding: 36px 32px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 15px; line-height: 1.65; color: #e5e7eb;">
              ${bodyHtml}
            </td>
          </tr>
          <tr>
            <td align="center" bgcolor="#0b0c12" style="background-color: #0b0c12; padding: 24px 32px; text-align: center; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 12px; color: #9ca3af; border-top: 1px solid #262938;">
              ${safeFooterNote}
              <p style="margin: 0; color: #6b7280; font-size: 12px;">&copy; ${new Date().getFullYear()} ${escapeHtml(safeName)}. All rights reserved.</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

module.exports = {
  escapeHtml,
  resolveEmailLogo,
  buildEmailHeaderRow,
  buildBrandedEmailHtml
};
