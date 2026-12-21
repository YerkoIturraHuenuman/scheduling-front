'use client';

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useAppContext } from '@/hooks/use-app-context';
import { ApiError } from '@/services/http-client';
import { listSlots, getCandidates } from '../../../_services/slots/slots.service';
import type { SlotStatusFilter } from '../../../_types/slots.types';
import { SLOT_UNAVAILABLE_STATUS } from '../../../_constants/slots.constants';
import { sortSlots } from '../../../_utils/slots';
import { useOffers } from './use-offers';

export function useSlotsPage() {
  const { centerId } = useAppContext();
  const router = useRouter();
  const queryClient = useQueryClient();
  const route = usePathname();
  const parameters = useSearchParams();
  const [filter, setFilter] = useState<SlotStatusFilter>('open');

  const parameter = Number(parameters.get('slot'));
  const slotId = Number.isInteger(parameter) && parameter > 0 ? parameter : null;
  const [lastSlotId, setLastSlotId] = useState<number | null>(null);
  useEffect(() => {
    if (slotId !== null) setLastSlotId(slotId);
  }, [slotId]);
  const viewSlotId = slotId ?? lastSlotId;

  const slots = useQuery({
    queryKey: ['slots', centerId, filter],
    queryFn: ({ signal }) => listSlots(centerId!, filter, signal),
    enabled: Boolean(centerId),
  });

  const candidates = useQuery({
    queryKey: ['slots', 'candidates', viewSlotId],
    queryFn: ({ signal }) => getCandidates(viewSlotId!, signal),
    enabled: viewSlotId !== null,
  });

  const unavailable = candidates.error instanceof ApiError && candidates.error.status === SLOT_UNAVAILABLE_STATUS;
  useEffect(() => {
    if (unavailable) void queryClient.invalidateQueries({ queryKey: ['slots', centerId] });
  }, [unavailable, centerId, queryClient]);

  const offers = useOffers(viewSlotId);
  const list = sortSlots(slots.data ?? []);

  return {
    filter,
    setFilter: (f: string) => setFilter(f as SlotStatusFilter),
    slots: list,
    loading: slots.isPending,
    error: slots.error,
    retry: () => void slots.refetch(),
    slotId,
    open: (id: number) => router.replace(`${route}?slot=${id}`, { scroll: false }),
    close: () => router.replace(route, { scroll: false }),
    offers,
    candidates: {
      data: candidates.data,
      loading: candidates.isPending && viewSlotId !== null,
      error: candidates.error,
      unavailable,
      retry: () => void candidates.refetch(),
    },
  };
}
