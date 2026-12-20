import type { Metadata } from 'next';
import { AgendaView } from './_components/agenda-view';

export const metadata: Metadata = { title: 'Agenda del día' };

export default function PaginaAgenda() {
  return <AgendaView />;
}
