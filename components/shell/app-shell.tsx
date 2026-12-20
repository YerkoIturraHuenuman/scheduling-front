'use client';

import type { ReactNode } from 'react';
import { useShell } from '@/hooks/use-shell';
import { Skeleton } from '../ui/skeleton';
import { ErrorState } from '../ui/error-state';
import { Logo } from '../ui/logo';
import { NavLink } from './nav-link';
import { UserPicker } from './user-picker';
import { UserSwitcher } from './user-switcher';

export function AppShell({ children }: { children: ReactNode }) {
  const s = useShell();

  if (s.estado === 'cargando') {
    return (
      <div className="grid min-h-dvh place-items-center">
        <Skeleton className="h-12 w-64" />
      </div>
    );
  }
  if (s.estado === 'error') {
    return (
      <div className="grid min-h-dvh place-items-center">
        <ErrorState mensaje={s.mensajeError} onReintentar={s.reintentar} />
      </div>
    );
  }
  if (s.estado === 'elegir' || !s.usuario) return <UserPicker usuarios={s.usuarios} onElegir={s.elegirUsuario} />;

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[15.5rem_1fr]">
      <aside className="sticky top-0 hidden h-dvh flex-col border-r border-line bg-surface px-3 py-5 lg:flex">
        <div className="mb-6 flex items-center gap-3 px-2">
          <Logo />
          <div className="leading-tight">
            <p className="font-semibold text-ink">Agenda</p>
            <p className="text-xs text-ink-3">Ambulatoria</p>
          </div>
        </div>
        <nav aria-label="Principal" className="flex flex-col gap-1">
          {s.navegacion.map((item) => (
            <NavLink key={item.href} item={item} />
          ))}
        </nav>
        <p className="mt-auto px-2 text-xs text-ink-3">{s.centro?.nombre}</p>
      </aside>

      <div className="flex min-w-0 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-line bg-surface/90 px-4 backdrop-blur-md sm:px-8">
          <div className="flex items-center gap-3 lg:hidden">
            <Logo className="size-8" />
          </div>
          <p className="hidden truncate text-sm text-ink-2 lg:block">{s.centro?.nombre}</p>
          <UserSwitcher usuarios={s.usuarios} actual={s.usuario} onElegir={s.elegirUsuario} />
        </header>
        <nav aria-label="Principal" className="flex gap-1 overflow-x-auto border-b border-line bg-surface px-3 py-2 lg:hidden">
          {s.navegacion.map((item) => (
            <NavLink key={item.href} item={item} compacto />
          ))}
        </nav>
        <main id="contenido" className="mx-auto w-full max-w-[84rem] flex-1 px-4 py-6 sm:px-8 sm:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
