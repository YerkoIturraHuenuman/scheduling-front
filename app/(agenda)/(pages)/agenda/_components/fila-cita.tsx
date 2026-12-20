import { RiesgoMarca } from '@/components/riesgo-marca';
import { hora } from '@/utils/fechas';
import type { CitaAgenda } from '../../../_services/agenda.service';
import { EstadoBadge } from './estado-badge';

export function FilaCita({ cita }: { cita: CitaAgenda }) {
  const { paciente } = cita;
  return (
    <li className="grid grid-cols-[3.25rem_1fr_auto] items-center gap-x-3 gap-y-1 px-4 py-2.5 sm:grid-cols-[3.5rem_minmax(0,1fr)_auto]">
      <span className="font-medium text-ink">{hora(cita.inicio)}</span>
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="font-mono text-[0.8125rem] font-medium text-ink">{paciente.id}</span>
          {paciente.riesgoInasistencia && <RiesgoMarca inasistencias90d={paciente.inasistencias90d} />}
        </div>
        <p className="truncate text-xs text-ink-3">{cita.tipoConsulta.nombre}</p>
      </div>
      <div className="flex items-center gap-2">
        <EstadoBadge estado={cita.estado} />
      </div>
    </li>
  );
}
