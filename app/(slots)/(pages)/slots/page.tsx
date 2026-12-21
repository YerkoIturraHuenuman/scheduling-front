import type { Metadata } from 'next';
import { Suspense } from 'react';
import { SlotsView } from './_components/slots-view';
import { PAGE_METADATA } from './_constants/page.constants';

export default function SlotsPage() {
  return (
    <Suspense>
      <SlotsView />
    </Suspense>
  );
}

export const metadata: Metadata = PAGE_METADATA;
