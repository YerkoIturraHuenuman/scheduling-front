import { shiftDays } from '@/utils/dates';
import type { DashboardSummary } from '../_services/dashboard.service';
import { PAGE_SIZE } from '../_constants/dashboard.constants';

export const defaultPeriod = (today: string) => ({ from: today, to: shiftDays(today, 2) });

export function getPeriodError(from: string, to: string): string | null {
  if (!from || !to) return 'Elige las dos fechas.';
  if (from > to) return 'La fecha de inicio no puede ser posterior a la de término.';
  return null;
}

export const offersData = (o: DashboardSummary['offers']) => [
  { key: 'accepted', label: 'Aceptó', value: o.accepted },
  { key: 'rejected', label: 'Rechazó', value: o.rejected },
  { key: 'no_answer', label: 'No contestaron', value: o.unanswered },
  { key: 'pending', label: 'Esperando respuesta', value: o.pending },
];

export const totalPages = (total: number): number => Math.max(1, Math.ceil(total / PAGE_SIZE));
