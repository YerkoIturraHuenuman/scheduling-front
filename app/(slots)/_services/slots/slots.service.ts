import { http } from '@/services/http-client';
import type { Slot, SlotCandidates, SlotStatusFilter, RecordableResponse, Offer, RecordedResponse } from '../../_types/slots.types';

export const listSlots = (centerId: string, status: SlotStatusFilter, signal?: AbortSignal) =>
  http<Slot[]>('/slots', { query: { centerId, status: status === 'all' ? undefined : status }, signal });

export const getCandidates = (slotId: number, signal?: AbortSignal) =>
  http<SlotCandidates>(`/slots/${slotId}/candidates`, { query: { limit: 10 }, signal });

export const listOffers = (slotId: number, signal?: AbortSignal) => http<Offer[]>(`/slots/${slotId}/offers`, { signal });

export const offerSlot = (slotId: number, token?: string | null) => http<Offer>(`/slots/${slotId}/offers`, { method: 'POST', token });

export const recordResponse = (offerId: number, response: RecordableResponse, token?: string | null) =>
  http<RecordedResponse>(`/offers/${offerId}/response`, { method: 'POST', body: { response }, token });
