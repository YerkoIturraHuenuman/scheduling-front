import * as Menu from '@radix-ui/react-dropdown-menu';
import { Ellipsis } from 'lucide-react';
import { cn } from '@/utils/cn';
import type { AccionCita } from '../../../_utils/transiciones';

interface Props {
  paciente: string;
  acciones: AccionCita[];
  deshabilitado: boolean;
  onElegir: (accion: AccionCita) => void;
}

/** Solo ofrece lo que tiene sentido desde el estado actual; los estados finales no muestran menú. */
export function AccionesCita({ paciente, acciones, deshabilitado, onElegir }: Props) {
  if (acciones.length === 0) return <span className="size-8" aria-hidden />;
  return (
    <Menu.Root>
      <Menu.Trigger
        disabled={deshabilitado}
        aria-label={`Registrar cambio de estado de ${paciente}`}
        className="grid size-8 place-items-center rounded-control text-ink-3 transition-[background-color,color,transform] duration-150 active:scale-95 disabled:opacity-50 data-[state=open]:bg-brand-100 data-[state=open]:text-brand-700 [@media(hover:hover)]:hover:bg-brand-50 [@media(hover:hover)]:hover:text-brand-700"
      >
        <Ellipsis className="size-5" aria-hidden />
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Content align="end" sideOffset={6} className="pop-content z-[60] min-w-56 rounded-card border border-line bg-surface p-1.5 shadow-pop">
          {acciones.map((a, i) => (
            <div key={a.estado}>
              {a.peligro && i > 0 && !acciones[i - 1].peligro && <Menu.Separator className="my-1 h-px bg-line" />}
              <Menu.Item
                onSelect={() => onElegir(a)}
                className={cn(
                  'flex cursor-default items-center rounded-lg px-2.5 py-2 text-sm outline-none',
                  a.peligro ? 'text-bad-600 data-[highlighted]:bg-bad-50' : 'text-ink data-[highlighted]:bg-brand-50 data-[highlighted]:text-brand-800',
                )}
              >
                {a.etiqueta}
              </Menu.Item>
            </div>
          ))}
        </Menu.Content>
      </Menu.Portal>
    </Menu.Root>
  );
}
