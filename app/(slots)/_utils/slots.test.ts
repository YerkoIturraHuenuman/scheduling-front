import { describe, expect, it } from 'vitest';
import type { Slot } from '../_services/slots.service';
import { sortSlots, slotSituation, offersText } from './slots';

const slot = (id: number, startsAt: string, status: Slot['status'] = 'open', active = true): Slot => ({
  id, appointmentId: `C${id}`, centerId: 'CEN-01', professional: { id: 'P', name: 'Dra. P' }, room: 'B1',
  specialty: { code: 3, name: 'Cardiología' }, startsAt, endsAt: startsAt, status, active, releasedAt: startsAt, offers: { total: 0, pending: null },
});

describe('slots', () => {
  it('distinguishes available, recovered and expired', () => {
    expect(slotSituation(slot(1, '2026-12-17T09:00:00'))).toBe('offerable');
    expect(slotSituation(slot(2, '2026-12-17T09:00:00', 'recovered', false))).toBe('recovered');
    expect(slotSituation(slot(3, '2026-12-16T09:00:00', 'open', false))).toBe('expired');
  });
  it('sorts offerable first by time and leaves expired and recovered at the end', () => {
    const order = sortSlots([slot(1, '2026-12-16T08:00:00', 'open', false), slot(2, '2026-12-17T11:00:00'), slot(3, '2026-12-17T09:00:00'), slot(4, '2026-12-17T08:00:00', 'recovered', false)]);
    expect(order.map((c) => c.id)).toEqual([3, 2, 1, 4]);
  });
  it('words the number of offers', () => {
    expect([0, 1, 3].map(offersText)).toEqual(['Sin ofertas aún', '1 oferta', '3 ofertas']);
  });
});
