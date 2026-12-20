'use client';

import { Ticket } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';
import { PageHeader } from '@/components/ui/page-header';
import { Sheet } from '@/components/ui/sheet';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs } from '@/components/ui/tabs';
import { fechaCorta, hora } from '@/utils/fechas';
import { useCuposPage } from '../_hooks/use-cupos-page';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { DetalleCupo } from './detalle-cupo';
import { TarjetaCupo } from './tarjeta-cupo';

const PESTANAS = [
  { valor: 'abierto', etiqueta: 'Por ofrecer' },
  { valor: 'recuperado', etiqueta: 'Recuperados' },
  { valor: 'todos', etiqueta: 'Todos' },
];

export function CuposView() {
  const c = useCuposPage();
  const cupoAbierto = c.candidatos.datos?.cupo;

  return (
    <>
      <PageHeader titulo="Cupos liberados" descripcion="Horas que quedaron libres por una cancelación. Elige una para ver a quién ofrecérsela." />
      <div className="mb-5">
        <Tabs etiqueta="Filtrar cupos" valor={c.filtro} onCambio={c.setFiltro} pestanas={PESTANAS} />
      </div>

      {c.error ? (
        <Card>
          <ErrorState mensaje="No pudimos cargar los cupos." onReintentar={c.reintentar} />
        </Card>
      ) : c.cargando ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-40 rounded-card" />
          ))}
        </div>
      ) : c.cupos.length === 0 ? (
        <Card>
          <EmptyState
            icono={Ticket}
            titulo={c.filtro === 'recuperado' ? 'Aún no hay cupos recuperados' : 'No hay cupos por ofrecer'}
            descripcion="Cuando se cancele una cita con 60 minutos o más de anticipación, su hora aparecerá aquí."
          />
        </Card>
      ) : (
        <div className="anim-fade grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {c.cupos.map((cupo) => (
            <TarjetaCupo key={cupo.id} cupo={cupo} onAbrir={c.abrir} />
          ))}
        </div>
      )}

      <Sheet
        abierto={c.cupoId !== null}
        onCerrar={c.cerrar}
        titulo={cupoAbierto ? `${cupoAbierto.especialidad.nombre} · ${hora(cupoAbierto.inicio)}` : 'Cupo liberado'}
        descripcion={cupoAbierto ? `${fechaCorta(cupoAbierto.inicio)} · Box ${cupoAbierto.box}` : undefined}
      >
        <DetalleCupo
          candidatos={c.candidatos}
          ofertas={{
            lista: c.ofertas.ofertas,
            pendiente: c.ofertas.pendiente,
            cargando: c.ofertas.cargando,
            ofreciendo: c.ofertas.ofreciendo,
            respondiendo: c.ofertas.respondiendo,
            ofrecer: c.ofertas.ofrecer,
            responder: c.ofertas.responder,
          }}
        />
      </Sheet>
      <ConfirmDialog
        abierto={c.ofertas.aConfirmar !== null}
        titulo="¿Confirmar que aceptó?"
        descripcion={`Se agendará a ${c.ofertas.aConfirmar?.pacienteId ?? 'la persona'} en este horario y el cupo quedará recuperado. No se puede deshacer.`}
        confirmar="Sí, aceptó"
        cargando={c.ofertas.respondiendo}
        onConfirmar={c.ofertas.confirmarAceptacion}
        onCancelar={c.ofertas.descartarAceptacion}
      />
    </>
  );
}
