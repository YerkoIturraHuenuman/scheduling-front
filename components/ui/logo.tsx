import { cn } from '@/utils/cn';

/** Marca genérica del producto (una cruz suave dentro de una gota); no replica ningún logotipo institucional. */
export function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={cn('size-8', className)} role="img" aria-label="Agenda ambulatoria">
      <rect width="32" height="32" rx="9" className="fill-brand-600" />
      <path d="M13 8.5h6v4.5h4.5v6H19v4.5h-6V19H8.5v-6H13z" className="fill-white" />
    </svg>
  );
}
