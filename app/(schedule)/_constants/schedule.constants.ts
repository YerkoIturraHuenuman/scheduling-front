import type { AppointmentStatus } from '@/utils/statuses';

export const STATUSES_ORDER: AppointmentStatus[] = ['scheduled', 'confirmed', 'arrived', 'attended', 'cancelled', 'no_show'];

export const RECOVERED_ORIGIN = 'recovered_slot';

export const SLOT_NOTE = {
  open: 'Cupo liberado: ofrecer',
  recovered: 'Su cupo ya lo ocupó otra persona',
} as const;

export const SLOTS_ROUTE = '/slots';
