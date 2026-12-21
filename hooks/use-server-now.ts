'use client';

import { useEffect, useState } from 'react';
import { useAppContext } from './use-app-context';

export function useServerNow(): Date | null {
  const { now, nowFetchedAt } = useAppContext();
  const [tick, setTick] = useState(() => Date.now());

  useEffect(() => {
    if (!now) return;
    const update = () => setTick(Date.now());
    update();
    const id = setInterval(update, 30_000);
    return () => clearInterval(id);
  }, [now]);

  if (!now) return null;
  const elapsed = nowFetchedAt > 0 ? tick - nowFetchedAt : 0;
  return new Date(new Date(now).getTime() + elapsed);
}
