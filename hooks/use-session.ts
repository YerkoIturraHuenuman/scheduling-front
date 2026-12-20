'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface Sesion {
  /** Sin login real: se elige quién actúa de una lista. */
  usuarioId: string | null;
  elegirUsuario: (id: string) => void;
  salir: () => void;
}

export const useSession = create<Sesion>()(
  persist(
    (set) => ({
      usuarioId: null,
      elegirUsuario: (id) => set({ usuarioId: id }),
      salir: () => set({ usuarioId: null }),
    }),
    { name: 'agenda-sesion', skipHydration: true },
  ),
);
