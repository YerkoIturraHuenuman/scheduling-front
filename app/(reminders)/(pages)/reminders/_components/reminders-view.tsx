'use client';

import { MessageSquareText, SearchX } from 'lucide-react';
import { useRef } from 'react';
import { Card } from '@/components/ui/card';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';
import { Input } from '@/components/ui/input';
import { PageHeader } from '@/components/ui/page-header';
import { Paginator } from '@/components/ui/paginator';
import { SearchBox } from '@/components/ui/search-box';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs } from '@/components/ui/tabs';
import { useRemindersPage } from '../_hooks/use-reminders-page';
import { DELIVERY_OPTIONS, REMINDERS_SEARCH_PLACEHOLDER } from '../../../_constants/reminders.constants';
import type { Reminder } from '../../../_services/reminders.service';
import { ReminderRow, ReminderRowSkeleton } from './reminder-row';

export function RemindersView() {
  const r = useRemindersPage();
  const lastToSend = useRef<Reminder | null>(null);
  if (r.toSend) lastToSend.current = r.toSend;
  const shownToSend = r.toSend ?? lastToSend.current;

  return (
    <>
      <PageHeader
        title="Recordatorios"
        description="Citas que aún no se confirman, ordenadas por riesgo de inasistencia (1 se contacta primero)."
        actions={
          <>
            <label htmlFor="reminders-date" className="sr-only">
              Fecha de las citas
            </label>
            <Input id="reminders-date" type="date" value={r.date} onChange={(e) => r.changeDate(e.target.value)} className="w-40" />
          </>
        }
      />
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <Tabs label="Filtrar recordatorios" value={r.filter} onChange={r.changeFilter} tabs={DELIVERY_OPTIONS} />
        <SearchBox value={r.search} onChange={r.changeSearch} label="Buscar recordatorios" placeholder={REMINDERS_SEARCH_PLACEHOLDER} className="w-full sm:w-80" />
      </div>

      <Card className="overflow-hidden">
        {r.error ? (
          <ErrorState message="No pudimos cargar los recordatorios." onRetry={r.retry} />
        ) : r.loading || !r.data ? (
          <div aria-busy="true">
            <span className="sr-only">Cargando recordatorios…</span>
            <div className="grid grid-cols-[5rem_minmax(0,1fr)_auto] items-center gap-x-4 border-b border-line bg-surface-2 px-5 py-2.5">
              <Skeleton className="h-3 w-16" />
              <Skeleton className="h-3 w-28" />
              <Skeleton className="h-3 w-14 justify-self-end" />
            </div>
            <ul className="divide-y divide-line">
              {[0, 1, 2, 3, 4].map((i) => (
                <ReminderRowSkeleton key={i} />
              ))}
            </ul>
          </div>
        ) : r.data.items.length === 0 && r.searching ? (
          <EmptyState icon={SearchX} title="No encontramos recordatorios con esa búsqueda" description="Prueba con otro nombre, especialidad o profesional." />
        ) : r.data.items.length === 0 ? (
          <EmptyState
            icon={MessageSquareText}
            title={r.filter === 'sent' ? 'Todavía no se envía ninguno' : 'No hay recordatorios por enviar'}
            description={
              r.filter === 'sent'
                ? 'Los recordatorios enviados para esta fecha aparecerán aquí.'
                : 'Cuando haya citas por confirmar para esta fecha, aparecerán aquí automáticamente en orden de prioridad.'
            }
          />
        ) : (
          <>
            <div className="grid grid-cols-[5rem_minmax(0,1fr)_auto] items-center gap-x-4 border-b border-line bg-surface-2 px-5 py-2.5 text-xs font-medium text-ink-3">
              <span>Prioridad</span>
              <span>Paciente y cita</span>
              <span className="text-right">Acción</span>
            </div>
            <ol className="divide-y divide-line">
              {r.data.items.map((item) => (
                <ReminderRow key={item.id} reminder={item} sending={r.isSending(item.id)} onSend={r.send} />
              ))}
            </ol>
            <Paginator total={r.data.total} singular="recordatorio" plural="recordatorios" page={r.page} pages={r.pages} onPrevious={r.previous} onNext={r.next} />
          </>
        )}
      </Card>
      <ConfirmDialog
        open={r.toSend !== null}
        title="¿Enviar el recordatorio?"
        description={`Se enviará el recordatorio a ${shownToSend?.patientId ?? 'el paciente'} y quedará marcado como enviado. No se puede deshacer.`}
        confirm="Sí, enviar"
        loading={r.toSend ? r.isSending(r.toSend.id) : false}
        onConfirm={r.confirmSend}
        onCancel={r.cancelSend}
      />
    </>
  );
}
