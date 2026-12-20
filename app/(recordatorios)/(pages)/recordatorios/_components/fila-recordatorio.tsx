import { CircleCheck, Send } from 'lucide-react';
import { RiesgoMarca } from '@/components/riesgo-marca';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { fechaHora, hora } from '@/utils/fechas';
import type { Recordatorio } from '../../../_services/recordatorios.service';

interface Props {
  recordatorio: Recordatorio;
  enviando: boolean;
  onEnviar: (id: number) => void;
}

export function FilaRecordatorio({ recordatorio: r, enviando, onEnviar }: Props) {
  return (
    <li className="grid grid-cols-[2.25rem_minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 px-5 py-4">
      <span className="grid size-9 place-items-center rounded-full bg-brand-100 text-sm font-semibold text-brand-800" aria-label={`Lugar ${r.posicion} de la cola`}>
        {r.posicion}
      </span>
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="font-mono text-sm font-semibold text-ink">{r.pacienteId}</span>
          <span className="text-sm text-ink-2">
            {hora(r.inicioCita)} · {r.especialidad} · Box {r.box}
          </span>
          {r.riesgoInasistencia && <RiesgoMarca inasistencias90d={r.inasistencias90d} />}
        </div>
        <p className="mt-1 text-sm text-ink-3">{r.motivo}</p>
      </div>
      {r.estado === 'enviado' ? (
        <div className="text-right">
          <Badge tono="ok">
            <CircleCheck className="size-3" aria-hidden />
            Enviado
          </Badge>
          {r.enviadoEn && <p className="mt-1 text-xs text-ink-3">{fechaHora(r.enviadoEn)}</p>}
        </div>
      ) : (
        <Button variante="primario" tamano="sm" cargando={enviando} onClick={() => onEnviar(r.id)} aria-label={`Enviar recordatorio a ${r.pacienteId}`}>
          <Send className="size-4" aria-hidden />
          Enviar
        </Button>
      )}
    </li>
  );
}
