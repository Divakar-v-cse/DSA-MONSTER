import { LoggerService } from '@nestjs/common';
import { currentRequestId } from './request-context';

/**
 * Structured (JSON-lines) logger for the API.
 * Every line carries ts, level, context, msg and — when inside a request — requestId.
 * Sensitive values are redacted before they can reach stdout: passwords, PINs, tokens, secrets,
 * cookies/authorization headers and e-mail addresses.
 */
const SECRET_KEYS = /pass(word)?|pwd|pin|token|secret|authorization|cookie|apikey|api_key|otp|hash/i;
const EMAIL_KEYS = /^e?mail$/i;

export function maskEmail(v: string): string {
  const [local, domain] = String(v).split('@');
  if (!domain) return '[redacted]';
  return `${local.slice(0, 1)}***@${domain}`;
}

export function scrubText(text: string): string {
  return String(text)
    .replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, (m) => maskEmail(m))
    .replace(/\b[a-f0-9]{32,}\b/gi, '[redacted-token]')
    .replace(/(Bearer\s+)[A-Za-z0-9._-]+/gi, '$1[redacted]')
    .replace(/(dsa_(?:token|admin_session|admin_csrf)=)[^;\s]+/gi, '$1[redacted]');
}

export function redact(value: any, depth = 0): any {
  if (value === null || value === undefined) return value;
  if (depth > 4) return '[truncated]';
  if (typeof value === 'string') return scrubText(value).slice(0, 2000);
  if (typeof value === 'number' || typeof value === 'boolean') return value;
  if (value instanceof Date) return value.toISOString();
  if (Array.isArray(value)) return value.slice(0, 20).map((v) => redact(v, depth + 1));
  if (typeof value === 'object') {
    const out: Record<string, any> = {};
    for (const [k, v] of Object.entries(value)) {
      if (SECRET_KEYS.test(k)) out[k] = '[redacted]';
      else if (EMAIL_KEYS.test(k) && typeof v === 'string') out[k] = maskEmail(v);
      else out[k] = redact(v, depth + 1);
    }
    return out;
  }
  return String(value);
}

export class JsonLogger implements LoggerService {
  private write(level: string, context: string, message: any, meta?: any) {
    const line: Record<string, any> = { ts: new Date().toISOString(), level, context: context || 'App', msg: typeof message === 'string' ? scrubText(message) : redact(message) };
    const rid = currentRequestId();
    if (rid) line.requestId = rid;
    if (meta && typeof meta === 'object' && Object.keys(meta).length) Object.assign(line, redact(meta));
    const out = JSON.stringify(line);
    if (level === 'error' || level === 'fatal') process.stderr.write(out + '\n');
    else process.stdout.write(out + '\n');
  }
  log(message: any, context?: string) { this.write('info', context || '', message); }
  warn(message: any, context?: string) { this.write('warn', context || '', message); }
  debug(message: any, context?: string) { this.write('debug', context || '', message); }
  verbose(message: any, context?: string) { this.write('verbose', context || '', message); }
  fatal(message: any, context?: string) { this.write('fatal', context || '', message); }
  error(message: any, stackOrContext?: string, context?: string) {
    // Nest calls error(message, stack?, context?)
    const isStack = typeof stackOrContext === 'string' && /^\s+at\s/.test(stackOrContext);
    const ctx = isStack ? (context || '') : (stackOrContext || '');
    const meta: Record<string, any> = {};
    if (isStack && stackOrContext) meta.stack = String(stackOrContext).split('\n').slice(0, 12).join('\n');
    this.write('error', ctx, message, meta);
  }
}
