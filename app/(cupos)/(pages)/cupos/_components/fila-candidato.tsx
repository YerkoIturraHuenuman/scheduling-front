import { Badge } from '@/components/ui/badge';
import { fechaDMA } from '@/utils/fechas';
import type { Candidato } from '../../../_services/cupos.service';
import { TONO_PRIORIDAD } from '../../../_utils/cupos';

export function FilaCandidato({ candidato }: { candidato: Candidato }) {
  return (
    <li className="flex gap-4 rounded-card border border-line bg-surface p-4">
      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-brand-100 text-sm font-semibold text-brand-800" aria-label={`Lugar ${candidato.posicion}`}>
        {candidato.posicion}
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-sm font-semibold text-ink">{candidato.pacienteId}</span>
          <Badge tono={TONO_PRIORIDAD[candidato.prioridad] ?? 'neutro'}>Prioridad {candidato.prioridad}</Badge>
          <span className="text-xs text-ink-3">En espera desde {fechaDMA(candidato.fechaIngreso)}</span>
        </div>
        <p className="mt-1.5 text-sm text-ink-2">{candidato.motivo}</p>
      </div>
    </li>
  );
}
