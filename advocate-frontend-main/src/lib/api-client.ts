import type { ApiErrorBody } from '@/types/api';

/** Real backend by default. Set NEXT_PUBLIC_USE_MOCKS=true to run the UI without a backend. */
export const USE_MOCKS = process.env.NEXT_PUBLIC_USE_MOCKS === 'true';
// Must be absolute so Server Components can call it too.
export const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:4000/api/v1';

export class ApiError extends Error {
  constructor(public readonly body: ApiErrorBody) { super(body.message); }
  get status() { return this.body.statusCode; }
  get isNetwork() { return this.body.statusCode === 0; }
}

// Access token lives in memory only (never localStorage). The refresh token is an httpOnly cookie set by the backend.
let accessToken: string | null = null;
export const setAccessToken = (t: string | null) => { accessToken = t; };
export const mockDelay = (ms = 250) => new Promise<void>((r) => setTimeout(r, ms));

// Server Components run inside Docker and reach the API on the private network; browsers use the public URL.
const base = () => (typeof window === 'undefined' ? (process.env.INTERNAL_API_BASE_URL ?? API_BASE) : API_BASE);

const networkError = () => new ApiError({ statusCode: 0, error: 'NetworkError', message: 'Cannot reach the server. Please check your connection and try again.' });

async function rawFetch(url: string, init: RequestInit): Promise<Response> {
  try { return await fetch(url, init); } catch { throw networkError(); }
}

let refreshing: Promise<boolean> | null = null;
export async function refreshSession(): Promise<{ accessToken: string; user: unknown } | null> {
  const res = await rawFetch(`${API_BASE}/auth/refresh`, { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: '{}' });
  if (!res.ok) { setAccessToken(null); return null; }
  const data = (await res.json()) as { accessToken: string; user: unknown };
  setAccessToken(data.accessToken);
  return data;
}

export async function apiRequest<T>(path: string, init: RequestInit & { query?: Record<string, string | number | undefined> } = {}): Promise<T> {
  const { query, headers, ...rest } = init;
  const qs = query ? '?' + new URLSearchParams(Object.entries(query).filter(([, v]) => v !== undefined && v !== '').map(([k, v]) => [k, String(v)])).toString() : '';
  const isGet = !rest.method || rest.method === 'GET';
  const send = () => rawFetch(`${base()}${path}${qs}`, {
    ...rest, credentials: 'include',
    headers: { ...(rest.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }), ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}), ...(headers ?? {}) },
    ...(isGet && typeof window === 'undefined' ? ({ next: { revalidate: 10 } } as RequestInit) : {}),
  });

  let res = await send();
  if (res.status === 401 && typeof window !== 'undefined' && !path.startsWith('/auth/')) {
    refreshing ??= refreshSession().then((r) => !!r).finally(() => { refreshing = null; });
    if (await refreshing) res = await send();
  }
  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as ApiErrorBody | null;
    throw new ApiError(body ?? { statusCode: res.status, error: 'Error', message: res.statusText || 'Request failed' });
  }
  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

/** Turns any thrown value into a message that is safe to show a visitor. */
export function friendlyError(e: unknown, fallback = 'Something went wrong. Please try again.'): string {
  if (e instanceof ApiError) {
    if (e.isNetwork) return e.message;
    if (e.status === 429) return 'Too many attempts. Please wait a minute and try again.';
    if (e.status >= 500) return fallback;
    const d = e.body.details?._;
    return d?.[0] ?? e.message;
  }
  return fallback;
}

/** Turns an uploaded-image path like /uploads/x.jpg into a full URL on the API origin. */
export const assetUrl = (p?: string): string | undefined => (!p ? undefined : /^https?:/.test(p) ? p : `${API_BASE}${p}`);
