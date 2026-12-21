'use client';

import { Ticket } from 'lucide-react';
import { useRef } from 'react';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';
import { PageHeader } from '@/components/ui/page-header';
import { Sheet } from '@/components/ui/sheet';
import { Tabs } from '@/components/ui/tabs';
import { shortDate, time } from '@/utils/dates';
import { useSlotsPage } from '../_hooks/use-slots-page';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { SlotDetail } from './slot-detail';
import { SlotCard, SlotCardSkeleton } from './slot-card';
import { TABS } from '../../../_constants/slots-view.constants';

export function SlotsView() {
  const c = useSlotsPage();
  const openSlot = c.candidates.data?.slot;
  const confirmation = c.offers.confirmation;
  const lastDialog = useRef({ title: '', description: '', confirm: '', danger: false });
  let dialog = { title: '', description: '', confirm: '', danger: false };
  if (confirmation?.type === 'offer') {
    dialog = {
      title: `¿Ofrecer el cupo a ${confirmation.patientId}?`,
      description: `Quedará registrada la oferta a ${confirmation.patientId} en el historial y no se puede borrar. Si rechaza o no contesta, el cupo pasa a la siguiente persona de la lista.`,
      confirm: 'Sí, ofrecer',
      danger: false,
    };
  } else if (confirmation?.type === 'response') {
    const patientId = confirmation.offer.patientId;
    if (confirmation.response === 'accepted') {
      dialog = {
        title: '¿Confirmar que aceptó?',
        description: `Se agendará a ${patientId} en este horario y el cupo quedará recuperado. No se puede deshacer.`,
        confirm: 'Sí, aceptó',
        danger: false,
      };
    } else if (confirmation.response === 'rejected') {
      dialog = {
        title: '¿Registrar que rechazó?',
        description: `Se registrará que ${patientId} rechazó la oferta. El cupo pasa a la siguiente persona de la lista. No se puede deshacer.`,
        confirm: 'Sí, rechazó',
        danger: true,
      };
    } else {
      dialog = {
        title: '¿Registrar que no contestó?',
        description: `Se registrará que ${patientId} no contestó. El cupo pasa a la siguiente persona de la lista. No se puede deshacer.`,
        confirm: 'Sí, no contestó',
        danger: true,
      };
    }
  }
  if (confirmation) lastDialog.current = dialog;
  const shownDialog = confirmation ? dialog : lastDialog.current;

  return (
    <>
      <PageHeader title="Cupos liberados" description="Horas que quedaron libres por una cancelación. Elige una para ver a quién ofrecérsela." />
      <div className="mb-5">
        <Tabs label="Filtrar cupos" value={c.filter} onChange={c.setFilter} tabs={TABS} />
      </div>

      {c.error ? (
        <Card>
          <ErrorState message="No pudimos cargar los cupos." onRetry={c.retry} />
        </Card>
      ) : c.loading ? (
        <div className="grid gap-4 grid-cols-[repeat(auto-fill,minmax(min(100%,17rem),1fr))]" aria-busy="true">
          <span className="sr-only">Cargando cupos liberados…</span>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <SlotCardSkeleton key={i} />
          ))}
        </div>
      ) : c.slots.length === 0 ? (
        <Card>
          <EmptyState
            icon={Ticket}
            title={c.filter === 'recovered' ? 'Aún no hay cupos recuperados' : 'No hay cupos por ofrecer'}
            description="Cuando se cancele una cita con 60 minutos o más de anticipación, su hora aparecerá aquí."
          />
        </Card>
      ) : (
        <div className="anim-fade grid gap-4 grid-cols-[repeat(auto-fill,minmax(min(100%,17rem),1fr))]">
          {c.slots.map((slot) => (
            <SlotCard key={slot.id} slot={slot} onOpen={c.open} />
          ))}
        </div>
      )}

      <Sheet
        open={c.slotId !== null}
        onClose={c.close}
        title={openSlot ? `${openSlot.specialty.name} · ${time(openSlot.startsAt)}` : 'Cupo liberado'}
        description={openSlot ? `${shortDate(openSlot.startsAt)} · Box ${openSlot.room}` : undefined}
      >
        <SlotDetail
          candidates={c.candidates}
          offers={{
            list: c.offers.offers,
            pending: c.offers.pending,
            loading: c.offers.loading,
            offering: c.offers.offering,
            answering: c.offers.answering,
            offer: c.offers.offer,
            respond: c.offers.respond,
          }}
        />
      </Sheet>
      <ConfirmDialog
        open={confirmation !== null}
        title={shownDialog.title}
        description={shownDialog.description}
        confirm={shownDialog.confirm}
        danger={shownDialog.danger}
        loading={confirmation?.type === 'offer' ? c.offers.offering : c.offers.answering}
        onConfirm={c.offers.confirm}
        onCancel={c.offers.discard}
      />
    </>
  );
}
