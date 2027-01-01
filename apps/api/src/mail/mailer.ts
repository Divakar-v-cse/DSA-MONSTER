/**
 * SMTP mailer shared by every DSA MONSTER e-mail (verification, password reset, certificate, security notice).
 * Credentials come ONLY from the environment — nothing is hardcoded. When SMTP_HOST / SMTP_FROM are missing
 * `smtpConfigFromEnv()` returns null and callers skip delivery.
 *
 *   SMTP_HOST, SMTP_PORT (default 587), SMTP_SECURE ("true" for implicit TLS on 465), SMTP_USER, SMTP_PASS, SMTP_FROM
 */
// eslint-disable-next-line @typescript-eslint/no-var-requires
const nodemailer: any = require('nodemailer');

export type SmtpConfig = { host: string; port: number; secure: boolean; user?: string; pass?: string; from: string; requireTls: boolean; rejectUnauthorized: boolean; servername?: string };

export function smtpConfigFromEnv(env: NodeJS.ProcessEnv = process.env): SmtpConfig | null {
  const host = (env.SMTP_HOST || '').trim();
  const from = (env.SMTP_FROM || '').trim();
  if (!host || !from) return null;
  const port = Number(env.SMTP_PORT || 587);
  const secure = env.SMTP_SECURE ? env.SMTP_SECURE === 'true' : port === 465;
  // STARTTLS on the classic submission ports is requested by default; SMTP_REQUIRE_TLS=true makes the
  // handshake mandatory (the message is never sent in clear text). Certificate validation stays ON
  // unless the operator explicitly opts out for a private relay (SMTP_TLS_REJECT_UNAUTHORIZED=false).
  const requireTls = env.SMTP_REQUIRE_TLS ? env.SMTP_REQUIRE_TLS === 'true' : port === 587;
  const rejectUnauthorized = env.SMTP_TLS_REJECT_UNAUTHORIZED !== 'false';
  return { host, port, secure, user: env.SMTP_USER || undefined, pass: env.SMTP_PASS || undefined, from, requireTls, rejectUnauthorized, servername: env.SMTP_TLS_SERVERNAME || undefined };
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
    requireTLS: cfg.requireTls,
    auth: cfg.user ? { user: cfg.user, pass: cfg.pass } : undefined,
    tls: { rejectUnauthorized: cfg.rejectUnauthorized, servername: cfg.servername || cfg.host },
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


/**
 * Delivery health check: opens a real SMTP connection, performs STARTTLS/auth as configured and runs
 * the SMTP NOOP. Never sends a message and never throws — returns a structured verdict for /health/ready
 * and the admin system check.
 */
export async function verifySmtp(cfg: SmtpConfig): Promise<{ ok: boolean; host: string; port: number; secure: boolean; requireTls: boolean; error?: string; latencyMs?: number }> {
  const started = Date.now();
  const base = { host: cfg.host, port: cfg.port, secure: cfg.secure, requireTls: cfg.requireTls };
  const transport = nodemailer.createTransport({
    host: cfg.host,
    port: cfg.port,
    secure: cfg.secure,
    requireTLS: cfg.requireTls,
    auth: cfg.user ? { user: cfg.user, pass: cfg.pass } : undefined,
    tls: { rejectUnauthorized: cfg.rejectUnauthorized, servername: cfg.servername || cfg.host },
    connectionTimeout: 8000,
    greetingTimeout: 6000,
    socketTimeout: 8000,
  });
  try {
    await transport.verify();
    return { ok: true, ...base, latencyMs: Date.now() - started };
  } catch (e: any) {
    return { ok: false, ...base, error: String(e?.message || e).slice(0, 200), latencyMs: Date.now() - started };
  } finally {
    try { transport.close(); } catch { /* ignore */ }
  }
}
