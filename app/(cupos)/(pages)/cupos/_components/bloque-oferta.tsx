import { CircleCheck, Hourglass, PhoneOff, Send, ThumbsDown } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { fechaHora } from '@/utils/fechas';
import type { Cupo, Oferta, RespuestaRegistrable } from '../../../_services/cupos.service';
import { situacionDe } from '../../../_utils/cupos';

interface Props {
  cupo: Cupo;
  pendiente?: Oferta;
  /** A quién le toca ahora si no hay una oferta en curso. */
  siguiente?: string;
  ofreciendo: boolean;
  respondiendo: boolean;
  onOfrecer: () => void;
  onResponder: (oferta: Oferta, respuesta: RespuestaRegistrable) => void;
}

/** Lo que se puede hacer ahora con este cupo: esperar una respuesta, ofrecerlo o nada (ya recuperado o vencido). */
export function BloqueOferta({ cupo, pendiente, siguiente, ofreciendo, respondiendo, onOfrecer, onResponder }: Props) {
  const situacion = situacionDe(cupo);

  if (situacion === 'recuperado') {
    return (
      <div className="flex items-start gap-3 rounded-card bg-ok-50 p-4 text-ok-600">
        <CircleCheck className="mt-0.5 size-5 shrink-0" aria-hidden />
        <p className="text-sm font-medium">Este cupo ya fue recuperado: alguien de la lista de espera tomó la hora.</p>
      </div>
    );
  }
  if (situacion === 'vencido') {
    return <p className="rounded-card bg-brand-50 p-4 text-sm text-ink-2">La hora de este cupo ya pasó, por eso no se puede ofrecer.</p>;
  }

  if (pendiente) {
    return (
      <section aria-label="Oferta en curso" className="rounded-card border border-sky-500/40 bg-sky-50 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <Hourglass className="size-4 text-sky-700" aria-hidden />
          <h3 className="font-semibold text-ink">Esperando respuesta de</h3>
          <span className="font-mono font-semibold text-ink">{pendiente.pacienteId}</span>
          <Badge tono="info">Oferta {pendiente.orden}</Badge>
        </div>
        <p className="mt-1 text-sm text-ink-2">Ofrecida {fechaHora(pendiente.ofrecidaEn)}. Registra lo que respondió.</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button variante="exito" disabled={respondiendo} onClick={() => onResponder(pendiente, 'acepta')}>
            <CircleCheck className="size-4" aria-hidden />
            Aceptó
          </Button>
          <Button variante="secundario" disabled={respondiendo} onClick={() => onResponder(pendiente, 'rechaza')}>
            <ThumbsDown className="size-4" aria-hidden />
            Rechazó
          </Button>
          <Button variante="secundario" disabled={respondiendo} onClick={() => onResponder(pendiente, 'no_contesta')}>
            <PhoneOff className="size-4" aria-hidden />
            No contestó
          </Button>
        </div>
      </section>
    );
  }

  return (
    <section aria-label="Ofrecer cupo" className="rounded-card border border-brand-200 bg-brand-50 p-4">
      <h3 className="font-semibold text-ink">{siguiente ? 'Ofrecer a la primera de la lista' : 'Sin candidatos para ofrecer'}</h3>
      <p className="mt-1 text-sm text-ink-2">
        {siguiente
          ? `Le toca a ${siguiente}. Queda registrada la oferta; si rechaza o no contesta, el cupo pasa a la siguiente persona.`
          : 'Nadie de la lista cumple las condiciones por ahora.'}
      </p>
      {siguiente && (
        <Button variante="primario" className="mt-4" cargando={ofreciendo} onClick={onOfrecer}>
          <Send className="size-4" aria-hidden />
          Ofrecer a {siguiente}
        </Button>
      )}
    </section>
  );
}
