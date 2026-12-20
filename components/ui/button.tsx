import { cva, type VariantProps } from 'class-variance-authority';
import { Loader2 } from 'lucide-react';
import Link from 'next/link';
import type { ComponentProps } from 'react';
import { cn } from '@/utils/cn';

export const botonVariantes = cva(
  [
    'inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-control font-medium select-none',
    'transition-[transform,background-color,border-color,color,box-shadow] duration-150 ease-[var(--ease-out)]',
    'active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50',
  ],
  {
    variants: {
      variante: {
        primario: 'bg-brand-600 text-white shadow-sm [@media(hover:hover)]:hover:bg-brand-700',
        secundario: 'border border-line-strong bg-surface text-ink [@media(hover:hover)]:hover:border-brand-300 [@media(hover:hover)]:hover:bg-brand-50',
        suave: 'bg-brand-50 text-brand-700 [@media(hover:hover)]:hover:bg-brand-100',
        fantasma: 'text-ink-2 [@media(hover:hover)]:hover:bg-brand-50 [@media(hover:hover)]:hover:text-brand-700',
        peligro: 'border border-bad-600/25 bg-bad-50 text-bad-600 [@media(hover:hover)]:hover:bg-bad-600 [@media(hover:hover)]:hover:text-white',
        exito: 'bg-ok-600 text-white [@media(hover:hover)]:hover:brightness-110',
      },
      tamano: {
        sm: 'h-8 px-3 text-[0.8125rem]',
        md: 'h-10 px-4 text-sm',
        lg: 'h-11 px-5 text-[0.9375rem]',
        icono: 'size-10',
      },
    },
    defaultVariants: { variante: 'secundario', tamano: 'md' },
  },
);

type Variantes = VariantProps<typeof botonVariantes>;

interface BotonProps extends ComponentProps<'button'>, Variantes {
  cargando?: boolean;
}

export function Button({ variante, tamano, cargando, className, children, disabled, type = 'button', ...props }: BotonProps) {
  return (
    <button type={type} disabled={disabled || cargando} className={cn(botonVariantes({ variante, tamano }), className)} {...props}>
      {cargando && <Loader2 className="size-4 animate-spin" aria-hidden />}
      {children}
    </button>
  );
}

export function ButtonLink({ variante, tamano, className, ...props }: ComponentProps<typeof Link> & Variantes) {
  return <Link className={cn(botonVariantes({ variante, tamano }), className)} {...props} />;
}
