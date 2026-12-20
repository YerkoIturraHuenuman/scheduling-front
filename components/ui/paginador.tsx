import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from './button';

interface Props {
  total: number;
  /** Cómo se llama lo que se cuenta: «oferta», «recordatorio». */
  singular: string;
  plural: string;
  pagina: number;
  paginas: number;
  onAnterior: () => void;
  onSiguiente: () => void;
}

export function Paginador({ total, singular, plural, pagina, paginas, onAnterior, onSiguiente }: Props) {
  return (
    <div className="flex items-center justify-between border-t border-line px-5 py-3 text-sm text-ink-2">
      <span>
        {total} {total === 1 ? singular : plural} · página {pagina} de {paginas}
      </span>
      <div className="flex gap-2">
        <Button variante="secundario" tamano="sm" disabled={pagina <= 1} onClick={onAnterior}>
          <ChevronLeft className="size-4" aria-hidden />
          Anterior
        </Button>
        <Button variante="secundario" tamano="sm" disabled={pagina >= paginas} onClick={onSiguiente}>
          Siguiente
          <ChevronRight className="size-4" aria-hidden />
        </Button>
      </div>
    </div>
  );
}
