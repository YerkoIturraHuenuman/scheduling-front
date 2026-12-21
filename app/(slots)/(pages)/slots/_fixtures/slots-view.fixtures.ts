export function slot(id: number, over: object = {}) {
  return {
  id, appointmentId: `CIT-${id}`, centerId: 'CEN-01', professional: { id: 'P', name: 'Dr. Tomás Bravo (ficticio)' }, room: 'B3',
  specialty: { code: 3, name: 'Cardiología' }, startsAt: '2026-12-17T09:00:00', endsAt: '2026-12-17T09:30:00',
  status: 'open', active: true, releasedAt: '2026-12-16T12:00:00', offers: { total: 0, pending: null }, ...over,
  };
}

export const CANDIDATES = {
  slot: slot(7),
  totalEligible: 3,
  candidates: [
    { position: 1, waitlistId: 2, patientId: 'PAC-022', identifierType: 7, priority: 'High', entryDate: '2026-11-28', reason: 'Priority High, waiting since 28-11-2026; it is first.' },
    { position: 2, waitlistId: 1, patientId: 'PAC-014', identifierType: 7, priority: 'High', entryDate: '2026-12-01', reason: 'Priority High, waiting since 01-12-2026; position 2.' },
    { position: 3, waitlistId: 3, patientId: 'PAC-031', identifierType: 7, priority: 'Medium', entryDate: '2026-11-20', reason: 'Priority Medium; position 3.' },
  ],
  skipped: [{ patientId: 'PAC-070', priority: 'High', entryDate: '2026-11-01', reason: 'Already has another appointment at that time.' }],
};
