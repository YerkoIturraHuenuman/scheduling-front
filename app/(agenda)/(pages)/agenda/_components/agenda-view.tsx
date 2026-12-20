'use client';

import { CalendarX2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';
import { PageHeader } from '@/components/ui/page-header';
import { Skeleton } from '@/components/ui/skeleton';
import { useAgendaPage } from '../_hooks/use-agenda-page';
import { AvisoCupos } from './aviso-cupos';
import { BarraFecha } from './barra-fecha';
import { ChipsEstado } from './chips-estado';
import { TarjetaBox } from './tarjeta-box';

export function AgendaView() {
  const a = useAgendaPage();

  return (
    <>
      <PageHeader titulo="Agenda del día" descripcion="Citas por profesional y box, con el estado de cada una." />
      <BarraFecha
        fecha={a.fecha}
        esHoy={a.esHoy}
        onAnterior={a.anterior}
        onSiguiente={a.siguiente}
        onHoy={a.hoy}
        onFecha={a.irA}
        profesionalId={a.profesionalId}
        opcionesProfesional={a.opcionesProfesional}
        onProfesional={a.setProfesionalId}
      />

      {a.error ? (
        <Card>
          <ErrorState mensaje="No pudimos cargar la agenda de este día." onReintentar={a.reintentar} />
        </Card>
      ) : a.cargando ? (
        <div className="grid gap-4 lg:grid-cols-2 2xl:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-72 rounded-card" />
          ))}
        </div>
      ) : (
        <>
          {a.advertencias.map((m) => (
            <p key={m} role="status" className="mb-4 rounded-control bg-warn-50 px-4 py-2.5 text-sm text-warn-600">
              {m}
            </p>
          ))}
          {a.cuposAbiertos && a.cuposAbiertos.length > 0 && <AvisoCupos cupos={a.cuposAbiertos} />}
          {a.totalDelProfesional > 0 && (
            <div className="mb-4">
              <ChipsEstado conteo={a.conteo} total={a.totalDelProfesional} seleccionado={a.estado} onAlternar={a.alternarEstado} />
            </div>
          )}
          {a.boxes.length === 0 ? (
            <Card>
              <EmptyState
                icono={CalendarX2}
                titulo={a.sinFiltros ? 'No hay citas este día' : 'Ninguna cita coincide con el filtro'}
                descripcion={
                  a.sinFiltros ? 'Prueba con otra fecha: la agenda de datos cubre del 16 al 18 de diciembre.' : 'Quita los filtros para ver todas las citas del día.'
                }
                accion={
                  !a.sinFiltros && (
                    <Button variante="secundario" onClick={a.limpiarFiltros}>
                      Quitar filtros
                    </Button>
                  )
                }
              />
            </Card>
          ) : (
            <div className="anim-fade grid items-start gap-4 lg:grid-cols-2 2xl:grid-cols-3">
              {a.boxes.map((b) => (
                <TarjetaBox key={b.box} box={b} accionesDe={a.cambio.accionesDe} estaOcupada={a.cambio.estaEnProceso} onAccion={a.cambio.elegir} />
              ))}
            </div>
          )}
        </>
      )}
      <ConfirmDialog
        abierto={a.cambio.dialogoAbierto}
        titulo={a.cambio.dialogo.titulo}
        descripcion={a.cambio.dialogo.descripcion}
        confirmar={a.cambio.dialogo.confirmar}
        peligro
        cargando={a.cambio.enviando}
        onConfirmar={a.cambio.confirmar}
        onCancelar={a.cambio.descartar}
      />
    </>
  );
}
