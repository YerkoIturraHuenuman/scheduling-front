import { History, SearchX } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';
import { Paginator } from '@/components/ui/paginator';
import { SearchBox } from '@/components/ui/search-box';
import { Select } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { dateTime } from '@/utils/dates';
import { RESPONSE_LABEL, RESPONSE_TONE } from '@/constants/offer-responses.constants';
import { shortName } from '@/utils/users';
import type { OffersPage } from '../../../_services/dashboard.service';
import { OFFERS_SEARCH_PLACEHOLDER, RESPONSE_OPTIONS } from '../../../_constants/dashboard.constants';

interface Props {
  data?: OffersPage;
  loading: boolean;
  error: Error | null;
  response: string;
  search: string;
  searching: boolean;
  page: number;
  pages: number;
  onRetry: () => void;
  onResponse: (r: string) => void;
  onSearch: (value: string) => void;
  onPrevious: () => void;
  onNext: () => void;
}

export function OffersTable({ data, loading, error, response, search, searching, page, pages, onRetry, onResponse, onSearch, onPrevious, onNext }: Props) {
  return (
    <Card className="overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
        <div>
          <h2 className="font-semibold text-ink">Historial de ofertas</h2>
          <p className="text-sm text-ink-2">Cada oferta queda registrada y no se puede borrar ni editar.</p>
        </div>
        <div className="flex w-full flex-wrap gap-3 sm:w-auto">
          <SearchBox value={search} onChange={onSearch} label="Buscar en el historial" placeholder={OFFERS_SEARCH_PLACEHOLDER} className="w-full sm:w-72" />
          <Select label="Filtrar por respuesta" value={response} onChange={onResponse} options={RESPONSE_OPTIONS} className="w-56" />
        </div>
      </div>

      {error ? (
        <ErrorState message="No pudimos cargar el historial de ofertas." onRetry={onRetry} />
      ) : loading || !data ? (
        <div className="overflow-x-auto" aria-busy="true">
          <span className="sr-only">Cargando historial de ofertas…</span>
          <table className="w-full min-w-[44rem] text-left text-sm">
            <thead className="border-b border-line bg-surface-2">
              <tr>
                {[0, 1, 2, 3, 4, 5].map((i) => (
                  <th key={i} scope="col" className={i === 0 || i === 5 ? 'px-5 py-2.5' : 'px-3 py-2.5'}>
                    <Skeleton className="h-3 w-16" />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {[0, 1, 2, 3].map((row) => (
                <tr key={row}>
                  {[0, 1, 2, 3, 4, 5].map((col) => (
                    <td key={col} className={col === 0 || col === 5 ? 'px-5 py-3' : 'px-3 py-3'}>
                      <Skeleton className="h-4 w-full max-w-24" />
                      {(col === 0 || col === 4 || col === 5) && <Skeleton className="mt-1.5 h-3 w-20" />}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : data.items.length === 0 ? (
        searching ? (
          <EmptyState icon={SearchX} title="No encontramos ofertas con esa búsqueda" description="Prueba con otro nombre o quita el filtro de respuesta." />
        ) : (
          <EmptyState icon={History} title="Sin ofertas en este período" description="Cuando se ofrezca un cupo a alguien de la lista de espera, quedará registrado aquí." />
        )
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[44rem] text-left text-sm">
              <thead className="border-b border-line bg-surface-2 text-xs font-medium text-ink-3">
                <tr>
                  <th scope="col" className="px-5 py-2.5">Cupo</th>
                  <th scope="col" className="px-3 py-2.5">Oferta</th>
                  <th scope="col" className="px-3 py-2.5">Persona</th>
                  <th scope="col" className="px-3 py-2.5">Respuesta</th>
                  <th scope="col" className="px-3 py-2.5">Ofrecida</th>
                  <th scope="col" className="px-5 py-2.5">Respondida</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {data.items.map((o) => (
                  <tr key={o.id}>
                    <td className="px-5 py-3">
                      <p className="font-medium text-ink">{dateTime(o.slot.startsAt)}</p>
                      <p className="text-xs text-ink-3">
                        {o.slot.specialty} · {o.slot.room}
                      </p>
                    </td>
                    <td className="px-3 py-3 text-ink-2">N.º {o.order}</td>
                    <td className="px-3 py-3 font-mono text-[0.8125rem] font-medium text-ink">{o.patientId}</td>
                    <td className="px-3 py-3">
                      <Badge tone={RESPONSE_TONE[o.response]}>{RESPONSE_LABEL[o.response]}</Badge>
                    </td>
                    <td className="px-3 py-3 text-ink-2">
                      {dateTime(o.offeredAt)}
                      <p className="text-xs text-ink-3">Por {shortName(o.offeredBy.name)}</p>
                    </td>
                    <td className="px-5 py-3 text-ink-2">
                      {o.answeredAt && o.answeredBy ? (
                        <>
                          {dateTime(o.answeredAt)}
                          <p className="text-xs text-ink-3">Por {shortName(o.answeredBy.name)}</p>
                        </>
                      ) : (
                        <span className="text-ink-3">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Paginator total={data.total} singular="oferta" plural="ofertas" page={page} pages={pages} onPrevious={onPrevious} onNext={onNext} />
        </>
      )}
    </Card>
  );
}
