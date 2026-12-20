'use client';

import { Lock } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';
import { PageHeader } from '@/components/ui/page-header';
import { Skeleton } from '@/components/ui/skeleton';
import { usePanelPage } from '../_hooks/use-panel-page';
import { FiltrosPeriodo } from './filtros-periodo';
import { GraficoOfertas } from './grafico-ofertas';
import { HorasPerdidas } from './horas-perdidas';
import { TablaOfertas } from './tabla-ofertas';
import { TarjetasResumen } from './tarjetas-resumen';

export function PanelView() {
  const p = usePanelPage();

  if (!p.esJefa) {
    return (
      <Card>
        <EmptyState icono={Lock} titulo="Este panel es para la jefa del centro" descripcion="Cambia de usuario desde el menú de arriba si necesitas verlo." />
      </Card>
    );
  }

  return (
    <>
      <PageHeader titulo="Panel de recuperación" descripcion="Cuántas horas se liberan, cuántas se recuperan con la lista de espera y qué respondió cada persona." />
      <FiltrosPeriodo
        desde={p.periodo.desde}
        hasta={p.periodo.hasta}
        error={p.errorPeriodo}
        onDesde={p.cambiarDesde}
        onHasta={p.cambiarHasta}
        onHoy={p.soloHoy}
        onTresDias={p.tresDias}
      />

      {p.errorPeriodo ? null : p.resumen.error ? (
        <Card>
          <ErrorState mensaje="No pudimos cargar el resumen del período." onReintentar={p.resumen.reintentar} />
        </Card>
      ) : p.resumen.cargando || !p.resumen.datos ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-32 rounded-card" />
          ))}
        </div>
      ) : (
        <div className="anim-fade flex flex-col gap-6">
          <TarjetasResumen resumen={p.resumen.datos} />
          <div className="grid gap-6 lg:grid-cols-2">
            <GraficoOfertas ofertas={p.resumen.datos.ofertas} />
            <HorasPerdidas resumen={p.resumen.datos} />
          </div>
        </div>
      )}

      {!p.errorPeriodo && (
        <div className="mt-6">
          <TablaOfertas
            datos={p.ofertas.datos}
            cargando={p.ofertas.cargando}
            error={p.ofertas.error}
            respuesta={p.ofertas.respuesta}
            pagina={p.ofertas.pagina}
            paginas={p.ofertas.paginas}
            onReintentar={p.ofertas.reintentar}
            onRespuesta={p.ofertas.cambiarRespuesta}
            onAnterior={p.ofertas.anterior}
            onSiguiente={p.ofertas.siguiente}
          />
        </div>
      )}
    </>
  );
}
