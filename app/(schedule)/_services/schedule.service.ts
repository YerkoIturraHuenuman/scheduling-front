import { http } from '@/services/http-client';
import type { AppointmentStatus } from '@/utils/statuses';

export interface SchedulePatient {
  id: string;
  identifierType: number;
  noShowRisk: boolean;
  noShows90d: number;
}

export interface ScheduleAppointment {
  id: string;
  startsAt: string;
  endsAt: string;
  durationMin: number;
  status: AppointmentStatus;
  origin: string;
  slotStatus: 'open' | 'recovered' | null;
  slotId: number | null;
  recoveredFrom: string | null;
  consultationType: { code: number; name: string };
  patient: SchedulePatient;
}

export interface ScheduleRoom {
  room: string;
  professional: { id: string; name: string };
  specialty: { code: number; name: string };
  appointments: ScheduleAppointment[];
}

export interface OpenSlot {
  id: number;
  appointmentId: string;
  startsAt: string;
  endsAt: string;
  room: string;
  professional: { id: string; name: string };
  specialty: { code: number; name: string };
}

export interface ScheduleProfessional {
  id: string;
  name: string;
}

export interface DailySchedule {
  date: string;
  centerId: string;
  summary: { total: number; byStatus: Partial<Record<AppointmentStatus, number>> };
  rooms: ScheduleRoom[];
  openSlots: OpenSlot[] | null;
  warnings: string[];
  nextCursor?: string | null;
  professionals?: ScheduleProfessional[];
}

export interface ScheduleQuery {
  date: string;
  centerId: string;
  professionalId?: string;
  status?: AppointmentStatus;
  cursor?: string;
  limit?: number;
}

export const getSchedule = (params: ScheduleQuery, signal?: AbortSignal) =>
  http<DailySchedule>('/schedule', {
    query: {
      date: params.date,
      centerId: params.centerId,
      professionalId: params.professionalId,
      status: params.status,
      cursor: params.cursor,
      limit: params.limit,
    },
    signal,
  });

export interface StatusChange {
  appointment: { id: string; previousStatus: AppointmentStatus; status: AppointmentStatus; startsAt: string };
  releasedSlot: { id: number; appointmentId: string; centerId: string; specialtyCode: number; startsAt: string; endsAt: string; status: string } | null;
}

export const changeAppointmentStatus = (appointmentId: string, status: AppointmentStatus) =>
  http<StatusChange>(`/appointments/${encodeURIComponent(appointmentId)}/status`, { method: 'PATCH', body: { status } });
