import { CalendarDays, ChartNoAxesCombined, MessageSquareText, Ticket } from 'lucide-react';
import type { ItemNavegacion } from '@/utils/navegacion';

const ICONOS = {
  agenda: CalendarDays,
  cupos: Ticket,
  recordatorios: MessageSquareText,
  panel: ChartNoAxesCombined,
} as const;

export function IconoNav({ nombre, className }: { nombre: ItemNavegacion['icono']; className?: string }) {
  const Icono = ICONOS[nombre];
  return <Icono className={className} aria-hidden />;
}
