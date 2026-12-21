export const SUMMARY = {
  centerId: 'CEN-01', period: { from: '2026-12-16', to: '2026-12-18' },
  slots: { released: 4, recovered: 1, inManagement: 2, lost: 1, lostNoOffers: 0, recoveryRate: 0.25 },
  offers: { total: 6, accepted: 1, rejected: 3, unanswered: 1, pending: 1, acceptanceRate: 0.17 },
  hours: { scheduled: 76.5, lost: 7, recovered: 0.5, netLost: 6.5, lostPercentage: 0.092, netLostPercentage: 0.085 },
  lostByReason: [{ reason: 'no_show', label: 'No-show (the time has passed, does not release the slot)', appointments: 9, hours: 4.5 }],
};

export const OFFER = {
  id: 1, slotId: 7, order: 1, patientId: 'PAC-022', response: 'rejected', reason: '', offeredAt: '2026-12-16T12:00:00',
  offeredBy: { id: 'USR-01', name: 'Camila Rojas (secretaria, ficticia)' }, answeredAt: '2026-12-16T12:05:00',
  answeredBy: { id: 'USR-01', name: 'Camila Rojas (secretaria, ficticia)' },
  slot: { startsAt: '2026-12-17T09:00:00', room: 'B3', professional: 'Dr. Bravo', specialty: 'Cardiología' },
};
