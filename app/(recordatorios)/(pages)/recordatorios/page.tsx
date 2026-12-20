import type { Metadata } from 'next';
import { RecordatoriosView } from './_components/recordatorios-view';

export const metadata: Metadata = { title: 'Recordatorios' };

export default function PaginaRecordatorios() {
  return <RecordatoriosView />;
}
