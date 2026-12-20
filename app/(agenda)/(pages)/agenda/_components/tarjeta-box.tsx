import { Card } from '@/components/ui/card';
import type { BoxAgenda, CitaAgenda } from '../../../_services/agenda.service';
import { nombreProfesional } from '../../../_utils/agenda';
import type { AccionCita } from '../../../_utils/transiciones';
import type { EstadoCita } from '@/utils/estados';
import { FilaCita } from './fila-cita';

interface Props {
  box: BoxAgenda;
  accionesDe: (estado: EstadoCita) => AccionCita[];
  estaOcupada: (citaId: string) => boolean;
  onAccion: (cita: CitaAgenda, accion: AccionCita) => void;
}

export function TarjetaBox({ box, accionesDe, estaOcupada, onAccion }: Props) {
  return (
    <Card className="overflow-hidden">
      <header className="flex items-center gap-3 border-b border-line bg-surface-2 px-4 py-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-control bg-brand-600 text-sm font-semibold text-white">{box.box}</span>
        <div className="min-w-0">
          <h2 className="truncate font-semibold text-ink">{nombreProfesional(box.profesional.nombre)}</h2>
          <p className="truncate text-xs text-ink-3">{box.especialidad.nombre}</p>
        </div>
        <span className="ml-auto text-xs text-ink-3">{box.citas.length} citas</span>
      </header>
      <ul className="divide-y divide-line">
        {box.citas.map((c) => (
          <FilaCita key={c.id} cita={c} acciones={accionesDe(c.estado)} ocupada={estaOcupada(c.id)} onAccion={(a) => onAccion(c, a)} />
        ))}
      </ul>
    </Card>
  );
}
