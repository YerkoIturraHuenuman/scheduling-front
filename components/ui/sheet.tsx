import * as Dialog from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import type { ReactNode } from 'react';

interface Props {
  abierto: boolean;
  onCerrar: () => void;
  titulo: string;
  descripcion?: string;
  children: ReactNode;
  pie?: ReactNode;
}

/** Panel lateral para tareas que necesitan foco sin sacar a la persona de la pantalla (ofertas, detalle). */
export function Sheet({ abierto, onCerrar, titulo, descripcion, children, pie }: Props) {
  return (
    <Dialog.Root open={abierto} onOpenChange={(o) => !o && onCerrar()}>
      <Dialog.Portal>
        <Dialog.Overlay className="sheet-overlay fixed inset-0 z-40 bg-brand-900/35" />
        <Dialog.Content
          className="sheet-content fixed inset-y-0 right-0 z-50 flex w-full max-w-[34rem] flex-col border-l border-line bg-surface shadow-pop focus:outline-none"
          aria-describedby={descripcion ? undefined : undefined}
        >
          <div className="flex items-start justify-between gap-4 border-b border-line px-6 py-4">
            <div className="min-w-0">
              <Dialog.Title className="text-lg font-semibold text-ink">{titulo}</Dialog.Title>
              {descripcion ? (
                <Dialog.Description className="mt-0.5 text-sm text-ink-2">{descripcion}</Dialog.Description>
              ) : (
                <Dialog.Description className="sr-only">{titulo}</Dialog.Description>
              )}
            </div>
            <Dialog.Close
              aria-label="Cerrar panel"
              className="-mr-2 grid size-9 shrink-0 place-items-center rounded-control text-ink-2 transition-colors hover:bg-brand-50 hover:text-brand-700"
            >
              <X className="size-5" aria-hidden />
            </Dialog.Close>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto px-6 py-5">{children}</div>
          {pie && <div className="border-t border-line bg-surface-2 px-6 py-4">{pie}</div>}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
