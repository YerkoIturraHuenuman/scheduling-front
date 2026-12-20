import type { Tono } from '@/utils/estados';
import type { Cupo } from '../_services/cupos.service';

export type SituacionCupo = 'ofertable' | 'recuperado' | 'vencido';

/** Un cupo abierto cuya hora ya pasó no se puede ofrecer: se muestra como vencido, no como disponible. */
export const situacionDe = (cupo: Cupo): SituacionCupo => (cupo.estado === 'recuperado' ? 'recuperado' : cupo.vigente ? 'ofertable' : 'vencido');

export const ETIQUETA_SITUACION: Record<SituacionCupo, string> = {
  ofertable: 'Disponible',
  recuperado: 'Recuperado',
  vencido: 'Vencido',
};

export const TONO_SITUACION: Record<SituacionCupo, Tono> = { ofertable: 'brand', recuperado: 'ok', vencido: 'neutro' };

/** Primero lo que se puede ofrecer, por hora de inicio; lo vencido o ya recuperado al final. */
export const ordenarCupos = (cupos: Cupo[]): Cupo[] =>
  [...cupos].sort((a, b) => {
    const ra = situacionDe(a) === 'ofertable' ? 0 : 1;
    const rb = situacionDe(b) === 'ofertable' ? 0 : 1;
    return ra - rb || a.inicio.localeCompare(b.inicio);
  });

export const textoOfertas = (total: number): string => (total === 0 ? 'Sin ofertas aún' : total === 1 ? '1 oferta' : `${total} ofertas`);

export const TONO_PRIORIDAD: Record<string, Tono> = { Alta: 'brand', Media: 'info', Baja: 'neutro' };
