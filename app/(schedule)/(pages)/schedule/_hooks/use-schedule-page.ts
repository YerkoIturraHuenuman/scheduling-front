'use client';

import { useInfiniteQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useAppContext } from '@/hooks/use-app-context';
import { shiftDays } from '@/utils/dates';
import type { AppointmentStatus } from '@/utils/statuses';
import { getSchedule } from '../../../_services/schedule/schedule.service';
import { useChangeStatus } from './use-change-status';
import {
  countByStatus,
  filterByStatus,
  filterByProfessional,
  normalizeCountByStatus,
  professionalName,
  professionalOptions,
} from '../../../_utils/schedule';

const PAGE_SIZE = 4;

export function useSchedulePage() {
  const { centerId, today } = useAppContext();
  const [chosenDate, setChosenDate] = useState<string | null>(null);
  const [professionalId, setProfessionalId] = useState('all');
  const [status, setStatus] = useState<AppointmentStatus | null>(null);

  const change = useChangeStatus();
  const date = chosenDate ?? today ?? '';

  const consultation = useInfiniteQuery({
    queryKey: ['schedule', centerId, date, professionalId, status, PAGE_SIZE],
    queryFn: ({ pageParam, signal }) =>
      getSchedule(
        {
          date,
          centerId: centerId!,
          ...(professionalId !== 'all' ? { professionalId } : {}),
          ...(status ? { status } : {}),
          ...(pageParam ? { cursor: pageParam } : {}),
          limit: PAGE_SIZE,
        },
        signal,
      ),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
    enabled: Boolean(centerId && date),
  });

  const pages = consultation.data?.pages ?? [];
  const firstPage = pages[0];
  const rawRooms = pages.flatMap((page) => page.rooms);
  const serverPaged = pages.some((page) => page.professionals !== undefined);
  const scopedRooms = serverPaged ? rawRooms : filterByProfessional(rawRooms, professionalId);
  const rooms = serverPaged ? scopedRooms : filterByStatus(scopedRooms, status);
  const count = serverPaged ? normalizeCountByStatus(firstPage?.summary.byStatus) : countByStatus(scopedRooms);
  const professionalChoices = serverPaged
    ? [
        { value: 'all', label: 'Todos los profesionales' },
        ...(firstPage?.professionals ?? []).map((p) => ({ value: p.id, label: professionalName(p.name) })),
      ]
    : professionalOptions(rawRooms);
  const professionalTotal = serverPaged
    ? (firstPage?.summary.total ?? 0)
    : scopedRooms.reduce((n, b) => n + b.appointments.length, 0);

  return {
    date,
    isToday: date === today,
    goTo: (f: string) => f && setChosenDate(f),
    previous: () => setChosenDate(shiftDays(date, -1)),
    next: () => setChosenDate(shiftDays(date, 1)),
    today: () => setChosenDate(null),
    professionalId,
    setProfessionalId,
    professionalOptions: professionalChoices,
    status,
    toggleStatus: (e: AppointmentStatus) => setStatus((current) => (current === e ? null : e)),
    count,
    professionalTotal,
    rooms,
    noFilters: professionalId === 'all' && status === null,
    clearFilters: () => {
      setProfessionalId('all');
      setStatus(null);
    },
    openSlots: firstPage?.openSlots ?? null,
    warnings: firstPage?.warnings ?? [],
    change,
    loading: consultation.isPending,
    error: consultation.error,
    retry: () => void consultation.refetch(),
    updating: consultation.isFetching && !consultation.isPending && !consultation.isFetchingNextPage,
    hasNextPage: Boolean(consultation.hasNextPage),
    fetchingNextPage: consultation.isFetchingNextPage,
    fetchNextPage: () => void consultation.fetchNextPage(),
  };
}
