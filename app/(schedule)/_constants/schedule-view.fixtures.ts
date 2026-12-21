export function appointment(id: string, status: string, risk = false) {
  return {
  id, status, startsAt: '2026-12-16T09:00:00', endsAt: '2026-12-16T09:30:00', durationMin: 30, origin: 'schedule',
  consultationType: { code: 1, name: 'Primera consulta' },
  patient: { id: `PAC-${id}`, identifierType: 7, noShowRisk: risk, noShows90d: risk ? 2 : 0 },
  };
}

export const SCHEDULE = {
  date: '2026-12-16', centerId: 'CEN-01', summary: { total: 3, byStatus: {} }, warnings: [],
  openSlots: [{ id: 1, appointmentId: 'X', startsAt: '2026-12-17T09:00:00', endsAt: '2026-12-17T09:30:00', room: 'B4', professional: { id: 'P', name: 'Dra. P' }, specialty: { code: 53, name: 'Traumatología' } }],
  rooms: [
    { room: 'B1', professional: { id: 'P1', name: 'Dra. Isabel Fuentes (ficticia)' }, specialty: { code: 3, name: 'Cardiología' }, appointments: [appointment('001', 'attended'), appointment('052', 'scheduled', true)] },
    { room: 'B2', professional: { id: 'P2', name: 'Dr. Tomás Bravo (ficticio)' }, specialty: { code: 53, name: 'Traumatología' }, appointments: [appointment('003', 'cancelled')] },
  ],
};
