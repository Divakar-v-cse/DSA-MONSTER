/**
 * Optional certificate e-mail delivery (SMTP). Nothing is hardcoded: credentials come from env only and
 * when SMTP_HOST / SMTP_FROM are missing the mailer reports "not configured" so issuance never depends on it.
 *
 *   SMTP_HOST, SMTP_PORT (default 587), SMTP_SECURE ("true" for 465), SMTP_USER, SMTP_PASS, SMTP_FROM
 */
// eslint-disable-next-line @typescript-eslint/no-var-requires
const nodemailer: any = require('nodemailer');

export type SmtpConfig = { host: string; port: number; secure: boolean; user?: string; pass?: string; from: string };

export function smtpConfigFromEnv(env: NodeJS.ProcessEnv = process.env): SmtpConfig | null {
  const host = (env.SMTP_HOST || '').trim();
  const from = (env.SMTP_FROM || '').trim();
  if (!host || !from) return null;
  const port = Number(env.SMTP_PORT || 587);
  const secure = env.SMTP_SECURE ? env.SMTP_SECURE === 'true' : port === 465;
  return { host, port, secure, user: env.SMTP_USER || undefined, pass: env.SMTP_PASS || undefined, from };
}

export type CertificateMailInput = {
  to: string;
  name: string;
  courseTitle: string;
  code: string;
  verifyUrl: string;
  scorePercent: number;
  issuedAt: Date;
  pdf: Buffer;
};

export function renderCertificateEmail(m: CertificateMailInput): { subject: string; text: string; html: string } {
  const subject = `Your DSA MONSTER certificate ${m.code} - ${m.courseTitle}`;
  const issued = m.issuedAt.toISOString().slice(0, 10);
  const text = [
    `Hi ${m.name || 'Monster'},`,
    '',
    `Congratulations! You passed the final examination for "${m.courseTitle}" with ${m.scorePercent}%.`,
    `Certificate ID: ${m.code}`,
    `Issued on: ${issued}`,
    `Verify anytime: ${m.verifyUrl}`,
    '',
    'Your PDF certificate is attached. Code. Practice. Conquer.',
    '— DSA MONSTER',
  ].join('\n');
  const html = `<div style="background:#070510;color:#F4ECFF;font-family:Segoe UI,Arial,sans-serif;padding:28px;border-radius:16px">
  <p style="margin:0;font-size:11px;letter-spacing:3px;color:#FFC24D">DSA MONSTER · CERTIFICATE ISSUED</p>
  <h1 style="margin:10px 0 4px;font-size:24px;color:#FFC24D">Congratulations, ${escapeHtml(m.name || 'Monster')}!</h1>
  <p style="margin:0 0 14px;color:#B9A8D6">You passed the final examination for <b style="color:#F4ECFF">${escapeHtml(m.courseTitle)}</b> with <b style="color:#F4ECFF">${m.scorePercent}%</b>.</p>
  <p style="margin:0;font-family:Consolas,monospace;color:#8FB8FF">${escapeHtml(m.code)}</p>
  <p style="margin:6px 0 18px;color:#B9A8D6">Issued ${issued} · Your PDF certificate is attached.</p>
  <a href="${escapeHtml(m.verifyUrl)}" style="display:inline-block;background:#B44CFF;color:#0b0614;font-weight:700;padding:10px 18px;border-radius:10px;text-decoration:none">Verify certificate</a>
  <p style="margin:18px 0 0;font-size:12px;color:#8B7BA8">Code. Practice. Conquer. — DSA MONSTER</p>
</div>`;
  return { subject, text, html };
}

function escapeHtml(s: string): string {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] as string));
}

/** Sends the certificate e-mail. Throws when SMTP is not configured or the server rejects the message. */
export async function sendCertificateMail(cfg: SmtpConfig, m: CertificateMailInput): Promise<{ messageId: string }> {
  const { subject, text, html } = renderCertificateEmail(m);
  const transport = nodemailer.createTransport({
    host: cfg.host,
    port: cfg.port,
    secure: cfg.secure,
    auth: cfg.user ? { user: cfg.user, pass: cfg.pass } : undefined,
    connectionTimeout: 10000,
    greetingTimeout: 8000,
    socketTimeout: 15000,
  });
  try {
    const info = await transport.sendMail({
      from: cfg.from,
      to: m.to,
      subject,
      text,
      html,
      attachments: [{ filename: `DSA-MONSTER-Certificate-${m.code}.pdf`, content: m.pdf, contentType: 'application/pdf' }],
    });
    return { messageId: String(info?.messageId || '') };
  } finally {
    try { transport.close(); } catch { /* ignore */ }
  }
}
