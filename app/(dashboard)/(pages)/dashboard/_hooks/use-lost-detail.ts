'use client';

import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useAppContext } from '@/hooks/use-app-context';
import { useSearch } from '@/hooks/use-search';
import { listLostAppointments } from '../../../_services/dashboard.service';
import { totalPages } from '../../../_utils/dashboard';
import { PAGE_SIZE } from '../../../_constants/dashboard.constants';

export function useLostDetail(reason: string, period: { from: string; to: string }) {
  const { centerId } = useAppContext();
  const search = useSearch();
  const [page, setPage] = useState(1);

  const detail = useQuery({
    queryKey: ['dashboard', 'lost', centerId, period.from, period.to, reason, search.term, page],
    queryFn: ({ signal }) =>
      listLostAppointments({ centerId: centerId!, ...period, reason, search: search.term || undefined, page, pageSize: PAGE_SIZE }, signal),
    enabled: Boolean(centerId),
    placeholderData: (previous) => previous,
  });

  return {
    search: search.text,
    searching: search.term !== '',
    changeSearch: (value: string) => {
      search.change(value);
      setPage(1);
    },
    data: detail.data,
    loading: detail.isPending,
    error: detail.error,
    retry: () => void detail.refetch(),
    page,
    pages: totalPages(detail.data?.total ?? 0),
    previous: () => setPage((p) => Math.max(1, p - 1)),
    next: () => setPage((p) => p + 1),
  };
}
