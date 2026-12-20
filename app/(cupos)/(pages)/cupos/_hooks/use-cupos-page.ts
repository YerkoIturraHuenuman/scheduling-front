'use client';

import { useQuery } from '@tanstack/react-query';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useMemo, useState } from 'react';
import { useContexto } from '@/hooks/use-contexto';
import { listarCupos, obtenerCandidatos, type FiltroEstadoCupo } from '../../../_services/cupos.service';
import { ordenarCupos } from '../../../_utils/cupos';
import { useOfertas } from './use-ofertas';

export function useCuposPage() {
  const { centroId } = useContexto();
  const router = useRouter();
  const ruta = usePathname();
  const parametros = useSearchParams();
  const [filtro, setFiltro] = useState<FiltroEstadoCupo>('abierto');

  // El cupo abierto vive en la URL: se puede compartir y el aviso de la agenda enlaza directo
  const parametro = Number(parametros.get('cupo'));
  const cupoId = Number.isInteger(parametro) && parametro > 0 ? parametro : null;

  const cupos = useQuery({
    queryKey: ['cupos', centroId, filtro],
    queryFn: ({ signal }) => listarCupos(centroId!, filtro, signal),
    enabled: Boolean(centroId),
    refetchInterval: 30_000,
  });

  const candidatos = useQuery({
    queryKey: ['cupos', 'candidatos', cupoId],
    queryFn: ({ signal }) => obtenerCandidatos(cupoId!, signal),
    enabled: cupoId !== null,
  });

  const ofertas = useOfertas(cupoId);
  const lista = useMemo(() => ordenarCupos(cupos.data ?? []), [cupos.data]);

  return {
    filtro,
    setFiltro: (f: string) => setFiltro(f as FiltroEstadoCupo),
    cupos: lista,
    cargando: cupos.isPending,
    error: cupos.error,
    reintentar: () => void cupos.refetch(),
    cupoId,
    abrir: (id: number) => router.replace(`${ruta}?cupo=${id}`, { scroll: false }),
    cerrar: () => router.replace(ruta, { scroll: false }),
    ofertas,
    candidatos: {
      datos: candidatos.data,
      cargando: candidatos.isPending && cupoId !== null,
      error: candidatos.error,
      reintentar: () => void candidatos.refetch(),
    },
  };
}
