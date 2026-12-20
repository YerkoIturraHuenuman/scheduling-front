import { ArrowRight, Ticket } from 'lucide-react';
import Link from 'next/link';
import { hora } from '@/utils/fechas';
import type { CupoAbierto } from '../../../_services/agenda.service';

/** Los cupos liberados se ven donde se registran las cancelaciones; ofrecerlos se hace en su propia pantalla. */
export function AvisoCupos({ cupos }: { cupos: CupoAbierto[] }) {
  const lista = cupos.slice(0, 3);
  return (
    <section aria-label="Cupos liberados" className="mb-5 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-card border border-brand-200 bg-brand-50 px-4 py-3">
      <span className="flex items-center gap-2 font-medium text-brand-800">
        <Ticket className="size-5" aria-hidden />
        {cupos.length === 1 ? '1 cupo liberado para ofrecer' : `${cupos.length} cupos liberados para ofrecer`}
      </span>
      <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink-2">
        {lista.map((c) => (
          <li key={c.id}>
            {c.especialidad.nombre} · {hora(c.inicio)} · {c.box}
          </li>
        ))}
      </ul>
      <Link
        href="/cupos"
        className="ml-auto inline-flex items-center gap-1.5 text-sm font-medium text-brand-700 [@media(hover:hover)]:hover:text-brand-900"
      >
        Ofrecer cupos
        <ArrowRight className="size-4" aria-hidden />
      </Link>
    </section>
  );
}
