'use client';

import { useQuery } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import { useContexto } from '@/hooks/use-contexto';
import { sumarDias } from '@/utils/fechas';
import type { EstadoCita } from '@/utils/estados';
import { obtenerAgenda } from '../../../_services/agenda.service';
import { useCambiarEstado } from './use-cambiar-estado';
import { contarPorEstado, filtrarPorEstado, filtrarPorProfesional, opcionesProfesional } from '../../../_utils/agenda';

export function useAgendaPage() {
  const { centroId, hoy } = useContexto();
  const [fechaElegida, setFechaElegida] = useState<string | null>(null);
  const [profesionalId, setProfesionalId] = useState('todos');
  const [estado, setEstado] = useState<EstadoCita | null>(null);

  const cambio = useCambiarEstado();
  const fecha = fechaElegida ?? hoy ?? '';

  const consulta = useQuery({
    queryKey: ['agenda', centroId, fecha],
    queryFn: ({ signal }) => obtenerAgenda({ fecha, centroId: centroId! }, signal),
    enabled: Boolean(centroId && fecha),
    // El día se ve en pantalla toda la jornada: se refresca solo cada minuto
    refetchInterval: 60_000,
    placeholderData: (previa) => previa,
  });

  const datos = consulta.data;
  const delProfesional = useMemo(() => filtrarPorProfesional(datos?.boxes ?? [], profesionalId), [datos, profesionalId]);
  const boxes = useMemo(() => filtrarPorEstado(delProfesional, estado), [delProfesional, estado]);
  const conteo = useMemo(() => contarPorEstado(delProfesional), [delProfesional]);

  return {
    fecha,
    esHoy: fecha === hoy,
    irA: (f: string) => f && setFechaElegida(f),
    anterior: () => setFechaElegida(sumarDias(fecha, -1)),
    siguiente: () => setFechaElegida(sumarDias(fecha, 1)),
    hoy: () => setFechaElegida(null),
    profesionalId,
    setProfesionalId,
    opcionesProfesional: opcionesProfesional(datos?.boxes ?? []),
    estado,
    alternarEstado: (e: EstadoCita) => setEstado((actual) => (actual === e ? null : e)),
    conteo,
    totalDelProfesional: delProfesional.reduce((n, b) => n + b.citas.length, 0),
    boxes,
    sinFiltros: profesionalId === 'todos' && estado === null,
    limpiarFiltros: () => {
      setProfesionalId('todos');
      setEstado(null);
    },
    cuposAbiertos: datos?.cuposAbiertos ?? null,
    advertencias: datos?.advertencias ?? [],
    cambio,
    cargando: consulta.isPending,
    error: consulta.error,
    reintentar: () => void consulta.refetch(),
    actualizando: consulta.isFetching && !consulta.isPending,
  };
}
