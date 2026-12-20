import type { ResultadoGeneracion } from '../_services/recordatorios.service';

export const PAGE_SIZE = 25;

export const totalPaginas = (total: number): number => Math.max(1, Math.ceil(total / PAGE_SIZE));

/** Lo que se le dice a la secretaria tras armar la cola. */
export function mensajeDeGeneracion(r: ResultadoGeneracion): { titulo: string; detalle?: string } {
  if (r.candidatas === 0) return { titulo: 'No hay citas por confirmar para esa fecha.', detalle: 'Las que ya están confirmadas no necesitan recordatorio.' };
  const partes = [];
  if (r.creados > 0) partes.push(`${r.creados} ${r.creados === 1 ? 'nueva' : 'nuevas'}`);
  if (r.actualizados > 0) partes.push(`${r.actualizados} actualizada${r.actualizados === 1 ? '' : 's'}`);
  if (r.omitidosPorEnviados > 0) partes.push(`${r.omitidosPorEnviados} ya enviada${r.omitidosPorEnviados === 1 ? '' : 's'} (no se tocan)`);
  return { titulo: `Cola lista: ${r.candidatas} ${r.candidatas === 1 ? 'cita' : 'citas'} por confirmar.`, detalle: partes.join(' · ') };
}

export const OPCIONES_ENVIO = [
  { valor: 'pendiente', etiqueta: 'Por enviar' },
  { valor: 'enviado', etiqueta: 'Enviados' },
  { valor: 'todos', etiqueta: 'Todos' },
];
