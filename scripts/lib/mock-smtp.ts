/**
 * Minimal in-process SMTP server for tests. Captures raw messages and can be told to reject DATA
 * for specific recipients (temporary 451 failure) so retry / dead-letter paths can be exercised.
 * No TLS — only ever bound to 127.0.0.1 in tests.
 */
import * as net from 'net';

export type MockSmtp = {
  port: number;
  mails: string[];
  failFor: Set<string>;
  /** Fail the next N DATA attempts for a recipient (then accept). */
  failCount: Map<string, number>;
  close: () => void;
  mailsTo: (to: string) => string[];
};

export function startMockSmtp(port: number): Promise<MockSmtp> {
  const mails: string[] = [];
  const failFor = new Set<string>();
  const failCount = new Map<string, number>();
  const server = net.createServer((sock) => {
    let inData = false;
    let buf = '';
    let body = '';
    let rcpt = '';
    sock.write('220 localhost ESMTP DSA-MONSTER-TEST\r\n');
    sock.on('data', (chunk) => {
      buf += chunk.toString('utf8');
      let idx: number;
      while ((idx = buf.indexOf('\r\n')) >= 0) {
        const line = buf.slice(0, idx);
        buf = buf.slice(idx + 2);
        if (inData) {
          if (line === '.') {
            inData = false;
            const rc = rcpt.toLowerCase();
            const left = failCount.get(rc) ?? 0;
            if (left > 0) failCount.set(rc, left - 1);
            if (failFor.has(rc) || left > 0) {
              sock.write('451 4.3.0 Temporary local problem, try again later\r\n');
            } else {
              mails.push(body);
              sock.write('250 OK queued\r\n');
            }
            body = '';
          } else {
            body += line + '\n';
          }
          continue;
        }
        const cmd = line.slice(0, 4).toUpperCase();
        if (cmd === 'RCPT') {
          const m = /<([^>]+)>/.exec(line);
          rcpt = m ? m[1] : '';
          sock.write('250 OK\r\n');
        } else if (cmd === 'DATA') {
          inData = true;
          sock.write('354 End data\r\n');
        } else if (cmd === 'QUIT') {
          sock.write('221 Bye\r\n');
          sock.end();
        } else if (cmd === 'EHLO' || cmd === 'HELO') {
          sock.write('250-localhost\r\n250 OK\r\n');
        } else {
          sock.write('250 OK\r\n');
        }
      }
    });
    sock.on('error', () => undefined);
  });
  return new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(port, '127.0.0.1', () => {
      resolve({
        port,
        mails,
        failFor,
        failCount,
        close: () => server.close(),
        mailsTo: (to: string) => mails.filter((m) => new RegExp('^To: ' + to.replace(/[.+]/g, (c) => '\\' + c) + '\\s*$', 'mi').test(m)),
      });
    });
  });
}

/** Decodes quoted-printable soft breaks / hex escapes so tokens and URLs can be read from raw mail. */
export function decodeMail(raw: string): string {
  return raw.replace(/=\r?\n/g, '').replace(/=([0-9A-Fa-f]{2})/g, (_: string, h: string) => String.fromCharCode(parseInt(h, 16)));
}
