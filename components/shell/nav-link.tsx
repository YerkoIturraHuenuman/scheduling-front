import Link from 'next/link';
import { cn } from '@/utils/cn';
import type { ItemNavegacion } from '@/utils/navegacion';
import { IconoNav } from './icono-nav';

interface Props {
  item: ItemNavegacion & { activo: boolean };
  compacto?: boolean;
}

export function NavLink({ item, compacto }: Props) {
  return (
    <Link
      href={item.href}
      aria-current={item.activo ? 'page' : undefined}
      className={cn(
        'flex items-center gap-3 rounded-control px-3 text-sm font-medium transition-[background-color,color,transform] duration-150 active:scale-[0.98]',
        compacto ? 'h-9 whitespace-nowrap' : 'h-10',
        item.activo ? 'bg-brand-100 text-brand-800' : 'text-ink-2 [@media(hover:hover)]:hover:bg-brand-50 [@media(hover:hover)]:hover:text-brand-700',
      )}
    >
      <IconoNav nombre={item.icono} className="size-[1.125rem] shrink-0" />
      {item.etiqueta}
    </Link>
  );
}
