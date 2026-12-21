import type { AppointmentStatus } from '@/utils/statuses';
import type { ScheduleRoom } from '../_services/schedule.service';
import { STATUSES_ORDER } from '../_constants/schedule.constants';

export interface ScheduleFilter {
  professionalId: string;
  status: AppointmentStatus | null;
}

export const filterByProfessional = (rooms: ScheduleRoom[], professionalId: string): ScheduleRoom[] =>
  professionalId === 'all' ? rooms : rooms.filter((b) => b.professional.id === professionalId);

export const filterByStatus = (rooms: ScheduleRoom[], status: AppointmentStatus | null): ScheduleRoom[] =>
  status === null
    ? rooms
    : rooms.map((b) => ({ ...b, appointments: b.appointments.filter((c) => c.status === status) })).filter((b) => b.appointments.length > 0);

export const countByStatus = (rooms: ScheduleRoom[]): Record<AppointmentStatus, number> => {
  const count = Object.fromEntries(STATUSES_ORDER.map((e) => [e, 0])) as Record<AppointmentStatus, number>;
  for (const b of rooms) for (const c of b.appointments) count[c.status] += 1;
  return count;
};

export const normalizeCountByStatus = (
  partial: Partial<Record<AppointmentStatus, number>> | undefined,
): Record<AppointmentStatus, number> => {
  const count = Object.fromEntries(STATUSES_ORDER.map((e) => [e, 0])) as Record<AppointmentStatus, number>;
  for (const e of STATUSES_ORDER) count[e] = partial?.[e] ?? 0;
  return count;
};

export const professionalOptions = (rooms: ScheduleRoom[]) => [
  { value: 'all', label: 'Todos los profesionales' },
  ...[...new Map(rooms.map((b) => [b.professional.id, b.professional.name.replace(/\s*\(.*\)\s*$/, '')])).entries()].map(
    ([value, label]) => ({ value, label }),
  ),
];

export const professionalName = (name: string): string => name.replace(/\s*\(.*\)\s*$/, '').trim();
