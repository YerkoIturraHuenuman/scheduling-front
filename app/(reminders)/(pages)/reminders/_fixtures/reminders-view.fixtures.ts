export function rec(id: number, position: number, patientId: string, noShows: number, over: object = {}) {
  return {
  id, position, appointmentId: `CIT-${id}`, patientId, appointmentStartsAt: '2026-12-17T09:00:00', professional: 'Dr. X', specialty: 'Traumatología', room: 'B3',
  noShows90d: noShows, noShowRisk: noShows >= 2,
  reason: noShows ? `${noShows} no-shows in the last 90 days.` : 'No recent no-shows.',
  status: 'pending', channel: null, sentAt: null, sentBy: null, ...over,
  };
}

export const PAGE = { items: [rec(7, 1, 'PAC-209', 2), rec(15, 2, 'PAC-203', 1), rec(3, 3, 'PAC-100', 0)], total: 3, page: 1, pageSize: 25 };
