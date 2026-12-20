'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { toast } from 'sonner';
import { useContexto } from '@/hooks/use-contexto';
import { ApiError } from '@/services/http-client';
import { listarOfertas, ofrecerCupo, registrarRespuesta, type Oferta, type RespuestaRegistrable } from '../../../_services/cupos.service';
import { mensajeDeRespuesta, ofertaPendiente } from '../../../_utils/ofertas';

/** Historial de ofertas de un cupo y las dos acciones: ofrecer y registrar la respuesta. */
export function useOfertas(cupoId: number | null) {
  const { usuario } = useContexto();
  const queryClient = useQueryClient();
  const [aConfirmar, setAConfirmar] = useState<Oferta | null>(null);

  const historial = useQuery({
    queryKey: ['cupos', 'ofertas', cupoId],
    queryFn: ({ signal }) => listarOfertas(cupoId!, signal),
    enabled: cupoId !== null,
  });

  const refrescar = () => {
    void queryClient.invalidateQueries({ queryKey: ['cupos'] });
    void queryClient.invalidateQueries({ queryKey: ['agenda'] });
    void queryClient.invalidateQueries({ queryKey: ['panel'] });
  };
  const fallo = (e: unknown) => {
    toast.error(e instanceof ApiError ? e.message : 'No se pudo registrar. Intenta de nuevo.');
    refrescar(); // alguien más pudo haber movido el cupo: se pone la pantalla al día
  };

  const ofrecer = useMutation({
    mutationFn: () => ofrecerCupo(cupoId!, usuario!.id),
    onSuccess: (o) => {
      toast.success(`Cupo ofrecido a ${o.pacienteId}.`, { description: 'Registra su respuesta cuando la tengas.' });
      refrescar();
    },
    onError: fallo,
  });

  const responder = useMutation({
    mutationFn: ({ oferta, respuesta }: { oferta: Oferta; respuesta: RespuestaRegistrable }) => registrarRespuesta(oferta.id, respuesta, usuario!.id),
    onSuccess: (r) => {
      const { titulo, detalle } = mensajeDeRespuesta(r);
      toast.success(titulo, { description: detalle });
      refrescar();
    },
    onError: fallo,
    onSettled: () => setAConfirmar(null),
  });

  const ofertas = historial.data ?? [];
  return {
    ofertas,
    cargando: historial.isPending && cupoId !== null,
    error: historial.error,
    reintentar: () => void historial.refetch(),
    pendiente: ofertaPendiente(ofertas),
    ofrecer: () => ofrecer.mutate(),
    ofreciendo: ofrecer.isPending,
    /** Aceptar agenda a la persona: pide confirmar. Rechazar y no contestar se registran al tiro. */
    responder: (oferta: Oferta, respuesta: RespuestaRegistrable) => (respuesta === 'acepta' ? setAConfirmar(oferta) : responder.mutate({ oferta, respuesta })),
    respondiendo: responder.isPending,
    aConfirmar,
    confirmarAceptacion: () => aConfirmar && responder.mutate({ oferta: aConfirmar, respuesta: 'acepta' }),
    descartarAceptacion: () => setAConfirmar(null),
  };
}
