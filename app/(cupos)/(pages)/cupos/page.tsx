import type { Metadata } from 'next';
import { Suspense } from 'react';
import { CuposView } from './_components/cupos-view';

export const metadata: Metadata = { title: 'Cupos liberados' };

export default function PaginaCupos() {
  // useSearchParams (el cupo abierto vive en la URL) exige un límite de Suspense
  return (
    <Suspense>
      <CuposView />
    </Suspense>
  );
}
