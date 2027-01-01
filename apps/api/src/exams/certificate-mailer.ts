import { sendMail, smtpConfigFromEnv, SmtpConfig } from '../mail/mailer';
import { emailLayout } from '../mail/email-templates';

export { smtpConfigFromEnv };
export type { SmtpConfig };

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
  const issued = m.issuedAt.toISOString().slice(0, 10);
  const body = emailLayout({
    eyebrow: 'CERTIFICATE ISSUED',
    tone: 'gold',
    heading: `Congratulations, ${m.name || 'Monster'}!`,
    paragraphs: [
      `You passed the final examination for "${m.courseTitle}" with ${m.scorePercent}%.`,
      `Certificate ID: ${m.code} · Issued ${issued}`,
      'Your PDF certificate is attached to this email. Anyone can verify it with the link below.',
    ],
    cta: { label: 'Verify certificate', url: m.verifyUrl },
    footnote: 'Keep this email as your delivery record. Code. Practice. Conquer. — DSA MONSTER',
  });
  return { subject: `Your DSA MONSTER certificate ${m.code} - ${m.courseTitle}`, ...body };
}

/** Sends the certificate e-mail with the PDF attached. Throws when SMTP is not configured or rejects. */
export async function sendCertificateMail(cfg: SmtpConfig, m: CertificateMailInput): Promise<{ messageId: string }> {
  const rendered = renderCertificateEmail(m);
  return sendMail(cfg, {
    to: m.to,
    subject: rendered.subject,
    text: rendered.text,
    html: rendered.html,
    attachments: [{ filename: `DSA-MONSTER-Certificate-${m.code}.pdf`, content: m.pdf, contentType: 'application/pdf' }],
  });
}
