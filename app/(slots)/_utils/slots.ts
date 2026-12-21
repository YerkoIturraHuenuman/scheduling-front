import type { Slot } from '../_services/slots.service';

export type SlotSituation = 'offerable' | 'in_progress' | 'recovered' | 'expired';

export const slotSituation = (slot: Slot): SlotSituation => {
  if (slot.status === 'recovered') return 'recovered';
  if (!slot.active) return 'expired';
  return slot.offers.pending ? 'in_progress' : 'offerable';
};

export const isOpenSituation = (situation: SlotSituation): boolean => situation === 'offerable' || situation === 'in_progress';

export const sortSlots = (slots: Slot[]): Slot[] =>
  [...slots].sort((a, b) => {
    const ra = isOpenSituation(slotSituation(a)) ? 0 : 1;
    const rb = isOpenSituation(slotSituation(b)) ? 0 : 1;
    return ra - rb || a.startsAt.localeCompare(b.startsAt);
  });

export const offersText = (total: number): string => (total === 0 ? 'Sin ofertas aún' : total === 1 ? '1 oferta' : `${total} ofertas`);
