import type { GenerationResult } from '../_services/reminders.service';
import { PAGE_SIZE } from '../_constants/reminders.constants';

export const totalPages = (total: number): number => Math.max(1, Math.ceil(total / PAGE_SIZE));

export function generationMessage(r: GenerationResult): { title: string; detail?: string } {
  if (r.candidates === 0) return { title: 'No hay citas por confirmar para esa fecha.', detail: 'Las que ya están confirmadas no necesitan recordatorio.' };
  const parts = [];
  if (r.created > 0) parts.push(`${r.created} nuevas`);
  if (r.updated > 0) parts.push(`${r.updated} actualizadas`);
  if (r.skippedBySent > 0) parts.push(`${r.skippedBySent} ya enviadas (sin cambios)`);
  return { title: `Cola lista: ${r.candidates} ${r.candidates === 1 ? 'cita' : 'citas'} por confirmar.`, detail: parts.join(' · ') };
}
