'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useRef, useState } from 'react';
import { toast } from 'sonner';
import { useContexto } from '@/hooks/use-contexto';
import { ApiError } from '@/services/http-client';
import { ETIQUETA_ESTADO, type EstadoCita } from '@/utils/estados';
import { hora } from '@/utils/fechas';
import { cambiarEstadoCita, type CitaAgenda } from '../../../_services/agenda.service';
import { accionesPara, type AccionCita } from '../../../_utils/transiciones';

interface Pendiente {
  cita: CitaAgenda;
  accion: AccionCita;
}

interface Dialogo {
  titulo: string;
  descripcion: string;
  confirmar: string;
}

function dialogoDe({ cita, accion }: Pendiente): Dialogo {
  return accion.estado === 'cancelada'
    ? {
        titulo: '¿Cancelar esta cita?',
        descripcion: `Se cancelará la cita de ${cita.paciente.id}. Si faltan 60 minutos o más, el cupo queda disponible para la lista de espera. No se puede deshacer.`,
        confirmar: 'Cancelar cita',
      }
    : {
        titulo: '¿Registrar que no asistió?',
        descripcion: `Se registrará que ${cita.paciente.id} no asistió. Cuenta para el riesgo de inasistencia y no se puede deshacer.`,
        confirmar: 'Registrar inasistencia',
      };
}

export function useCambiarEstado() {
  const { usuario } = useContexto();
  const queryClient = useQueryClient();
  const router = useRouter();
  const [pendiente, setPendiente] = useState<Pendiente | null>(null);
  const [citaEnProceso, setCitaEnProceso] = useState<string | null>(null);
  // Se recuerda el último texto para que el diálogo no se vacíe mientras se cierra
  const ultimoDialogo = useRef<Dialogo>({ titulo: '', descripcion: '', confirmar: '' });
  if (pendiente) ultimoDialogo.current = dialogoDe(pendiente);

  const mutacion = useMutation({
    mutationFn: ({ cita, accion }: Pendiente) => cambiarEstadoCita(cita.id, accion.estado, usuario!.id),
    onMutate: ({ cita }) => setCitaEnProceso(cita.id),
    onSuccess: (resultado, { cita }) => {
      const nuevo = resultado.cita.estado;
      if (nuevo === 'cancelada') {
        if (resultado.cupoLiberado) {
          toast.success(`Cita cancelada. Se liberó el cupo de las ${hora(resultado.cupoLiberado.inicio)}.`, {
            description: 'Ya puedes ofrecérselo a la lista de espera.',
            action: { label: 'Ofrecer cupo', onClick: () => router.push(`/cupos?cupo=${resultado.cupoLiberado!.id}`) },
            duration: 8000,
          });
        } else {
          toast.success('Cita cancelada.', { description: 'Faltaba menos de 60 minutos, por eso el cupo no se ofrece.' });
        }
      } else {
        toast.success(`${cita.paciente.id}: ${ETIQUETA_ESTADO[nuevo].toLowerCase()}.`);
      }
      void queryClient.invalidateQueries({ queryKey: ['agenda'] });
      void queryClient.invalidateQueries({ queryKey: ['cupos'] });
      void queryClient.invalidateQueries({ queryKey: ['panel'] });
    },
    onError: (error) => {
      toast.error(error instanceof ApiError ? error.message : 'No se pudo registrar el cambio.');
      // Si otra persona ya movió la cita, la pantalla se pone al día
      void queryClient.invalidateQueries({ queryKey: ['agenda'] });
    },
    onSettled: () => {
      setCitaEnProceso(null);
      setPendiente(null);
    },
  });

  return {
    accionesDe: (estado: EstadoCita) => accionesPara(estado),
    /** Las acciones reversibles se envían al tiro; cancelar y «no asistió» piden confirmar antes. */
    elegir: (cita: CitaAgenda, accion: AccionCita) => {
      if (accion.irreversible) setPendiente({ cita, accion });
      else mutacion.mutate({ cita, accion });
    },
    estaEnProceso: (citaId: string) => citaEnProceso === citaId,
    dialogoAbierto: pendiente !== null,
    dialogo: ultimoDialogo.current,
    confirmar: () => pendiente && mutacion.mutate(pendiente),
    descartar: () => setPendiente(null),
    enviando: mutacion.isPending,
  };
}
