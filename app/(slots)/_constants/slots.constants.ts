import type { Tone } from '@/utils/statuses';
import type { SlotSituation } from '../_utils/slots';

export const SITUATION_LABEL: Record<SlotSituation, string> = {
  offerable: 'Disponible',
  in_progress: 'En curso',
  recovered: 'Recuperado',
  expired: 'Vencido',
};

export const SITUATION_TONE: Record<SlotSituation, Tone> = { offerable: 'brand', in_progress: 'info', recovered: 'ok', expired: 'neutral' };

export const SLOT_UNAVAILABLE_STATUS = 409;

export const SLOT_UNAVAILABLE_MESSAGE = 'Este cupo ya no se puede ofrecer: su hora ya pasó o alguien más lo ocupó.';

export const PRIORITY_TONE: Record<string, Tone> = { High: 'brand', Medium: 'info', Low: 'neutral' };

export const PRIORITY_LABEL: Record<string, string> = { High: 'Alta', Medium: 'Media', Low: 'Baja' };
