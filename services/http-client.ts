import { BASE_URL, NETWORK_ERROR_MESSAGE } from '../constants/http-client.constants';
import { getAuthToken, notifyUnauthorized } from '@/utils/auth-token';

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

type Query = Record<string, string | number | boolean | undefined | null>;

interface Options {
  method?: 'GET' | 'POST' | 'PATCH';
  query?: Query;
  body?: unknown;
  signal?: AbortSignal;
}

function message(body: unknown, status: number): string {
  const m = (body as { message?: string | string[] } | null)?.message;
  if (Array.isArray(m)) return m.join('. ');
  if (typeof m === 'string' && m) return m;
  return status >= 500 ? 'Tuvimos un problema de nuestro lado. Intenta de nuevo en unos segundos.' : 'No se pudo completar la acción.';
}

export function resolveUrl(path: string): URL {
  const base = BASE_URL.startsWith('/') ? `${window.location.origin}${BASE_URL}` : BASE_URL;
  return new URL(`${base.replace(/\/$/, '')}/${path.replace(/^\//, '')}`);
}

export async function http<T>(path: string, { method = 'GET', query, body, signal }: Options = {}): Promise<T> {
  const url = resolveUrl(path);
  for (const [k, v] of Object.entries(query ?? {})) {
    if (v !== undefined && v !== null && v !== '') url.searchParams.set(k, String(v));
  }
  const headers: Record<string, string> = { accept: 'application/json' };
  if (body !== undefined) headers['content-type'] = 'application/json';
  const token = getAuthToken();
  if (token) headers.authorization = `Bearer ${token}`;

  let res: Response;
  try {
    res = await fetch(url, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined, signal });
  } catch (e) {
    if ((e as Error).name === 'AbortError') throw e;
    throw new ApiError(0, 'NO_CONNECTION', NETWORK_ERROR_MESSAGE);
  }

  const text = await res.text();
  const payload = text ? safeJson(text) : null;
  if (!res.ok) {
    if (res.status === 401 && token) notifyUnauthorized();
    const code = (payload as { code?: string } | null)?.code ?? 'ERROR';
    throw new ApiError(res.status, code, message(payload, res.status));
  }
  return payload as T;
}

function safeJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}
