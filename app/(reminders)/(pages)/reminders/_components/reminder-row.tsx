import { CircleCheck, Send } from 'lucide-react';
import { RiskBadge } from '@/components/risk-badge';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { dateTime, time } from '@/utils/dates';
import type { Reminder } from '../../../_services/reminders.service';

interface Props {
  reminder: Reminder;
  sending: boolean;
  onSend: (id: number) => void;
}

export function ReminderRow({ reminder: r, sending, onSend }: Props) {
  return (
    <li className="grid grid-cols-[5rem_minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 px-5 py-4">
      <span className="grid size-9 place-items-center rounded-full bg-brand-100 text-sm font-semibold text-brand-800" aria-label={`Prioridad ${r.position} de la cola`}>
        {r.position}
      </span>
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="font-mono text-sm font-semibold text-ink">{r.patientId}</span>
          <span className="text-sm text-ink-2">
            {time(r.appointmentStartsAt)} · {r.specialty} · Box {r.room}
          </span>
          {r.noShowRisk && <RiskBadge noShows90d={r.noShows90d} />}
        </div>
        <p className="mt-1 text-sm text-ink-3">{r.reason}</p>
      </div>
      {r.status === 'sent' ? (
        <div className="text-right">
          <Badge tone="ok">
            <CircleCheck className="size-3" aria-hidden />
            Enviado
          </Badge>
          {r.sentAt && <p className="mt-1 text-xs text-ink-3">{dateTime(r.sentAt)}</p>}
        </div>
      ) : (
        <Button variant="primary" size="sm" loading={sending} onClick={() => onSend(r.id)} aria-label={`Enviar recordatorio a ${r.patientId}`}>
          <Send className="size-4" aria-hidden />
          Enviar
        </Button>
      )}
    </li>
  );
}

export function ReminderRowSkeleton() {
  return (
    <li className="grid grid-cols-[5rem_minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 px-5 py-4">
      <Skeleton className="size-9 rounded-full" />
      <div className="min-w-0 space-y-2">
        <div className="flex flex-wrap items-center gap-3">
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-3.5 w-48 max-w-full" />
        </div>
        <Skeleton className="h-3.5 w-56 max-w-full" />
      </div>
      <Skeleton className="h-9 w-24 rounded-control" />
    </li>
  );
}
