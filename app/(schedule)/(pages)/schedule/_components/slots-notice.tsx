import { ArrowRight, Ticket } from 'lucide-react';
import Link from 'next/link';
import { time } from '@/utils/dates';
import type { OpenSlot } from '../../../_services/schedule.service';

export function SlotsNotice({ slots }: { slots: OpenSlot[] }) {
  const list = slots.slice(0, 3);
  return (
    <section aria-label="Cupos liberados" className="mb-5 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-card border border-brand-200 bg-brand-50 px-4 py-3">
      <span className="flex items-center gap-2 font-medium text-brand-800">
        <Ticket className="size-5" aria-hidden />
        {slots.length === 1 ? '1 cupo liberado para ofrecer' : `${slots.length} cupos liberados para ofrecer`}
      </span>
      <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink-2">
        {list.map((c) => (
          <li key={c.id}>
            {c.specialty.name} · {time(c.startsAt)} · {c.room}
          </li>
        ))}
      </ul>
      <Link
        href="/slots"
        className="ml-auto inline-flex items-center gap-1.5 text-sm font-medium text-brand-700 [@media(hover:hover)]:hover:text-brand-900"
      >
        Ofrecer cupos
        <ArrowRight className="size-4" aria-hidden />
      </Link>
    </section>
  );
}
