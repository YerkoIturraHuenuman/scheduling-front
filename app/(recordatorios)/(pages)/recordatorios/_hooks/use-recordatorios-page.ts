'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { toast } from 'sonner';
import { useContexto } from '@/hooks/use-contexto';
import { ApiError } from '@/services/http-client';
import { sumarDias } from '@/utils/fechas';
import { enviarRecordatorio, generarRecordatorios, listarRecordatorios, type FiltroEnvio } from '../../../_services/recordatorios.service';
import { mensajeDeGeneracion, PAGE_SIZE, totalPaginas } from '../../../_utils/recordatorios';

export function useRecordatoriosPage() {
  const { centroId, usuario, hoy } = useContexto();
  const queryClient = useQueryClient();
  const [fechaElegida, setFechaElegida] = useState<string | null>(null);
  const [filtro, setFiltro] = useState<FiltroEnvio>('pendiente');
  const [pagina, setPagina] = useState(1);
  const [enviandoId, setEnviandoId] = useState<number | null>(null);

  // Se recuerda con un día de anticipación: por defecto, mañana
  const fecha = fechaElegida ?? (hoy ? sumarDias(hoy, 1) : '');
  const clave = ['recordatorios', centroId, fecha];

  const lista = useQuery({
    queryKey: [...clave, filtro, pagina],
    queryFn: ({ signal }) => listarRecordatorios({ centroId: centroId!, fecha, estado: filtro, page: pagina, pageSize: PAGE_SIZE }, signal),
    enabled: Boolean(centroId && fecha),
    placeholderData: (previo) => previo,
  });

  const mensajeError = (e: unknown) => toast.error(e instanceof ApiError ? e.message : 'No se pudo completar la acción. Intenta de nuevo.');

  const generar = useMutation({
    mutationFn: () => generarRecordatorios(centroId!, fecha),
    onSuccess: (r) => {
      const { titulo, detalle } = mensajeDeGeneracion(r);
      toast.success(titulo, { description: detalle });
      void queryClient.invalidateQueries({ queryKey: ['recordatorios'] });
    },
    onError: mensajeError,
  });

  const enviar = useMutation({
    mutationFn: (id: number) => enviarRecordatorio(id, usuario!.id),
    onMutate: (id) => setEnviandoId(id),
    onSuccess: (r) => {
      toast.success(`Recordatorio enviado a ${r.pacienteId}.`);
      void queryClient.invalidateQueries({ queryKey: ['recordatorios'] });
    },
    onError: (e) => {
      mensajeError(e);
      void queryClient.invalidateQueries({ queryKey: ['recordatorios'] }); // quizá otra persona ya lo envió
    },
    onSettled: () => setEnviandoId(null),
  });

  const cambiar = (f: string) => {
    setFiltro(f as FiltroEnvio);
    setPagina(1);
  };

  return {
    fecha,
    cambiarFecha: (f: string) => {
      if (f) {
        setFechaElegida(f);
        setPagina(1);
      }
    },
    filtro,
    cambiarFiltro: cambiar,
    datos: lista.data,
    cargando: lista.isPending,
    error: lista.error,
    reintentar: () => void lista.refetch(),
    pagina,
    paginas: totalPaginas(lista.data?.total ?? 0),
    anterior: () => setPagina((p) => Math.max(1, p - 1)),
    siguiente: () => setPagina((p) => p + 1),
    armarCola: () => generar.mutate(),
    armando: generar.isPending,
    enviar: (id: number) => enviar.mutate(id),
    estaEnviando: (id: number) => enviandoId === id,
  };
}
