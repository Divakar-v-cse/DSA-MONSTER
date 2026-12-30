export class ApiError extends Error {
  status: number;
  code?: string;
  payload?: any;
  constructor(message: string, status: number, code?: string, payload?: any) {
    super(message);
    this.status = status;
    this.code = code;
    this.payload = payload;
    this.name = 'ApiError';
  }
}

type Options = Omit<RequestInit, 'body'> & { body?: any };

export async function api<T = any>(path: string, options: Options = {}): Promise<T> {
  const { body, headers, ...rest } = options;
  let res: Response;
  try {
    res = await fetch(`/api/v1${path}`, {
      ...rest,
      credentials: 'include',
      headers: {
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...(headers || {}),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError('Cannot reach the DSA MONSTER server. Check that the API is running on port 4000.', 0);
  }

  const text = await res.text();
  let data: any = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = { message: text };
  }

  if (!res.ok) {
    const raw = data?.message;
    const message = Array.isArray(raw) ? raw.join('. ') : raw || `Request failed (${res.status})`;
    if (res.status === 401 && typeof window !== 'undefined' && !path.startsWith('/auth/')) {
      window.dispatchEvent(new CustomEvent('dsa:unauthorized'));
    }
    throw new ApiError(message, res.status, typeof data?.code === 'string' ? data.code : undefined, data);
  }
  return data as T;
}

export const get = <T = any>(path: string) => api<T>(path, { method: 'GET' });
export const post = <T = any>(path: string, body?: any) => api<T>(path, { method: 'POST', body });
export const patch = <T = any>(path: string, body?: any) => api<T>(path, { method: 'PATCH', body });
export const del = <T = any>(path: string) => api<T>(path, { method: 'DELETE' });
