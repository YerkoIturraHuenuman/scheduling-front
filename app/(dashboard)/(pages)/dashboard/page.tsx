import type { Metadata } from 'next';
import { DashboardView } from './_components/dashboard-view';
import { PAGE_METADATA } from './_constants/page.constants';

export default function DashboardPage() {
  return <DashboardView />;
}

export const metadata: Metadata = PAGE_METADATA;
