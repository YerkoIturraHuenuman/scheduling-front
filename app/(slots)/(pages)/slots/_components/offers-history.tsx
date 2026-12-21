import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { dateTime } from '@/utils/dates';
import { RESPONSE_LABEL, RESPONSE_TONE } from '@/constants/offer-responses.constants';
import { useAppContext } from '@/hooks/use-app-context';
import { shortName } from '@/utils/users';
import type { Offer } from '../../../_services/slots.service';

export function OffersHistory({ offers }: { offers: Offer[] }) {
  const { users } = useAppContext();
  const userName = (id: string | null) => (id ? shortName(users.find((u) => u.id === id)?.name ?? id) : '');
  if (offers.length === 0) return <p className="text-sm text-ink-3">Este cupo todavía no se ha ofrecido a nadie.</p>;
  return (
    <ol className="flex flex-col divide-y divide-line rounded-card border border-line bg-surface">
      {[...offers].reverse().map((o) => (
        <li key={o.id} className="flex items-start gap-3 px-4 py-3">
          <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-brand-50 text-xs font-semibold text-ink-2">{o.order}</span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-sm font-semibold text-ink">{o.patientId}</span>
              <Badge tone={RESPONSE_TONE[o.response]}>{RESPONSE_LABEL[o.response]}</Badge>
            </div>
            <p className="mt-0.5 text-xs text-ink-3">
              Ofrecida {dateTime(o.offeredAt)} por {userName(o.offeredBy)}
              {o.answeredAt && ` · respondida ${dateTime(o.answeredAt)} por ${userName(o.answeredBy)}`}
            </p>
          </div>
        </li>
      ))}
    </ol>
  );
}

export function OffersHistorySkeleton() {
  return (
    <div className="flex flex-col divide-y divide-line rounded-card border border-line bg-surface" aria-busy="true">
      <span className="sr-only">Cargando historial de ofertas…</span>
      {[0, 1].map((i) => (
        <div key={i} className="flex items-start gap-3 px-4 py-3">
          <Skeleton className="size-6 shrink-0 rounded-full" />
          <div className="min-w-0 flex-1 space-y-2">
            <Skeleton className="h-4 w-40 max-w-full" />
            <Skeleton className="h-3 w-56 max-w-full" />
          </div>
        </div>
      ))}
    </div>
  );
}
