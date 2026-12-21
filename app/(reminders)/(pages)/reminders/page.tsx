import type { Metadata } from 'next';
import { RemindersView } from './_components/reminders-view';
import { PAGE_METADATA } from '../../_constants/page.constants';

export default function RemindersPage() {
  return <RemindersView />;
}

export const metadata: Metadata = PAGE_METADATA;
