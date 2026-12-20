'use client';

import { Bar, BarChart, Cell, LabelList, ResponsiveContainer, XAxis, YAxis } from 'recharts';
import { Card } from '@/components/ui/card';
import { porcentaje } from '@/utils/fechas';
import type { ResumenPanel } from '../../../_services/panel.service';
import { datosOfertas } from '../../../_utils/panel';

const COLOR: Record<string, string> = { acepta: '#1b7a43', rechaza: '#b7791f', no_contesta: '#75678a', pendiente: '#0f81b6' };

export function GraficoOfertas({ ofertas }: { ofertas: ResumenPanel['ofertas'] }) {
  const datos = datosOfertas(ofertas);
  return (
    <Card className="p-5">
      <h2 className="font-semibold text-ink">Respuestas a las ofertas</h2>
      <p className="mt-0.5 text-sm text-ink-2">
        {ofertas.total === 0
          ? 'Todavía no se ha ofrecido ningún cupo en este período.'
          : `${ofertas.total} ofertas hechas · ${porcentaje(ofertas.tasaAceptacion)} fue aceptada.`}
      </p>
      <div className="mt-4 h-52" role="img" aria-label={datos.map((d) => `${d.etiqueta}: ${d.valor}`).join('. ')}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={datos} layout="vertical" margin={{ left: 8, right: 28 }}>
            <XAxis type="number" hide allowDecimals={false} />
            <YAxis type="category" dataKey="etiqueta" width={110} tickLine={false} axisLine={false} tick={{ fill: '#51445f', fontSize: 13 }} />
            <Bar dataKey="valor" radius={[0, 6, 6, 0]} barSize={22} isAnimationActive={false} background={{ fill: '#f6f3fa', radius: 6 }}>
              {datos.map((d) => (
                <Cell key={d.clave} fill={COLOR[d.clave]} />
              ))}
              <LabelList dataKey="valor" position="right" fill="#251a30" fontSize={13} />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
