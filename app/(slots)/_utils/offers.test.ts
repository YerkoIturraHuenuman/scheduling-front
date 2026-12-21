import { describe, expect, it } from 'vitest';
import type { Offer, RecordedResponse } from '../_services/slots.service';
import { responseMessage, pendingOffer } from './offers';

const offer = (id: number, patientId: string, response: Offer['response']): Offer => ({
  id, slotId: 1, order: id, patientId, reason: '', response, offeredAt: '', offeredBy: 'USR-01', answeredAt: null, answeredBy: null,
});
const result = (o: Partial<RecordedResponse>): RecordedResponse =>
  ({ offer: offer(1, 'PAC-022', 'rejected'), nextOffer: null, noMoreCandidates: false, createdAppointment: null, slot: {} as never, ...o });

describe('offers', () => {
  it('finds the offer awaiting a response', () => {
    expect(pendingOffer([offer(1, 'A', 'rejected'), offer(2, 'B', 'pending')])?.patientId).toBe('B');
    expect(pendingOffer([offer(1, 'A', 'rejected')])).toBeUndefined();
  });

  it('CA2: on rejection it says it passed to the next person', () => {
    const m = responseMessage(result({ nextOffer: offer(2, 'PAC-014', 'pending') }));
    expect(m.title).toBe('PAC-022 rechazó.');
    expect(m.detail).toContain('PAC-014');
  });

  it('on no answer it words things differently than on rejection', () => {
    expect(responseMessage(result({ offer: offer(1, 'PAC-022', 'no_answer') })).title).toBe('PAC-022 no contestó.');
  });

  it('reports when no more candidates remain', () => {
    expect(responseMessage(result({ noMoreCandidates: true })).detail).toContain('No quedan más personas');
  });

  it('on accepting it reports the created appointment', () => {
    const m = responseMessage(result({ offer: offer(1, 'PAC-022', 'accepted'), createdAppointment: { id: 'CIT-0200' } }));
    expect(m.title).toBe('PAC-022 aceptó el cupo.');
    expect(m.detail).toContain('CIT-0200');
  });
});
