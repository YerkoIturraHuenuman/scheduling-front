import { Card } from '@/components/ui/card';
import { horas } from '@/utils/fechas';
import type { ResumenPanel } from '../../../_services/panel.service';

/** Por qué se pierden las horas. Una lista con barras simples, porque son pocas filas y se lee mejor con el número al lado. */
export function HorasPerdidas({ resumen }: { resumen: ResumenPanel }) {
  const motivos = resumen.perdidasPorMotivo;
  const maximo = Math.max(...motivos.map((m) => m.horas), 1);
  return (
    <Card className="p-5">
      <h2 className="font-semibold text-ink">Por qué se pierden horas</h2>
      <p className="mt-0.5 text-sm text-ink-2">
        {resumen.horas.recuperadas > 0 ? `Se recuperaron ${horas(resumen.horas.recuperadas)} gracias a la lista de espera.` : 'Aún no se recupera ninguna hora en este período.'}
      </p>
      {motivos.length === 0 ? (
        <p className="mt-6 text-sm text-ink-3">No hay horas perdidas en este período.</p>
      ) : (
        <ul className="mt-5 flex flex-col gap-4">
          {motivos.map((m) => (
            <li key={m.motivo}>
              <div className="flex items-baseline justify-between gap-4 text-sm">
                <span className="text-ink">{m.etiqueta}</span>
                <span className="shrink-0 font-medium text-ink">
                  {horas(m.horas)} <span className="font-normal text-ink-3">· {m.citas} citas</span>
                </span>
              </div>
              <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-brand-50" aria-hidden>
                <div className="h-full rounded-full bg-brand-500" style={{ width: `${(m.horas / maximo) * 100}%` }} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
