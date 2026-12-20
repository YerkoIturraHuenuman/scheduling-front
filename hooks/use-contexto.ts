'use client';

import { useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { obtenerContexto } from '@/services/catalogos.service';
import { useSession } from './use-session';

/**
 * Catálogos y usuario activo. Es la base de todas las pantallas:
 * ninguna consulta nada hasta saber el centro, la fecha de hoy y quién actúa.
 */
export function useContexto() {
  const [hidratado, setHidratado] = useState(false);
  const { usuarioId, elegirUsuario, salir } = useSession();

  useEffect(() => {
    // La sesión vive en localStorage: se lee tras montar para no desajustar el HTML del servidor.
    void Promise.resolve(useSession.persist.rehydrate()).then(() => setHidratado(true));
  }, []);

  const consulta = useQuery({
    queryKey: ['contexto'],
    queryFn: ({ signal }) => obtenerContexto(signal),
    staleTime: 60_000,
  });

  const contexto = consulta.data;
  const usuario = contexto?.usuarios.find((u) => u.id === usuarioId);
  const centro = contexto?.centros.find((c) => c.id === usuario?.centroId);

  return {
    contexto,
    usuarios: contexto?.usuarios ?? [],
    usuario,
    rol: usuario?.rol,
    centro,
    centroId: usuario?.centroId,
    hoy: contexto?.ahora.fecha,
    cargando: consulta.isPending || !hidratado,
    error: consulta.error,
    reintentar: () => void consulta.refetch(),
    elegirUsuario,
    salir,
  };
}
