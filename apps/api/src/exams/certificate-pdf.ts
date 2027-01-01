import { existsSync } from 'fs';
import { join } from 'path';

// pdfkit / qrcode ship without types that resolve cleanly under this tsconfig — require them untyped.
// eslint-disable-next-line @typescript-eslint/no-var-requires
const PDFDocument: any = require('pdfkit');
// eslint-disable-next-line @typescript-eslint/no-var-requires
const QRCode: any = require('qrcode');

export type CertificatePdfInput = {
  recipientName: string;
  courseTitle: string;
  code: string;
  issuedAt: Date;
  scorePercent: number;
  type: string; // TRACK | DSA
  languageKey?: string | null;
  verifyUrl: string;
};

const W = 841.89;
const H = 595.28;
const PURPLE = '#B44CFF';
const BLUE = '#3D8BFF';
const GOLD = '#FFC24D';
const IVORY = '#F4ECFF';
const MUTED = '#B9A8D6';
const BG = '#070510';

function logoPath(): string | null {
  const candidates = [
    join(__dirname, '..', '..', 'assets', 'brand', 'dsa-monster-logo.png'),
    join(process.cwd(), 'assets', 'brand', 'dsa-monster-logo.png'),
    join(process.cwd(), '..', 'web', 'public', 'brand', 'dsa-monster-logo.png'),
  ];
  return candidates.find((p) => existsSync(p)) ?? null;
}

/** Renders the official DSA MONSTER completion certificate (A4 landscape) and resolves to the PDF bytes. */
export async function renderCertificatePdf(input: CertificatePdfInput): Promise<Buffer> {
  const qrPng: Buffer = await QRCode.toBuffer(input.verifyUrl, {
    type: 'png',
    errorCorrectionLevel: 'M',
    margin: 1,
    width: 360,
    color: { dark: '#0A0616', light: '#FFFFFF' },
  });

  return new Promise<Buffer>((resolve, reject) => {
    try {
      const doc = new PDFDocument({ size: 'A4', layout: 'landscape', margin: 0, info: { Title: `DSA MONSTER Certificate ${input.code}`, Author: 'DSA MONSTER' } });
      const chunks: Buffer[] = [];
      doc.on('data', (c: Buffer) => chunks.push(c));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      // background
      doc.rect(0, 0, W, H).fill(BG);
      // neon glows (kept subtle)
      doc.save();
      doc.fillOpacity(0.2);
      doc.circle(70, 40, 210).fill(PURPLE);
      doc.circle(W - 40, H - 30, 230).fill(BLUE);
      doc.fillOpacity(1);
      doc.restore();
      // darkening wash so the centre stays readable
      doc.save();
      doc.fillOpacity(0.55);
      doc.rect(0, 0, W, H).fill(BG);
      doc.restore();

      // gold frame (double line)
      doc.lineWidth(1.4).roundedRect(22, 22, W - 44, H - 44, 6).stroke(GOLD);
      doc.lineWidth(0.5).roundedRect(30, 30, W - 60, H - 60, 4).stroke('#FFC24D88');

      const center = (text: string, y: number, font: string, size: number, color: string, spacing = 0) => {
        doc.font(font).fontSize(size).fillColor(color);
        const opts: any = { lineBreak: false };
        if (spacing) { opts.characterSpacing = spacing; }
        const w = doc.widthOfString(text, opts);
        doc.text(text, (W - w) / 2, y, opts);
      };

      // logo
      const logo = logoPath();
      if (logo) doc.image(logo, W / 2 - 40, 38, { width: 80, height: 80 });

      center('DSA MONSTER', 124, 'Helvetica-Bold', 12, GOLD, 5);
      center('CODE. PRACTICE. CONQUER.', 142, 'Helvetica', 7.5, MUTED, 2.5);

      // eyebrow
      const eyebrow = input.type === 'DSA' ? 'FINAL DSA EXAMINATION' : `PROGRAMMING TRACK  ·  ${String(input.languageKey || '').toUpperCase()}`;
      center(eyebrow, 176, 'Helvetica-Bold', 8.5, PURPLE, 3.2);

      center('CERTIFICATE OF COMPLETION', 194, 'Helvetica-Bold', 30, IVORY, 1.2);

      // recipient
      const name = input.recipientName.trim() || 'DSA MONSTER Student';
      const nameSize = name.length > 26 ? 26 : 38;
      center(name, 250, 'Helvetica-Bold', nameSize, GOLD);
      doc.lineWidth(1).moveTo(W / 2 - 190, 306).lineTo(W / 2 + 190, 306).stroke('#FFC24D66');

      center('has successfully completed all required lessons, mastery assessments and practice', 320, 'Helvetica', 10.5, MUTED);
      center('and has passed the final examination of', 336, 'Helvetica', 10.5, MUTED);
      center(input.courseTitle, 358, 'Helvetica-Bold', 20, '#8FB8FF');

      const issued = input.issuedAt.toISOString().slice(0, 10);
      center(`Final score ${input.scorePercent}%   ·   Issued ${issued}   ·   Certificate ID ${input.code}`, 402, 'Helvetica', 9.5, IVORY);
      center(input.verifyUrl, 418, 'Helvetica', 8.5, MUTED);

      // QR bottom-right
      const qrSize = 92;
      const qx = W - 62 - qrSize;
      const qy = H - 62 - qrSize;
      doc.roundedRect(qx - 6, qy - 6, qrSize + 12, qrSize + 12, 4).fill('#FFFFFF');
      doc.image(qrPng, qx, qy, { width: qrSize, height: qrSize });
      doc.font('Helvetica').fontSize(7).fillColor(MUTED);
      const cap = 'Scan to verify';
      doc.text(cap, qx - 6, qy + qrSize + 8, { width: qrSize + 12, align: 'center' });

      // signature block bottom-left
      doc.lineWidth(0.8).moveTo(78, H - 84).lineTo(268, H - 84).stroke('#FFC24D88');
      doc.font('Helvetica-Bold').fontSize(9.5).fillColor(IVORY).text('DSA MONSTER Examination Board', 78, H - 76);
      doc.font('Helvetica').fontSize(7.5).fillColor(MUTED).text('Verified digital certificate · dsa-monster', 78, H - 63);

      // footer centre
      doc.font('Helvetica').fontSize(7).fillColor('#8B7BA8');
      const foot = `Verify authenticity at ${input.verifyUrl}`;
      const fw = doc.widthOfString(foot);
      doc.text(foot, (W - fw) / 2, H - 50, { lineBreak: false });

      doc.end();
    } catch (e) {
      reject(e);
    }
  });
}
