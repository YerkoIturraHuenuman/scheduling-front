import { describe, expect, it } from 'vitest';
import type { ScheduleRoom, ScheduleAppointment } from '../_services/schedule.service';
import { countByStatus, filterByStatus, filterByProfessional, professionalName, professionalOptions } from './schedule';

const appointment = (id: string, status: ScheduleAppointment['status']): ScheduleAppointment => ({
  id, status, startsAt: '2026-12-16T09:00:00', endsAt: '2026-12-16T09:30:00', durationMin: 30, origin: 'schedule',
  consultationType: { code: 1, name: 'Primera consulta' },
  patient: { id: 'PAC-1', identifierType: 7, noShowRisk: false, noShows90d: 0 },
});
const room = (b: string, prof: string, appointments: ScheduleAppointment[]): ScheduleRoom => ({
  room: b, professional: { id: prof, name: `Dra. ${prof} (ficticia)` }, specialty: { code: 3, name: 'Cardiología' }, appointments,
});
const rooms = [room('B1', 'P1', [appointment('1', 'attended'), appointment('2', 'cancelled')]), room('B2', 'P2', [appointment('3', 'attended')])];

describe('schedule utilities', () => {
  it('filters by professional', () => {
    expect(filterByProfessional(rooms, 'all')).toHaveLength(2);
    expect(filterByProfessional(rooms, 'P2').map((b) => b.room)).toEqual(['B2']);
  });

  it('filters by status and omits the rooms that end up empty', () => {
    expect(filterByStatus(rooms, null)).toBe(rooms);
    const r = filterByStatus(rooms, 'cancelled');
    expect(r.map((b) => b.room)).toEqual(['B1']);
    expect(r[0].appointments.map((c) => c.id)).toEqual(['2']);
  });

  it('counts by status including those with no appointments', () => {
    expect(countByStatus(rooms)).toMatchObject({ attended: 2, cancelled: 1, scheduled: 0, no_show: 0 });
  });

  it('builds the professional options without repeating or showing notes in parentheses', () => {
    const dup = [...rooms, room('B3', 'P1', [])];
    expect(professionalOptions(dup)).toEqual([
      { value: 'all', label: 'Todos los profesionales' },
      { value: 'P1', label: 'Dra. P1' },
      { value: 'P2', label: 'Dra. P2' },
    ]);
    expect(professionalName('Dr. Tomás Bravo (ficticio)')).toBe('Dr. Tomás Bravo');
  });
});
