/**
 * SMTP mailer shared by every DSA MONSTER e-mail (verification, password reset, certificate, security notice).
 * Credentials come ONLY from the environment — nothing is hardcoded. When SMTP_HOST / SMTP_FROM are missing
 * `smtpConfigFromEnv()` returns null and callers skip delivery.
 *
 *   SMTP_HOST, SMTP_PORT (default 587), SMTP_SECURE ("true" for implicit TLS on 465), SMTP_USER, SMTP_PASS, SMTP_FROM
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

/** Public web origin used in e-mail links (verification, reset, verification page). */
export function webBaseUrl(env: NodeJS.ProcessEnv = process.env): string {
  const raw = env.PUBLIC_WEB_URL || (env.WEB_ORIGIN || 'http://localhost:3000').split(',')[0];
  return raw.trim().replace(/\/+$/, '');
}

export type MailAttachment = { filename: string; content: Buffer; contentType?: string };
export type MailMessage = { to: string; subject: string; text: string; html: string; attachments?: MailAttachment[] };

/** Sends one HTML + plain-text message. Throws when SMTP rejects or is unreachable. */
export async function sendMail(cfg: SmtpConfig, msg: MailMessage): Promise<{ messageId: string }> {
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
      to: msg.to,
      subject: msg.subject,
      text: msg.text,
      html: msg.html,
      attachments: msg.attachments,
    });
    return { messageId: String(info?.messageId || '') };
  } finally {
    try { transport.close(); } catch { /* ignore */ }
  }
}
