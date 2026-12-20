import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import * as Tooltip from '@radix-ui/react-tooltip';
import { render } from '@testing-library/react';
import type { ReactElement } from 'react';

/** Renderiza con los proveedores reales de la app, sin reintentos para que los errores se vean al tiro. */
export function renderConProveedores(ui: ReactElement) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <Tooltip.Provider>{ui}</Tooltip.Provider>
    </QueryClientProvider>,
  );
}

/** Responde por ruta: devuelve el primer manejador cuya clave está contenida en la URL pedida. */
export function simularBff(rutas: Record<string, (init?: RequestInit) => { status?: number; body: unknown }>) {
  const llamadas: Array<{ url: string; init?: RequestInit }> = [];
  globalThis.fetch = (async (url: URL | string, init?: RequestInit) => {
    const u = String(url);
    llamadas.push({ url: u, init });
    const clave = Object.keys(rutas).find((k) => u.includes(k));
    if (!clave) return new Response(JSON.stringify({ code: 'NO_MOCK', message: u }), { status: 404 });
    const { status = 200, body } = rutas[clave](init);
    return new Response(JSON.stringify(body), { status });
  }) as typeof fetch;
  return llamadas;
}
