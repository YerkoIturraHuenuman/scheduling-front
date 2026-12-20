const BASE_URL = process.env.NEXT_PUBLIC_BFF_URL ?? 'http://localhost:3003/api/v1';

/** Error de la API con la forma que entrega el BFF: { statusCode, code, message }. */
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

interface Opciones {
  method?: 'GET' | 'POST' | 'PATCH';
  query?: Query;
  body?: unknown;
  /** Quién actúa; el panel lo exige en x-usuario-id. */
  usuarioId?: string;
  signal?: AbortSignal;
}

const MENSAJES_RED = 'No pudimos conectar con el servidor. Revisa tu conexión e intenta de nuevo.';

function mensajeDe(cuerpo: unknown, status: number): string {
  const m = (cuerpo as { message?: string | string[] } | null)?.message;
  if (Array.isArray(m)) return m.join('. ');
  if (typeof m === 'string' && m) return m;
  return status >= 500 ? 'El servidor tuvo un problema. Intenta de nuevo en unos segundos.' : 'No se pudo completar la acción.';
}

export async function http<T>(path: string, { method = 'GET', query, body, usuarioId, signal }: Opciones = {}): Promise<T> {
  const url = new URL(`${BASE_URL.replace(/\/$/, '')}/${path.replace(/^\//, '')}`);
  for (const [k, v] of Object.entries(query ?? {})) {
    if (v !== undefined && v !== null && v !== '') url.searchParams.set(k, String(v));
  }
  const headers: Record<string, string> = { accept: 'application/json' };
  if (body !== undefined) headers['content-type'] = 'application/json';
  if (usuarioId) headers['x-usuario-id'] = usuarioId;

  let res: Response;
  try {
    res = await fetch(url, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined, signal });
  } catch (e) {
    if ((e as Error).name === 'AbortError') throw e;
    throw new ApiError(0, 'SIN_CONEXION', MENSAJES_RED);
  }

  const texto = await res.text();
  const cuerpo = texto ? safeJson(texto) : null;
  if (!res.ok) {
    const code = (cuerpo as { code?: string } | null)?.code ?? 'ERROR';
    throw new ApiError(res.status, code, mensajeDe(cuerpo, res.status));
  }
  return cuerpo as T;
}

function safeJson(texto: string): unknown {
  try {
    return JSON.parse(texto);
  } catch {
    return null;
  }
}
