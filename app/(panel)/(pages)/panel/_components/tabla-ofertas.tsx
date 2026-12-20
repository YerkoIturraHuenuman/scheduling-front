import { History } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';
import { Paginador } from '@/components/ui/paginador';
import { Select } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { fechaHora } from '@/utils/fechas';
import { ETIQUETA_RESPUESTA, TONO_RESPUESTA } from '@/utils/respuestas-oferta';
import { nombreCorto } from '@/utils/usuarios';
import type { PaginaOfertas } from '../../../_services/panel.service';
import { OPCIONES_RESPUESTA } from '../../../_utils/panel';

interface Props {
  datos?: PaginaOfertas;
  cargando: boolean;
  error: Error | null;
  respuesta: string;
  pagina: number;
  paginas: number;
  onReintentar: () => void;
  onRespuesta: (r: string) => void;
  onAnterior: () => void;
  onSiguiente: () => void;
}

export function TablaOfertas({ datos, cargando, error, respuesta, pagina, paginas, onReintentar, onRespuesta, onAnterior, onSiguiente }: Props) {
  return (
    <Card>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
        <div>
          <h2 className="font-semibold text-ink">Historial de ofertas</h2>
          <p className="text-sm text-ink-2">Cada oferta queda registrada y no se puede borrar ni editar.</p>
        </div>
        <Select etiqueta="Filtrar por respuesta" valor={respuesta} onCambio={onRespuesta} opciones={OPCIONES_RESPUESTA} className="w-56" />
      </div>

      {error ? (
        <ErrorState mensaje="No pudimos cargar el historial de ofertas." onReintentar={onReintentar} />
      ) : cargando || !datos ? (
        <div className="flex flex-col gap-2 p-5">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-10" />
          ))}
        </div>
      ) : datos.items.length === 0 ? (
        <EmptyState icono={History} titulo="Sin ofertas en este período" descripcion="Cuando se ofrezca un cupo a alguien de la lista de espera, quedará registrado aquí." />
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
                {datos.items.map((o) => (
                  <tr key={o.id}>
                    <td className="px-5 py-3">
                      <p className="font-medium text-ink">{fechaHora(o.cupo.inicio)}</p>
                      <p className="text-xs text-ink-3">
                        {o.cupo.especialidad} · {o.cupo.box}
                      </p>
                    </td>
                    <td className="px-3 py-3 text-ink-2">N.º {o.orden}</td>
                    <td className="px-3 py-3 font-mono text-[0.8125rem] font-medium text-ink">{o.pacienteId}</td>
                    <td className="px-3 py-3">
                      <Badge tono={TONO_RESPUESTA[o.respuesta]}>{ETIQUETA_RESPUESTA[o.respuesta]}</Badge>
                    </td>
                    <td className="px-3 py-3 text-ink-2">
                      {fechaHora(o.ofrecidaEn)}
                      <p className="text-xs text-ink-3">{nombreCorto(o.ofrecidaPor.nombre)}</p>
                    </td>
                    <td className="px-5 py-3 text-ink-2">
                      {o.respondidaEn && o.respondidaPor ? (
                        <>
                          {fechaHora(o.respondidaEn)}
                          <p className="text-xs text-ink-3">{nombreCorto(o.respondidaPor.nombre)}</p>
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
          <Paginador total={datos.total} singular="oferta" plural="ofertas" pagina={pagina} paginas={paginas} onAnterior={onAnterior} onSiguiente={onSiguiente} />
        </>
      )}
    </Card>
  );
}
