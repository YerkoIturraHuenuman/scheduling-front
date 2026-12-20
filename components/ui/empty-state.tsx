import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

interface Props {
  icono: LucideIcon;
  titulo: string;
  descripcion: string;
  accion?: ReactNode;
}

/** Un estado vacío explica qué pasó y qué puede hacer la persona ahora. */
export function EmptyState({ icono: Icono, titulo, descripcion, accion }: Props) {
  return (
    <div className="flex flex-col items-center gap-3 px-6 py-12 text-center">
      <span className="grid size-12 place-items-center rounded-full bg-brand-50 text-brand-600">
        <Icono className="size-6" aria-hidden />
      </span>
      <div className="max-w-sm">
        <h3 className="font-semibold text-ink">{titulo}</h3>
        <p className="mt-1 text-sm text-ink-2">{descripcion}</p>
      </div>
      {accion}
    </div>
  );
}
