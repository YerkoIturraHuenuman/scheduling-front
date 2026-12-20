import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, type Opcion } from '@/components/ui/select';
import { capitalizar, fechaLarga } from '@/utils/fechas';

interface Props {
  fecha: string;
  esHoy: boolean;
  onAnterior: () => void;
  onSiguiente: () => void;
  onHoy: () => void;
  onFecha: (fecha: string) => void;
  profesionalId: string;
  opcionesProfesional: Opcion[];
  onProfesional: (id: string) => void;
}

export function BarraFecha({ fecha, esHoy, onAnterior, onSiguiente, onHoy, onFecha, profesionalId, opcionesProfesional, onProfesional }: Props) {
  return (
    <div className="mb-5 flex flex-wrap items-center gap-3">
      <div className="flex items-center gap-1.5">
        <Button variante="secundario" tamano="icono" aria-label="Día anterior" onClick={onAnterior}>
          <ChevronLeft className="size-4" aria-hidden />
        </Button>
        <Button variante="secundario" tamano="icono" aria-label="Día siguiente" onClick={onSiguiente}>
          <ChevronRight className="size-4" aria-hidden />
        </Button>
        <Button variante={esHoy ? 'suave' : 'secundario'} onClick={onHoy} disabled={esHoy}>
          Hoy
        </Button>
      </div>
      <p className="min-w-44 text-lg font-semibold text-ink first-letter:uppercase" aria-live="polite">
        {capitalizar(fechaLarga(fecha))}
      </p>
      <div className="ml-auto flex flex-wrap items-center gap-2">
        <label htmlFor="fecha" className="sr-only">
          Ir a una fecha
        </label>
        <Input id="fecha" type="date" value={fecha} onChange={(e) => onFecha(e.target.value)} className="w-40" />
        <Select etiqueta="Profesional" valor={profesionalId} onCambio={onProfesional} opciones={opcionesProfesional} className="w-60" />
      </div>
    </div>
  );
}
