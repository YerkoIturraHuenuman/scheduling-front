'use client';

import { ListChecks, MessageSquareText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';
import { Input } from '@/components/ui/input';
import { PageHeader } from '@/components/ui/page-header';
import { Paginador } from '@/components/ui/paginador';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs } from '@/components/ui/tabs';
import { useRecordatoriosPage } from '../_hooks/use-recordatorios-page';
import { OPCIONES_ENVIO } from '../../../_utils/recordatorios';
import { FilaRecordatorio } from './fila-recordatorio';

export function RecordatoriosView() {
  const r = useRecordatoriosPage();

  return (
    <>
      <PageHeader
        titulo="Recordatorios"
        descripcion="Citas que aún no se confirman, ordenadas para recordar primero a quienes más han faltado en los últimos 90 días."
        acciones={
          <>
            <label htmlFor="fecha-recordatorios" className="sr-only">
              Fecha de las citas
            </label>
            <Input id="fecha-recordatorios" type="date" value={r.fecha} onChange={(e) => r.cambiarFecha(e.target.value)} className="w-40" />
            <Button variante="primario" cargando={r.armando} onClick={r.armarCola}>
              <ListChecks className="size-4" aria-hidden />
              Armar cola
            </Button>
          </>
        }
      />
      <div className="mb-5">
        <Tabs etiqueta="Filtrar recordatorios" valor={r.filtro} onCambio={r.cambiarFiltro} pestanas={OPCIONES_ENVIO} />
      </div>

      <Card>
        {r.error ? (
          <ErrorState mensaje="No pudimos cargar los recordatorios." onReintentar={r.reintentar} />
        ) : r.cargando || !r.datos ? (
          <div className="flex flex-col gap-2 p-5">
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-14" />
            ))}
          </div>
        ) : r.datos.items.length === 0 ? (
          <EmptyState
            icono={MessageSquareText}
            titulo={r.filtro === 'enviado' ? 'Todavía no se envía ninguno' : 'No hay recordatorios por enviar'}
            descripcion="Arma la cola para esta fecha: se toman las citas que aún no están confirmadas y se ordenan por riesgo de inasistencia."
            accion={
              <Button variante="primario" cargando={r.armando} onClick={r.armarCola}>
                Armar cola
              </Button>
            }
          />
        ) : (
          <>
            <ol className="divide-y divide-line">
              {r.datos.items.map((item) => (
                <FilaRecordatorio key={item.id} recordatorio={item} enviando={r.estaEnviando(item.id)} onEnviar={r.enviar} />
              ))}
            </ol>
            <Paginador total={r.datos.total} singular="recordatorio" plural="recordatorios" pagina={r.pagina} paginas={r.paginas} onAnterior={r.anterior} onSiguiente={r.siguiente} />
          </>
        )}
      </Card>
    </>
  );
}
