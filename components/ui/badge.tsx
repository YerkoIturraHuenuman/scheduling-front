import { cva, type VariantProps } from 'class-variance-authority';
import type { ComponentProps } from 'react';
import { cn } from '@/utils/cn';

const badgeVariantes = cva('inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium', {
  variants: {
    tono: {
      neutro: 'bg-brand-50 text-ink-2 ring-1 ring-inset ring-line',
      brand: 'bg-brand-100 text-brand-800',
      info: 'bg-sky-100 text-sky-700',
      ok: 'bg-ok-50 text-ok-600',
      warn: 'bg-warn-50 text-warn-600',
      bad: 'bg-bad-50 text-bad-600',
    },
  },
  defaultVariants: { tono: 'neutro' },
});

export function Badge({ tono, className, ...props }: ComponentProps<'span'> & VariantProps<typeof badgeVariantes>) {
  return <span className={cn(badgeVariantes({ tono }), className)} {...props} />;
}
