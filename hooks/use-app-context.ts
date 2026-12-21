'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { createSession } from '@/services/auth.service';
import { setUnauthorizedHandler } from '@/services/auth-token';
import { getAppContext } from '@/services/catalogs.service';
import { withoutFictionalSuffix } from '@/utils/text';
import { useSession } from './use-session';

export function useAppContext() {
  const [hydrated, setHydrated] = useState(false);
  const queryClient = useQueryClient();
  const router = useRouter();
  const { token, userId, profile, signIn, exit } = useSession();

  useEffect(() => {
    void Promise.resolve(useSession.persist.rehydrate()).then(() => setHydrated(true));
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      exit();
      router.replace('/');
    });
    return () => setUnauthorizedHandler(null);
  }, [exit, router]);

  const consultation = useQuery({
    queryKey: ['context', userId],
    queryFn: ({ signal }) => getAppContext(signal),
    enabled: hydrated && Boolean(token),
    staleTime: 60_000,
  });

  const login = useMutation({
    mutationFn: ({ code }: { code: string }) => createSession(code),
    onSuccess: (session) => {
      queryClient.clear();
      signIn(session.token, session.user, session.expiresIn);
      router.replace('/');
    },
  });

  const context = consultation.data;
  const users = context?.users ?? [];
  const user = token ? (context ? users.find((u) => u.id === userId) : (profile ?? undefined)) : undefined;
  const rawCenter = context?.centers.find((c) => c.id === user?.centerId);
  const center = rawCenter ? { ...rawCenter, name: withoutFictionalSuffix(rawCenter.name) } : undefined;
  const active = consultation;

  return {
    context,
    users,
    user,
    role: user?.role,
    center,
    centerId: user?.centerId,
    today: context?.now.date,
    now: context?.now.now,
    nowFetchedAt: consultation.dataUpdatedAt,
    loading: !hydrated || (Boolean(token) && !profile && active.isPending),
    error: token ? active.error : null,
    pending: Boolean(token) && active.isPending,
    signingIn: login.isPending,
    signInError: login.error,
    retry: () => void active.refetch(),
    signIn: (code: string) => login.mutate({ code }),
    exit: () => {
      queryClient.clear();
      exit();
      router.replace('/');
    },
  };
}
