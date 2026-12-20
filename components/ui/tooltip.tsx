import * as RadixTooltip from '@radix-ui/react-tooltip';
import type { ReactNode } from 'react';

interface Props {
  texto: string;
  children: ReactNode;
}

/** El proveedor (en Providers) usa delay inicial y salta la espera al pasar entre tooltips contiguos. */
export function Tooltip({ texto, children }: Props) {
  return (
    <RadixTooltip.Root>
      <RadixTooltip.Trigger asChild>{children}</RadixTooltip.Trigger>
      <RadixTooltip.Portal>
        <RadixTooltip.Content
          sideOffset={6}
          className="pop-content z-[70] max-w-64 rounded-lg bg-brand-900 px-2.5 py-1.5 text-xs text-white shadow-pop"
        >
          {texto}
        </RadixTooltip.Content>
      </RadixTooltip.Portal>
    </RadixTooltip.Root>
  );
}
