import { cn } from '@/utils/cn';
import { ETIQUETA_ESTADO, type EstadoCita } from '@/utils/estados';
import { ORDEN_ESTADOS } from '../../../_utils/agenda';

interface Props {
  conteo: Record<EstadoCita, number>;
  total: number;
  seleccionado: EstadoCita | null;
  onAlternar: (estado: EstadoCita) => void;
}

/** Resumen del día que además filtra: cada estado es un botón con su cantidad. */
export function ChipsEstado({ conteo, total, seleccionado, onAlternar }: Props) {
  return (
    <div role="group" aria-label="Filtrar por estado" className="flex flex-wrap items-center gap-2">
      <span className="mr-1 text-sm text-ink-2">{total} citas</span>
      {ORDEN_ESTADOS.filter((e) => conteo[e] > 0).map((e) => (
        <button
          key={e}
          type="button"
          aria-pressed={seleccionado === e}
          onClick={() => onAlternar(e)}
          className={cn(
            'inline-flex h-8 items-center gap-2 rounded-full border px-3 text-[0.8125rem] font-medium transition-[background-color,border-color,color,transform] duration-150 active:scale-[0.97]',
            seleccionado === e
              ? 'border-brand-600 bg-brand-600 text-white'
              : 'border-line-strong bg-surface text-ink-2 [@media(hover:hover)]:hover:border-brand-300 [@media(hover:hover)]:hover:bg-brand-50',
          )}
        >
          {ETIQUETA_ESTADO[e]}
          <span className={cn('tabular-nums', seleccionado === e ? 'text-brand-100' : 'text-ink-3')}>{conteo[e]}</span>
        </button>
      ))}
    </div>
  );
}
