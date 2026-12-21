import type { Metadata } from 'next';
import { ScheduleView } from './_components/schedule-view';
import { PAGE_METADATA } from './_constants/page.constants';

export default function SchedulePage() {
  return <ScheduleView />;
}

export const metadata: Metadata = PAGE_METADATA;
