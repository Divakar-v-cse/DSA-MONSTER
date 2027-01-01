import { randomBytes } from 'crypto';

export const EXAM_LANGS = ['python', 'javascript', 'cpp', 'c', 'java'] as const;

/** Output comparison: trim each line, drop trailing blank lines, normalise newlines. Case-sensitive. */
export const normText = (s: any): string =>
  String(s ?? '')
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((l) => l.trim())
    .join('\n')
    .replace(/\n+$/g, '')
    .trim();

/** Debug-fix comparison: whitespace-insensitive and case-insensitive token comparison. */
export const normToken = (s: any): string => normText(s).replace(/\s+/g, ' ').toLowerCase();

const CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // no 0/O/1/I/L to avoid transcription errors

/** Public certificate code: DSA-<year>-XXXXXXXX (uppercase, unambiguous alphabet, ~40 bits). */
export function makeCertificateCode(date = new Date()): string {
  const bytes = randomBytes(8);
  let out = '';
  for (let i = 0; i < 8; i++) out += CODE_ALPHABET[bytes[i] % CODE_ALPHABET.length];
  return `DSA-${date.getUTCFullYear()}-${out}`;
}

export const isCertificateCode = (code: string): boolean => /^DSA-\d{4}-[A-Z0-9]{8}$/.test(code);
