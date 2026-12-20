import type { Tono } from '@/utils/estados';
import type { Oferta, RespuestaOferta, RespuestaRegistrada } from '../_services/cupos.service';

export const ETIQUETA_RESPUESTA: Record<RespuestaOferta, string> = {
  pendiente: 'Esperando respuesta',
  acepta: 'Aceptó',
  rechaza: 'Rechazó',
  no_contesta: 'No contestó',
};

export const TONO_RESPUESTA: Record<RespuestaOferta, Tono> = {
  pendiente: 'info',
  acepta: 'ok',
  rechaza: 'warn',
  no_contesta: 'neutro',
};

export const ofertaPendiente = (ofertas: Oferta[]): Oferta | undefined => ofertas.find((o) => o.respuesta === 'pendiente');

/** Lo que se le dice a la secretaria tras registrar una respuesta, según lo que hizo el sistema. */
export function mensajeDeRespuesta(r: RespuestaRegistrada): { titulo: string; detalle?: string } {
  if (r.oferta.respuesta === 'acepta') {
    return { titulo: `${r.oferta.pacienteId} aceptó el cupo.`, detalle: r.citaCreada ? `Quedó agendado en este horario (cita ${r.citaCreada.id}).` : undefined };
  }
  const motivo = r.oferta.respuesta === 'rechaza' ? 'rechazó' : 'no contestó';
  if (r.siguienteOferta) {
    return { titulo: `${r.oferta.pacienteId} ${motivo}.`, detalle: `Se ofreció a ${r.siguienteOferta.pacienteId}, la siguiente persona de la lista.` };
  }
  return {
    titulo: `${r.oferta.pacienteId} ${motivo}.`,
    detalle: r.sinMasCandidatos ? 'No quedan más personas en la lista para este cupo.' : 'El cupo ya no se puede ofrecer.',
  };
}
