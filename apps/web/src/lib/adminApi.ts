/**
 * Client for the separate Admin Portal API (/api/v1/portal).
 *
 * The admin PIN is never stored in localStorage / sessionStorage / JavaScript: authentication lives in an
 * HttpOnly cookie set by the API. Only the CSRF token (double-submit, non-secret) is read from its cookie.
 */
export class AdminApiError extends Error {
  status: number;
  code?: string;
  payload?: any;
  constructor(message: string, status: number, code?: string, payload?: any) {
    super(message);
    this.name = 'AdminApiError';
    this.status = status;
    this.code = code;
    this.payload = payload;
  }
}

export function adminCsrf(): string {
  if (typeof document === 'undefined') return '';
  const m = document.cookie.match(/(?:^|;\s*)dsa_admin_csrf=([^;]+)/);
  return m ? decodeURIComponent(m[1]) : '';
}

type Options = { method?: string; body?: any };

export async function adminApi<T = any>(path: string, options: Options = {}): Promise<T> {
  const method = (options.method || 'GET').toUpperCase();
  let res: Response;
  try {
    res = await fetch(`/api/v1/portal${path}`, {
      method,
      credentials: 'include',
      headers: {
        ...(options.body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...(method !== 'GET' && method !== 'HEAD' ? { 'x-admin-csrf': adminCsrf() } : {}),
      },
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    });
  } catch {
    throw new AdminApiError('Cannot reach the DSA MONSTER API on port 4000.', 0);
  }
  const text = await res.text();
  let data: any = null;
  try { data = text ? JSON.parse(text) : null; } catch { data = { message: text }; }
  if (!res.ok) {
    const raw = data?.message;
    const message = Array.isArray(raw) ? raw.join('. ') : raw || `Request failed (${res.status})`;
    throw new AdminApiError(message, res.status, typeof data?.code === 'string' ? data.code : undefined, data);
  }
  return data as T;
}

export const adminGet = <T = any>(path: string) => adminApi<T>(path, {});
export const adminPost = <T = any>(path: string, body?: any) => adminApi<T>(path, { method: 'POST', body: body ?? {} });
export const adminPatch = <T = any>(path: string, body: any) => adminApi<T>(path, { method: 'PATCH', body });
export const adminPut = <T = any>(path: string, body: any) => adminApi<T>(path, { method: 'PUT', body });

/** Sends the browser to the admin login page preserving where the admin wanted to go. */
export function goAdminLogin(next?: string) {
  if (typeof window === 'undefined') return;
  const target = next || (window.location.pathname.startsWith('/admin/login') ? '' : window.location.pathname);
  window.location.replace('/admin/login' + (target && target !== '/admin/login' ? `?next=${encodeURIComponent(target)}` : ''));
}
