'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useAppContext } from '@/hooks/use-app-context';
import { useNotify } from '@/hooks/use-notify';
import { useSearch } from '@/hooks/use-search';
import { ApiError } from '@/services/http-client';
import { shiftDays } from '@/utils/dates';
import { generateRemindersAction, sendReminderAction } from '../../../_services/reminders/reminders.actions';
import { listReminders } from '../../../_services/reminders/reminders.service';
import { getAuthToken } from '@/utils/auth-token';
import { unwrap } from '@/utils/action-result';
import type { DeliveryFilter } from '../../../_types/reminders.types';
import { totalPages } from '../../../_utils/reminders';
import { PAGE_SIZE } from '../../../_constants/reminders.constants';

export function useRemindersPage() {
  const { centerId, user, today } = useAppContext();
  const queryClient = useQueryClient();
  const notify = useNotify();
  const [chosenDate, setChosenDate] = useState<string | null>(null);
  const [filter, setFilter] = useState<DeliveryFilter>('pending');
  const [page, setPage] = useState(1);
  const search = useSearch();
  const [sendingId, setSendingId] = useState<number | null>(null);
  const [toSendId, setToSendId] = useState<number | null>(null);

  const date = chosenDate ?? (today ? shiftDays(today, 1) : '');
  const key = ['reminders', centerId, date];

  const generate = useQuery({
    queryKey: ['reminder-queue', centerId, date],
    queryFn: async () => unwrap(await generateRemindersAction(getAuthToken(), centerId!, date)),
    enabled: Boolean(centerId && date),
  });

  const list = useQuery({
    queryKey: [...key, filter, search.term, page],
    queryFn: ({ signal }) => listReminders({ centerId: centerId!, date, status: filter, search: search.term || undefined, page: page, pageSize: PAGE_SIZE }, signal),
    enabled: Boolean(centerId && date) && generate.isSuccess,
    placeholderData: (previous) => previous,
  });

  const messageError = (e: unknown) => notify.error(e instanceof ApiError ? e.message : 'No se pudo completar la acción. Intenta de nuevo.');

  const send = useMutation({
    mutationFn: async (id: number) => unwrap(await sendReminderAction(getAuthToken(), id)),
    onMutate: (id) => setSendingId(id),
    onSuccess: (r) => {
      notify.success(`Recordatorio enviado a ${r.patientId}.`);
      void queryClient.invalidateQueries({ queryKey: ['reminders'] });
    },
    onError: (e) => {
      messageError(e);
      void queryClient.invalidateQueries({ queryKey: ['reminders'] });
    },
    onSettled: () => {
      setSendingId(null);
      setToSendId(null);
    },
  });

  const change = (f: string) => {
    setFilter(f as DeliveryFilter);
    setPage(1);
  };

  return {
    date,
    changeDate: (f: string) => {
      if (f) {
        setChosenDate(f);
        setPage(1);
      }
    },
    filter,
    changeFilter: change,
    search: search.text,
    searching: search.term !== '',
    changeSearch: (value: string) => {
      search.change(value);
      setPage(1);
    },
    data: list.data,
    loading: !generate.isSuccess || list.isPending,
    error: generate.error ?? list.error,
    retry: () => void (generate.error ? generate.refetch() : list.refetch()),
    page,
    pages: totalPages(list.data?.total ?? 0),
    previous: () => setPage((p) => Math.max(1, p - 1)),
    next: () => setPage((p) => p + 1),
    send: (id: number) => setToSendId(id),
    toSend: toSendId === null ? null : (list.data?.items.find((i) => i.id === toSendId) ?? null),
    confirmSend: () => toSendId !== null && send.mutate(toSendId),
    cancelSend: () => setToSendId(null),
    isSending: (id: number) => sendingId === id,
  };
}
