import type { EstadoCita } from '@/utils/estados';
import type { BoxAgenda } from '../_services/agenda.service';

export const ORDEN_ESTADOS: EstadoCita[] = ['agendada', 'confirmada', 'llego', 'atendida', 'cancelada', 'no_asistio'];

export interface FiltroAgenda {
  /** 'todos' o el id de un profesional */
  profesionalId: string;
  estado: EstadoCita | null;
}

/** Filtra por profesional (cada box queda o sale entero). */
export const filtrarPorProfesional = (boxes: BoxAgenda[], profesionalId: string): BoxAgenda[] =>
  profesionalId === 'todos' ? boxes : boxes.filter((b) => b.profesional.id === profesionalId);

/** Filtra citas por estado dentro de cada box; los boxes que quedan sin citas se omiten. */
export const filtrarPorEstado = (boxes: BoxAgenda[], estado: EstadoCita | null): BoxAgenda[] =>
  estado === null
    ? boxes
    : boxes.map((b) => ({ ...b, citas: b.citas.filter((c) => c.estado === estado) })).filter((b) => b.citas.length > 0);

export const contarPorEstado = (boxes: BoxAgenda[]): Record<EstadoCita, number> => {
  const conteo = Object.fromEntries(ORDEN_ESTADOS.map((e) => [e, 0])) as Record<EstadoCita, number>;
  for (const b of boxes) for (const c of b.citas) conteo[c.estado] += 1;
  return conteo;
};

export const opcionesProfesional = (boxes: BoxAgenda[]) => [
  { valor: 'todos', etiqueta: 'Todos los profesionales' },
  ...[...new Map(boxes.map((b) => [b.profesional.id, b.profesional.nombre.replace(/\s*\(.*\)\s*$/, '')])).entries()].map(
    ([valor, etiqueta]) => ({ valor, etiqueta }),
  ),
];

/** "Dra. Isabel Fuentes (ficticia)" → "Dra. Isabel Fuentes" */
export const nombreProfesional = (nombre: string): string => nombre.replace(/\s*\(.*\)\s*$/, '').trim();
