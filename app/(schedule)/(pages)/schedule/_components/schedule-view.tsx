'use client';

import { CalendarX2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';
import { PageHeader } from '@/components/ui/page-header';
import { useSchedulePage } from '../_hooks/use-schedule-page';
import { SlotsNotice } from './slots-notice';
import { DateBar } from './date-bar';
import { ChipsStatus } from './chips-status';
import { RoomCard } from './room-card';
import { LoadMore } from './load-more';
import { ScheduleFiltersSkeleton, ScheduleGridSkeleton } from './schedule-skeletons';

export function ScheduleView() {
  const a = useSchedulePage();

  return (
    <>
      <PageHeader title="Agenda del día" description="Citas por profesional y box, con el estado de cada una." />
      <DateBar
        date={a.date}
        isToday={a.isToday}
        onPrevious={a.previous}
        onNext={a.next}
        onToday={a.today}
        onDate={a.goTo}
        professionalId={a.professionalId}
        professionalOptions={a.professionalOptions}
        onProfessional={a.setProfessionalId}
      />

      {a.error ? (
        <Card>
          <ErrorState message="No pudimos cargar la agenda de este día." onRetry={a.retry} />
        </Card>
      ) : a.loading ? (
        <div className="anim-fade">
          <ScheduleFiltersSkeleton />
          <ScheduleGridSkeleton count={6} />
        </div>
      ) : (
        <>
          {a.warnings.map((m) => (
            <p key={m} role="status" className="mb-4 rounded-control bg-warn-50 px-4 py-2.5 text-sm text-warn-600">
              {m}
            </p>
          ))}
          {a.openSlots && a.openSlots.length > 0 && <SlotsNotice slots={a.openSlots} />}
          {a.professionalTotal > 0 && (
            <div className="mb-4">
              <ChipsStatus count={a.count} total={a.professionalTotal} selected={a.status} onToggle={a.toggleStatus} />
            </div>
          )}
          {a.rooms.length === 0 ? (
            <Card>
              <EmptyState
                icon={CalendarX2}
                title={a.noFilters ? 'No hay citas este día' : 'Ninguna cita coincide con el filtro'}
                description={
                  a.noFilters ? 'Prueba con otra fecha: la agenda de datos cubre del 16 al 18 de diciembre.' : 'Quita los filtros para ver todas las citas del día.'
                }
                action={
                  !a.noFilters && (
                    <Button variant="secondary" onClick={a.clearFilters}>
                      Quitar filtros
                    </Button>
                  )
                }
              />
            </Card>
          ) : (
            <>
              <div className="anim-fade grid items-start gap-4 grid-cols-[repeat(auto-fill,minmax(min(100%,25rem),1fr))]">
                {a.rooms.map((b) => (
                  <RoomCard
                    key={`${b.room}-${b.professional.id}`}
                    room={b}
                    nowMs={a.change.nowMs}
                    inProcessId={a.change.inProcessId}
                    onAction={a.change.choose}
                  />
                ))}
              </div>
              <LoadMore hasMore={a.hasNextPage} loading={a.fetchingNextPage} onLoadMore={a.fetchNextPage} />
            </>
          )}
        </>
      )}
      <ConfirmDialog
        open={a.change.openDialog}
        title={a.change.dialog.title}
        description={a.change.dialog.description}
        confirm={a.change.dialog.confirm}
        danger
        loading={a.change.sending}
        onConfirm={a.change.confirm}
        onCancel={a.change.discard}
      />
    </>
  );
}
