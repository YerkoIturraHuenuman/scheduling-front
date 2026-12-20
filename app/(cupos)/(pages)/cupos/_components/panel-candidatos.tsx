import { UsersRound } from 'lucide-react';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';
import { Skeleton } from '@/components/ui/skeleton';
import type { CandidatosDeCupo } from '../../../_services/cupos.service';
import { FilaCandidato } from './fila-candidato';
import { ListaOmitidos } from './lista-omitidos';

interface Props {
  datos?: CandidatosDeCupo;
  cargando: boolean;
  error: Error | null;
  onReintentar: () => void;
}

export function PanelCandidatos({ datos, cargando, error, onReintentar }: Props) {
  if (error) return <ErrorState mensaje="No pudimos cargar a quién ofrecer este cupo." onReintentar={onReintentar} />;
  if (cargando || !datos) {
    return (
      <div className="flex flex-col gap-3">
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} className="h-24 rounded-card" />
        ))}
      </div>
    );
  }
  return (
    <>
      <p className="mb-4 text-sm text-ink-2">
        {datos.totalElegibles === 0
          ? 'Nadie de la lista de espera cumple las condiciones para este cupo.'
          : `Se ofrece en este orden: primero quien tiene mayor prioridad y, si empatan, quien espera hace más tiempo. ${datos.totalElegibles} ${datos.totalElegibles === 1 ? 'persona puede' : 'personas pueden'} tomarlo.`}
      </p>
      {datos.candidatos.length === 0 ? (
        <EmptyState icono={UsersRound} titulo="Sin candidatos" descripcion="Cuando alguien entre a la lista de espera de esta especialidad aparecerá aquí." />
      ) : (
        <ol className="flex flex-col gap-3">
          {datos.candidatos.map((c) => (
            <FilaCandidato key={c.listaEsperaId} candidato={c} />
          ))}
        </ol>
      )}
      <ListaOmitidos omitidos={datos.omitidos} />
    </>
  );
}
