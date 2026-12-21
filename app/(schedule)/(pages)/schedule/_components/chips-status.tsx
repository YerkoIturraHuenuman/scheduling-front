import { cn } from '@/utils/cn';
import { type AppointmentStatus } from '@/utils/statuses';
import { STATUS_LABEL } from '@/constants/statuses.constants';
import { STATUSES_ORDER } from '../../../_constants/schedule.constants';

interface Props {
  count: Record<AppointmentStatus, number>;
  total: number;
  selected: AppointmentStatus | null;
  onToggle: (status: AppointmentStatus) => void;
}

export function ChipsStatus({ count, total, selected, onToggle }: Props) {
  return (
    <div role="group" aria-label="Filtrar por estado" className="flex flex-wrap items-center gap-2">
      <span className="mr-1 text-sm text-ink-2">{total} citas</span>
      {STATUSES_ORDER.filter((e) => count[e] > 0).map((e) => (
        <button
          key={e}
          type="button"
          aria-pressed={selected === e}
          onClick={() => onToggle(e)}
          className={cn(
            'inline-flex h-8 items-center gap-2 rounded-full border px-3 text-[0.8125rem] font-medium transition-[background-color,border-color,color,transform] duration-150 active:scale-[0.97]',
            selected === e
              ? 'border-brand-600 bg-brand-600 text-white'
              : 'border-line-strong bg-surface text-ink-2 [@media(hover:hover)]:hover:border-brand-300 [@media(hover:hover)]:hover:bg-brand-50',
          )}
        >
          {STATUS_LABEL[e]}
          <span className={cn('tabular-nums', selected === e ? 'text-brand-100' : 'text-ink-3')}>{count[e]}</span>
        </button>
      ))}
    </div>
  );
}
