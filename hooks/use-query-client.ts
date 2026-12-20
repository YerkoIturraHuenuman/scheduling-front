'use client';

import { QueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { ApiError } from '@/services/http-client';

/** Un cliente por sesión de navegador. Las lecturas se reintentan, salvo errores del pedido (4xx). */
export function useQueryClientInstance(): QueryClient {
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 15_000,
            refetchOnWindowFocus: false,
            retry: (intentos, error) => !(error instanceof ApiError && error.status >= 400 && error.status < 500) && intentos < 2,
          },
          mutations: { retry: false },
        },
      }),
  );
  return client;
}
