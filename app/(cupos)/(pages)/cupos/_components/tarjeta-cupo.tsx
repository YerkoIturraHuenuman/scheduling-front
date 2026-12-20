import { ArrowRight } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { fechaCorta, hora } from '@/utils/fechas';
import type { Cupo } from '../../../_services/cupos.service';
import { ETIQUETA_SITUACION, situacionDe, textoOfertas, TONO_SITUACION } from '../../../_utils/cupos';

interface Props {
  cupo: Cupo;
  onAbrir: (id: number) => void;
}

export function TarjetaCupo({ cupo, onAbrir }: Props) {
  const situacion = situacionDe(cupo);
  return (
    <Card className="transition-[border-color,transform] duration-150 [@media(hover:hover)]:hover:-translate-y-0.5 [@media(hover:hover)]:hover:border-brand-300">
      <button
        type="button"
        onClick={() => onAbrir(cupo.id)}
        className="flex w-full flex-col gap-3 rounded-card p-4 text-left active:scale-[0.99]"
        aria-label={`Ver a quién ofrecer el cupo de ${cupo.especialidad.nombre} del ${fechaCorta(cupo.inicio)} a las ${hora(cupo.inicio)}`}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-lg font-semibold text-ink">
              {fechaCorta(cupo.inicio)} · {hora(cupo.inicio)}
            </p>
            <p className="text-sm text-ink-2">{cupo.especialidad.nombre}</p>
          </div>
          <Badge tono={TONO_SITUACION[situacion]}>{ETIQUETA_SITUACION[situacion]}</Badge>
        </div>
        <p className="text-sm text-ink-3">
          {cupo.profesional.nombre.replace(/\s*\(.*\)\s*$/, '')} · Box {cupo.box}
        </p>
        <div className="flex items-center justify-between border-t border-line pt-3 text-sm">
          <span className="text-ink-2">{textoOfertas(cupo.ofertas.total)}</span>
          <span className="inline-flex items-center gap-1.5 font-medium text-brand-700">
            {situacion === 'ofertable' ? 'Ver candidatos' : 'Ver detalle'}
            <ArrowRight className="size-4" aria-hidden />
          </span>
        </div>
      </button>
    </Card>
  );
}
