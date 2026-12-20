import { RiesgoMarca } from '@/components/riesgo-marca';
import { cn } from '@/utils/cn';
import { hora } from '@/utils/fechas';
import type { CitaAgenda } from '../../../_services/agenda.service';
import type { AccionCita } from '../../../_utils/transiciones';
import { AccionesCita } from './acciones-cita';
import { EstadoBadge } from './estado-badge';

interface Props {
  cita: CitaAgenda;
  acciones: AccionCita[];
  ocupada: boolean;
  onAccion: (accion: AccionCita) => void;
}

export function FilaCita({ cita, acciones, ocupada, onAccion }: Props) {
  const { paciente } = cita;
  return (
    <li
      aria-busy={ocupada}
      className={cn(
        'grid grid-cols-[3.25rem_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 px-4 py-2.5 transition-opacity duration-150 sm:grid-cols-[3.5rem_minmax(0,1fr)_auto]',
        ocupada && 'opacity-60',
      )}
    >
      <span className="font-medium text-ink">{hora(cita.inicio)}</span>
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="font-mono text-[0.8125rem] font-medium text-ink">{paciente.id}</span>
          {paciente.riesgoInasistencia && <RiesgoMarca inasistencias90d={paciente.inasistencias90d} />}
        </div>
        <p className="truncate text-xs text-ink-3">{cita.tipoConsulta.nombre}</p>
      </div>
      <div className="flex items-center gap-1.5">
        <EstadoBadge estado={cita.estado} />
        <AccionesCita paciente={paciente.id} acciones={acciones} deshabilitado={ocupada} onElegir={onAccion} />
      </div>
    </li>
  );
}
