import { Info } from 'lucide-react';
import type { Omitido } from '../../../_services/cupos.service';

/** Quienes esperan lo mismo pero no se ofrecen: se explica por qué para que nadie dude de la lista (R4). */
export function ListaOmitidos({ omitidos }: { omitidos: Omitido[] }) {
  if (omitidos.length === 0) return null;
  return (
    <details className="group mt-6 rounded-card border border-line bg-surface-2">
      <summary className="flex cursor-pointer items-center gap-2 px-4 py-3 text-sm font-medium text-ink-2 [@media(hover:hover)]:hover:text-brand-700">
        <Info className="size-4" aria-hidden />
        {omitidos.length === 1 ? '1 persona no entra en este cupo' : `${omitidos.length} personas no entran en este cupo`}
      </summary>
      <ul className="divide-y divide-line border-t border-line">
        {omitidos.map((o) => (
          <li key={o.pacienteId} className="px-4 py-3 text-sm">
            <span className="font-mono font-semibold text-ink">{o.pacienteId}</span>
            <span className="text-ink-3"> · Prioridad {o.prioridad}</span>
            <p className="mt-0.5 text-ink-2">{o.motivo}</p>
          </li>
        ))}
      </ul>
    </details>
  );
}
