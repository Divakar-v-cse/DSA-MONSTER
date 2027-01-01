import * as net from 'net';
import { renderCertificateEmail, sendCertificateMail, smtpConfigFromEnv } from '../apps/api/src/exams/certificate-mailer';

let pass = 0; const fails: string[] = [];
const check = (n: string, ok: boolean, x?: any) => { if (ok) pass++; else fails.push(n); console.log(`${ok ? 'PASS' : 'FAIL'}  ${n}${!ok && x !== undefined ? ' — ' + JSON.stringify(x).slice(0, 250) : ''}`); };

function mockSmtp(): Promise<{ port: number; received: string[]; close: () => void }> {
  const received: string[] = [];
  const server = net.createServer((sock) => {
    let inData = false; let buf = ''; let body = '';
    sock.write('220 localhost ESMTP DSA-MONSTER-TEST\r\n');
    sock.on('data', (chunk) => {
      buf += chunk.toString('utf8');
      let idx;
      while ((idx = buf.indexOf('\r\n')) >= 0) {
        const line = buf.slice(0, idx); buf = buf.slice(idx + 2);
        if (inData) {
          if (line === '.') { inData = false; received.push(body); body = ''; sock.write('250 OK queued\r\n'); }
          else body += line + '\n';
          continue;
        }
        const cmd = line.slice(0, 4).toUpperCase();
        if (cmd === 'EHLO' || cmd === 'HELO') sock.write('250 localhost\r\n');
        else if (cmd === 'MAIL' || cmd === 'RCPT') sock.write('250 OK\r\n');
        else if (cmd === 'DATA') { inData = true; sock.write('354 End data with <CR><LF>.<CR><LF>\r\n'); }
        else if (cmd === 'QUIT') { sock.write('221 Bye\r\n'); sock.end(); }
        else if (cmd === 'RSET' || cmd === 'NOOP') sock.write('250 OK\r\n');
        else sock.write('250 OK\r\n');
      }
    });
  });
  return new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve({ port: (server.address() as any).port, received, close: () => server.close() })));
}

(async () => {
  check('smtpConfigFromEnv returns null when SMTP_HOST/SMTP_FROM are missing', smtpConfigFromEnv({} as any) === null);
  const envCfg = smtpConfigFromEnv({ SMTP_HOST: 'smtp.example.test', SMTP_PORT: '465', SMTP_USER: 'u', SMTP_PASS: 'p', SMTP_FROM: 'DSA MONSTER <no-reply@example.test>' } as any);
  check('smtpConfigFromEnv reads host/port/secure/user/from from env (no hardcoded creds)', !!envCfg && envCfg.host === 'smtp.example.test' && envCfg.port === 465 && envCfg.secure === true && envCfg.user === 'u' && envCfg.from.includes('no-reply@example.test'), envCfg);

  const code = 'DSA-2027-EM4ILTST';
  const verifyUrl = `https://dsamonster.example/verify/${code}`;
  const input = { to: 'student@example.test', name: 'Test Student', courseTitle: 'Python Track Final Examination', code, verifyUrl, scorePercent: 91, issuedAt: new Date('2027-01-01T09:00:00Z'), pdf: Buffer.from('%PDF-1.4 mock certificate bytes') };
  const rendered = renderCertificateEmail(input);
  check('email subject + text carry the certificate code and verification URL', rendered.subject.includes(code) && rendered.text.includes(verifyUrl) && rendered.html.includes(verifyUrl) && rendered.text.includes('91%'), rendered.subject);

  const m = await mockSmtp();
  try {
    const r = await sendCertificateMail({ host: '127.0.0.1', port: m.port, secure: false, from: 'DSA MONSTER <no-reply@dsamonster.test>' }, input);
    check('sendCertificateMail delivers through SMTP and returns a message id', !!r.messageId, r);
    await new Promise((res) => setTimeout(res, 200));
    const msg = m.received.join('\n');
    check('mock SMTP server received exactly one message addressed to the student', m.received.length === 1 && /^To: student@example\.test/m.test(msg), m.received.length);
    const decoded = msg.replace(/=\r?\n/g, '').replace(/=([0-9A-F]{2})/g, (_: string, h: string) => String.fromCharCode(parseInt(h, 16)));
    check('delivered message contains the certificate code, verify link and PDF attachment', decoded.includes(code) && decoded.includes(verifyUrl) && decoded.includes('91%') && decoded.includes('Content-Type: application/pdf') && decoded.includes('DSA-MONSTER-Certificate-' + code + '.pdf'), decoded.slice(0, 200));
  } finally { m.close(); }

  let failed = false; let errMsg = '';
  try { await sendCertificateMail({ host: '127.0.0.1', port: 1, secure: false, from: 'x@y.test' }, input); } catch (e: any) { failed = true; errMsg = String(e?.message || e); }
  check('unreachable SMTP server rejects (so the service can record FAILED + lastError)', failed && errMsg.length > 0, errMsg.slice(0, 120));

  console.log(`\nCertificate email checks: ${pass} passed, ${fails.length} failed`);
  if (fails.length) process.exit(1);
})().catch((e) => { console.error('email check crashed:', e); process.exit(1); });
