import type { Offer, RecordedResponse } from '../_services/slots.service';

export const pendingOffer = (offers: Offer[]): Offer | undefined => offers.find((o) => o.response === 'pending');

export function responseMessage(r: RecordedResponse): { title: string; detail?: string } {
  if (r.offer.response === 'accepted') {
    return { title: `${r.offer.patientId} aceptó el cupo.`, detail: r.createdAppointment ? `Quedó agendado en este horario (cita ${r.createdAppointment.id}).` : undefined };
  }
  const reason = r.offer.response === 'rejected' ? 'rechazó' : 'no contestó';
  if (r.nextOffer) {
    return { title: `${r.offer.patientId} ${reason}.`, detail: `Se ofreció a ${r.nextOffer.patientId}, la siguiente persona de la lista.` };
  }
  return {
    title: `${r.offer.patientId} ${reason}.`,
    detail: r.noMoreCandidates ? 'No quedan más personas en la lista para este cupo.' : 'El cupo ya no se puede ofrecer.',
  };
}
