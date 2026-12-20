import * as RadixTabs from '@radix-ui/react-tabs';
import { cn } from '@/utils/cn';

export interface Pestana {
  valor: string;
  etiqueta: string;
  cantidad?: number;
}

interface Props {
  valor: string;
  onCambio: (valor: string) => void;
  pestanas: Pestana[];
  etiqueta: string;
}

/** Pestañas que filtran una misma lista: el contenido lo pinta la página, no las pestañas. */
export function Tabs({ valor, onCambio, pestanas, etiqueta }: Props) {
  return (
    <RadixTabs.Root value={valor} onValueChange={onCambio}>
      <RadixTabs.List aria-label={etiqueta} className="inline-flex gap-1 rounded-control bg-brand-100/60 p-1">
        {pestanas.map((p) => (
          <RadixTabs.Trigger
            key={p.valor}
            value={p.valor}
            className={cn(
              'inline-flex h-8 items-center gap-2 rounded-lg px-3 text-sm font-medium text-ink-2 transition-[background-color,color,box-shadow] duration-150',
              'data-[state=active]:bg-surface data-[state=active]:text-brand-800 data-[state=active]:shadow-sm [@media(hover:hover)]:hover:text-brand-800',
            )}
          >
            {p.etiqueta}
            {p.cantidad !== undefined && <span className="text-xs text-ink-3">{p.cantidad}</span>}
          </RadixTabs.Trigger>
        ))}
      </RadixTabs.List>
    </RadixTabs.Root>
  );
}
