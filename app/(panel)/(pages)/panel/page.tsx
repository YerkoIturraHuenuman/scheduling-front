import type { Metadata } from 'next';
import { PanelView } from './_components/panel-view';

export const metadata: Metadata = { title: 'Panel de recuperación' };

export default function PaginaPanel() {
  return <PanelView />;
}
