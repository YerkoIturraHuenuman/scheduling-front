import { ErrorState } from '@/components/ui/error-state';
import { Skeleton } from '@/components/ui/skeleton';
import type { CandidatosDeCupo, Oferta, RespuestaRegistrable } from '../../../_services/cupos.service';
import { BloqueOferta } from './bloque-oferta';
import { HistorialOfertas } from './historial-ofertas';
import { PanelCandidatos } from './panel-candidatos';

interface Props {
  candidatos: { datos?: CandidatosDeCupo; cargando: boolean; error: Error | null; reintentar: () => void };
  ofertas: {
    lista: Oferta[];
    pendiente?: Oferta;
    cargando: boolean;
    ofreciendo: boolean;
    respondiendo: boolean;
    ofrecer: () => void;
    responder: (oferta: Oferta, respuesta: RespuestaRegistrable) => void;
  };
}

/** Contenido del panel de un cupo: qué hacer ahora, qué pasó hasta ahora y quién sigue. */
export function DetalleCupo({ candidatos, ofertas }: Props) {
  const cupo = candidatos.datos?.cupo;

  if (candidatos.error) return <ErrorState mensaje="No pudimos cargar este cupo." onReintentar={candidatos.reintentar} />;
  if (!cupo) return <Skeleton className="h-40 rounded-card" />;

  return (
    <div className="flex flex-col gap-6">
      <BloqueOferta
        cupo={cupo}
        pendiente={ofertas.pendiente}
        siguiente={candidatos.datos?.candidatos[0]?.pacienteId}
        ofreciendo={ofertas.ofreciendo}
        respondiendo={ofertas.respondiendo}
        onOfrecer={ofertas.ofrecer}
        onResponder={ofertas.responder}
      />
      <section aria-labelledby="titulo-historial">
        <h3 id="titulo-historial" className="mb-2 text-sm font-semibold text-ink">
          Historial de ofertas
        </h3>
        {ofertas.cargando ? <Skeleton className="h-16 rounded-card" /> : <HistorialOfertas ofertas={ofertas.lista} />}
      </section>
      {cupo.estado === 'abierto' && (
        <section aria-labelledby="titulo-candidatos">
          <h3 id="titulo-candidatos" className="mb-2 text-sm font-semibold text-ink">
            Quién sigue en la lista
          </h3>
          <PanelCandidatos datos={candidatos.datos} cargando={candidatos.cargando} error={candidatos.error} onReintentar={candidatos.reintentar} />
        </section>
      )}
    </div>
  );
}
