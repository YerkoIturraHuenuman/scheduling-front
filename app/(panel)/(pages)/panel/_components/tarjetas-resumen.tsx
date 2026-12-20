import { horas, porcentaje } from '@/utils/fechas';
import type { ResumenPanel } from '../../../_services/panel.service';
import { TarjetaCifra } from './tarjeta-cifra';

export function TarjetasResumen({ resumen }: { resumen: ResumenPanel }) {
  const { cupos, horas: h } = resumen;
  return (
    <section aria-label="Resumen del período" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <TarjetaCifra etiqueta="Cupos liberados" valor={String(cupos.liberados)} ayuda="Horas que quedaron libres por una cancelación con 60 minutos o más de aviso." />
      <TarjetaCifra
        destacada
        etiqueta="Cupos recuperados"
        valor={String(cupos.recuperados)}
        ayuda={cupos.tasaRecuperacion === null ? 'Aún no hay cupos liberados para medir.' : `${porcentaje(cupos.tasaRecuperacion)} de los liberados los tomó alguien de la lista de espera.`}
      />
      <TarjetaCifra etiqueta="En gestión" valor={String(cupos.enGestion)} ayuda="Todavía se pueden ofrecer: la hora no ha pasado." />
      <TarjetaCifra
        etiqueta="Horas perdidas"
        valor={horas(h.perdidasNetas)}
        ayuda={h.porcentajePerdidasNetas === null ? 'Sin horas agendadas en el período.' : `${porcentaje(h.porcentajePerdidasNetas)} de ${horas(h.agendadas)} agendadas, descontado lo recuperado.`}
      />
    </section>
  );
}
