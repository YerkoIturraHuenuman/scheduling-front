import { sumarDias } from '@/utils/fechas';
import type { ResumenPanel } from '../_services/panel.service';

export const PAGE_SIZE = 15;

/** Los datos de origen cubren pocos días: por defecto se mira hoy y los dos días siguientes. */
export const periodoPorDefecto = (hoy: string) => ({ desde: hoy, hasta: sumarDias(hoy, 2) });

/** null si el período es válido; si no, qué corregir. */
export function errorDePeriodo(desde: string, hasta: string): string | null {
  if (!desde || !hasta) return 'Elige las dos fechas.';
  if (desde > hasta) return 'La fecha de inicio no puede ser posterior a la de término.';
  return null;
}

export const datosOfertas = (o: ResumenPanel['ofertas']) => [
  { clave: 'acepta', etiqueta: 'Aceptaron', valor: o.aceptadas },
  { clave: 'rechaza', etiqueta: 'Rechazaron', valor: o.rechazadas },
  { clave: 'no_contesta', etiqueta: 'No contestaron', valor: o.noContestadas },
  { clave: 'pendiente', etiqueta: 'Esperando', valor: o.pendientes },
];

export const totalPaginas = (total: number): number => Math.max(1, Math.ceil(total / PAGE_SIZE));

export const OPCIONES_RESPUESTA = [
  { valor: 'todas', etiqueta: 'Todas las respuestas' },
  { valor: 'acepta', etiqueta: 'Aceptaron' },
  { valor: 'rechaza', etiqueta: 'Rechazaron' },
  { valor: 'no_contesta', etiqueta: 'No contestaron' },
  { valor: 'pendiente', etiqueta: 'Esperando respuesta' },
];
