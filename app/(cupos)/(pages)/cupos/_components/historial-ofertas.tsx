import { Badge } from '@/components/ui/badge';
import { fechaHora } from '@/utils/fechas';
import { ETIQUETA_RESPUESTA, TONO_RESPUESTA } from '@/utils/respuestas-oferta';
import type { Oferta } from '../../../_services/cupos.service';


/** Cada oferta queda registrada y no se puede borrar ni editar (R5): aquí solo se lee. */
export function HistorialOfertas({ ofertas }: { ofertas: Oferta[] }) {
  if (ofertas.length === 0) return <p className="text-sm text-ink-3">Este cupo todavía no se ha ofrecido a nadie.</p>;
  return (
    <ol className="flex flex-col divide-y divide-line rounded-card border border-line bg-surface">
      {ofertas.map((o) => (
        <li key={o.id} className="flex items-start gap-3 px-4 py-3">
          <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-brand-50 text-xs font-semibold text-ink-2">{o.orden}</span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-sm font-semibold text-ink">{o.pacienteId}</span>
              <Badge tono={TONO_RESPUESTA[o.respuesta]}>{ETIQUETA_RESPUESTA[o.respuesta]}</Badge>
            </div>
            <p className="mt-0.5 text-xs text-ink-3">
              Ofrecida {fechaHora(o.ofrecidaEn)} por {o.ofrecidaPor}
              {o.respondidaEn && ` · respondida ${fechaHora(o.respondidaEn)} por ${o.respondidaPor}`}
            </p>
          </div>
        </li>
      ))}
    </ol>
  );
}
