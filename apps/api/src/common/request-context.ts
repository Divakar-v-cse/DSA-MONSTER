import { AsyncLocalStorage } from 'async_hooks';
import { randomUUID } from 'crypto';

export type RequestStore = { requestId: string; userId?: string };
export const requestContext = new AsyncLocalStorage<RequestStore>();
export const currentRequestId = (): string | undefined => requestContext.getStore()?.requestId;

/** Express middleware: assigns/propagates x-request-id, echoes it on the response and logs one line per request. */
export function requestIdMiddleware(req: any, res: any, next: () => void) {
  const incoming = String(req.headers['x-request-id'] || '').slice(0, 64).replace(/[^\w.-]/g, '');
  const requestId = incoming.length >= 8 ? incoming : randomUUID();
  req.requestId = requestId;
  res.setHeader('x-request-id', requestId);
  const started = Date.now();
  res.on('finish', () => {
    try {
      const store = requestContext.getStore();
      const line = {
        ts: new Date().toISOString(), level: 'info', context: 'HTTP', requestId,
        msg: 'request', method: req.method, path: String(req.originalUrl || req.url || '').split('?')[0],
        status: res.statusCode, durationMs: Date.now() - started,
        ...(store?.userId ? { userId: store.userId } : {}),
      };
      process.stdout.write(JSON.stringify(line) + '\n');
    } catch { /* logging must never break a request */ }
  });
  requestContext.run({ requestId }, () => next());
}
