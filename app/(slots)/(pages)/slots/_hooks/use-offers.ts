'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useAppContext } from '@/hooks/use-app-context';
import { useNotify } from '@/hooks/use-notify';
import { ApiError } from '@/services/http-client';
import { offerSlotAction, recordResponseAction } from '../../../_actions/slots.actions';
import { listOffers } from '../../../_services/slots.service';
import { getAuthToken } from '@/utils/auth-token';
import { unwrap } from '@/utils/action-result';
import type { Offer, RecordableResponse } from '../../../_types/slots.types';
import { responseMessage, pendingOffer } from '../../../_utils/offers';

export function useOffers(slotId: number | null) {
  const { user } = useAppContext();
  const queryClient = useQueryClient();
  const notify = useNotify();
  const [confirmation, setConfirmation] = useState<
    | { type: 'offer'; patientId: string }
    | { type: 'response'; offer: Offer; response: RecordableResponse }
    | null
  >(null);

  const history = useQuery({
    queryKey: ['slots', 'offers', slotId],
    queryFn: ({ signal }) => listOffers(slotId!, signal),
    enabled: slotId !== null,
  });

  const refresh = () => {
    void queryClient.invalidateQueries({ queryKey: ['slots'] });
    void queryClient.invalidateQueries({ queryKey: ['schedule'] });
    void queryClient.invalidateQueries({ queryKey: ['dashboard'] });
  };
  const failure = (e: unknown) => {
    notify.error(e instanceof ApiError ? e.message : 'No se pudo registrar. Intenta de nuevo.');
    refresh();
  };

  const offer = useMutation({
    mutationFn: async () => unwrap(await offerSlotAction(getAuthToken(), slotId!)),
    onSuccess: (o) => {
      notify.success(`Cupo ofrecido a ${o.patientId}.`, { description: 'Registra su respuesta cuando la tengas.' });
      refresh();
    },
    onError: failure,
    onSettled: () => setConfirmation(null),
  });

  const respond = useMutation({
    mutationFn: async ({ offer, response }: { offer: Offer; response: RecordableResponse }) => unwrap(await recordResponseAction(getAuthToken(), offer.id, response)),
    onSuccess: (r) => {
      const { title, detail } = responseMessage(r);
      notify.success(title, { description: detail });
      refresh();
    },
    onError: failure,
    onSettled: () => setConfirmation(null),
  });

  const offers = history.data ?? [];
  return {
    offers,
    loading: history.isPending && slotId !== null,
    error: history.error,
    retry: () => void history.refetch(),
    pending: pendingOffer(offers),
    offer: (patientId: string) => setConfirmation({ type: 'offer', patientId }),
    offering: offer.isPending,
    respond: (offer: Offer, response: RecordableResponse) => setConfirmation({ type: 'response', offer, response }),
    answering: respond.isPending,
    confirmation,
    confirm: () => {
      if (!confirmation) return;
      if (confirmation.type === 'offer') offer.mutate();
      else respond.mutate({ offer: confirmation.offer, response: confirmation.response });
    },
    discard: () => setConfirmation(null),
  };
}
