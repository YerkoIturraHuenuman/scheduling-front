import { http } from '@/services/http-client';
import type { OfferResponse } from '@/utils/offer-responses';

export interface Slot {
  id: number;
  appointmentId: string;
  centerId: string;
  professional: { id: string; name: string };
  room: string;
  specialty: { code: number; name: string };
  startsAt: string;
  endsAt: string;
  status: 'open' | 'recovered';
  active: boolean;
  releasedAt: string;
  offers: { total: number; pending: { id: number; patientId: string } | null };
}

export interface Candidate {
  position: number;
  waitlistId: number;
  patientId: string;
  identifierType: number;
  priority: string;
  entryDate: string;
  reason: string;
}

export interface Skipped {
  patientId: string;
  priority: string;
  entryDate: string;
  reason: string;
}

export interface SlotCandidates {
  slot: Slot;
  totalEligible: number;
  candidates: Candidate[];
  skipped: Skipped[];
}

export type SlotStatusFilter = 'open' | 'recovered' | 'all';

export const listSlots = (centerId: string, status: SlotStatusFilter, signal?: AbortSignal) =>
  http<Slot[]>('/slots', { query: { centerId, status: status === 'all' ? undefined : status }, signal });

export const getCandidates = (slotId: number, signal?: AbortSignal) =>
  http<SlotCandidates>(`/slots/${slotId}/candidates`, { query: { limit: 10 }, signal });

export type RecordableResponse = Exclude<OfferResponse, 'pending'>;

export interface Offer {
  id: number;
  slotId: number;
  order: number;
  patientId: string;
  reason: string;
  response: OfferResponse;
  offeredAt: string;
  offeredBy: string;
  answeredAt: string | null;
  answeredBy: string | null;
}

export interface RecordedResponse {
  offer: Offer;
  nextOffer: Offer | null;
  noMoreCandidates: boolean;
  createdAppointment: { id: string } | null;
  slot: Slot;
}

export const listOffers = (slotId: number, signal?: AbortSignal) => http<Offer[]>(`/slots/${slotId}/offers`, { signal });

export const offerSlot = (slotId: number) => http<Offer>(`/slots/${slotId}/offers`, { method: 'POST' });

export const recordResponse = (offerId: number, response: RecordableResponse) =>
  http<RecordedResponse>(`/offers/${offerId}/response`, { method: 'POST', body: { response } });
