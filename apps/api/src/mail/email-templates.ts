import { webBaseUrl } from './mailer';

/** Escapes user-controlled text for safe HTML interpolation. */
export function escapeHtml(s: any): string {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] as string));
}

export type EmailLayoutInput = {
  eyebrow: string;
  heading: string;
  paragraphs: string[];
  cta?: { label: string; url: string };
  footnote?: string;
  tone?: 'default' | 'gold' | 'danger';
};

/**
 * DSA MONSTER branded e-mail shell (responsive, table-based, inline CSS for e-mail clients).
 * Returns both HTML and a plain-text alternative built from the same content.
 */
export function emailLayout(input: EmailLayoutInput): { html: string; text: string } {
  const accent = input.tone === 'gold' ? '#FFC24D' : input.tone === 'danger' ? '#FF6B6B' : '#B44CFF';
  const web = webBaseUrl();
  const logo = `${web}/brand/dsa-monster-logo-256.webp`;
  const preheader = escapeHtml(input.paragraphs[0] || input.heading).slice(0, 140);

  const paragraphsHtml = input.paragraphs.map((p) => `<p style="margin:0 0 12px 0;font-size:14px;line-height:22px;color:#CBBBE3;">${escapeHtml(p)}</p>`).join('');
  const ctaHtml = input.cta
    ? `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:20px 0 6px 0;"><tr><td bgcolor="${accent}" style="border-radius:10px;"><a href="${escapeHtml(input.cta.url)}" target="_blank" style="display:inline-block;padding:12px 22px;font-family:Arial,Helvetica,sans-serif;font-size:14px;font-weight:bold;color:#0b0614;text-decoration:none;border-radius:10px;">${escapeHtml(input.cta.label)}</a></td></tr></table>
       <p style="margin:0 0 14px 0;font-size:12px;line-height:18px;color:#8B7BA8;word-break:break-all;">Or paste this link into your browser:<br/><a href="${escapeHtml(input.cta.url)}" style="color:#8FB8FF;">${escapeHtml(input.cta.url)}</a></p>`
    : '';

  const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/><meta name="color-scheme" content="dark light"/><title>${escapeHtml(input.eyebrow)}</title></head>
<body style="margin:0;padding:0;background-color:#070510;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all;">${preheader}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#070510" style="background-color:#070510;padding:28px 12px;">
 <tr><td align="center">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px;width:100%;">
   <tr><td align="center" style="padding-bottom:18px;">
     <img src="${escapeHtml(logo)}" width="56" height="56" alt="DSA MONSTER" style="display:block;border:0;outline:none;"/>
     <div style="margin-top:8px;font-family:Arial,Helvetica,sans-serif;font-size:12px;font-weight:bold;letter-spacing:4px;color:#FFC24D;">DSA MONSTER</div>
     <div style="margin-top:3px;font-family:Arial,Helvetica,sans-serif;font-size:9px;letter-spacing:2px;color:#8B7BA8;">CODE. PRACTICE. CONQUER.</div>
   </td></tr>
   <tr><td bgcolor="#100A1E" style="background-color:#100A1E;border:1px solid #2A1B45;border-radius:18px;padding:30px 26px;">
     <div style="font-family:Arial,Helvetica,sans-serif;font-size:10px;font-weight:bold;letter-spacing:3px;color:${accent};margin-bottom:10px;">${escapeHtml(input.eyebrow)}</div>
     <h1 style="margin:0 0 14px 0;font-family:Arial,Helvetica,sans-serif;font-size:22px;line-height:29px;color:#F4ECFF;">${escapeHtml(input.heading)}</h1>
     ${paragraphsHtml}${ctaHtml}
     ${input.footnote ? `<p style="margin:14px 0 0 0;font-size:12px;line-height:18px;color:#8B7BA8;border-top:1px solid #2A1B45;padding-top:14px;">${escapeHtml(input.footnote)}</p>` : ''}
   </td></tr>
   <tr><td align="center" style="padding-top:16px;font-family:Arial,Helvetica,sans-serif;font-size:11px;line-height:17px;color:#8B7BA8;">
     Sent by DSA MONSTER · Code. Practice. Conquer.<br/>This is an automated message — please do not reply with passwords or codes.
   </td></tr>
  </table>
 </td></tr>
</table>
</body></html>`;

  const text = [
    'DSA MONSTER — Code. Practice. Conquer.',
    '',
    input.eyebrow,
    input.heading,
    '',
    ...input.paragraphs,
    ...(input.cta ? ['', `${input.cta.label}: ${input.cta.url}`] : []),
    ...(input.footnote ? ['', input.footnote] : []),
    '',
    'Sent by DSA MONSTER. This is an automated message — never share passwords or codes.',
  ].join('\n');

  return { html, text };
}

// ── templates ────────────────────────────────────────────────────────────────────────────────────

export function verifyEmailTemplate(input: { name: string; url: string; expiresMinutes: number }) {
  const hours = Math.round(input.expiresMinutes / 60);
  const body = emailLayout({
    eyebrow: 'EMAIL VERIFICATION',
    heading: `Confirm your email, ${input.name || 'Monster'}`,
    paragraphs: [
      'Welcome to DSA MONSTER! Confirm this email address to finish securing your student account.',
      'Click the button below. The link works once and expires shortly, so use it soon.',
    ],
    cta: { label: 'Verify my email', url: input.url },
    footnote: `This link is single-use and expires in ${hours} hour${hours === 1 ? '' : 's'}. If you did not create a DSA MONSTER account, you can ignore this email.`,
  });
  return { subject: 'Verify your DSA MONSTER email address', ...body };
}

export function passwordResetTemplate(input: { name: string; url: string; expiresMinutes: number }) {
  const body = emailLayout({
    eyebrow: 'PASSWORD RESET',
    heading: 'Choose a new password',
    paragraphs: [
      `Hi ${input.name || 'Monster'}, we received a request to reset the password of your DSA MONSTER account.`,
      'Click the button below to set a new password. You will be asked to sign in again afterwards.',
    ],
    cta: { label: 'Reset my password', url: input.url },
    footnote: `This link is single-use and expires in ${input.expiresMinutes} minutes. If you did not ask for a reset, ignore this email — your password stays exactly as it is.`,
  });
  return { subject: 'Reset your DSA MONSTER password', ...body };
}

export function securityNoticeTemplate(input: { name: string; event: string; detail: string; when: Date; resetUrl: string }) {
  const body = emailLayout({
    eyebrow: 'SECURITY NOTICE',
    heading: 'Security update on your account',
    paragraphs: [
      `Hi ${input.name || 'Monster'}, ${input.event}.`,
      input.detail,
      `When: ${input.when.toISOString().replace('T', ' ').slice(0, 19)} UTC`,
      'If this was you, no action is needed. If it was not you, reset your password immediately and contact your administrator.',
    ],
    cta: { label: 'Secure my account', url: input.resetUrl },
    footnote: 'DSA MONSTER will never ask you for your password by email.',
    tone: 'danger',
  });
  return { subject: `Security notice: ${input.event}`, ...body };
}
