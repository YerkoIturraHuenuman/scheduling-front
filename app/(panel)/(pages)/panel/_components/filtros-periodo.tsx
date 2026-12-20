import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface Props {
  desde: string;
  hasta: string;
  error: string | null;
  onDesde: (f: string) => void;
  onHasta: (f: string) => void;
  onHoy: () => void;
  onTresDias: () => void;
}

export function FiltrosPeriodo({ desde, hasta, error, onDesde, onHasta, onHoy, onTresDias }: Props) {
  return (
    <div className="mb-6">
      <div className="flex flex-wrap items-end gap-3">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="desde" className="text-[0.8125rem] font-medium text-ink-2">
            Desde
          </label>
          <Input id="desde" type="date" value={desde} max={hasta || undefined} aria-invalid={Boolean(error)} onChange={(e) => onDesde(e.target.value)} className="w-40" />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="hasta" className="text-[0.8125rem] font-medium text-ink-2">
            Hasta
          </label>
          <Input id="hasta" type="date" value={hasta} min={desde || undefined} aria-invalid={Boolean(error)} onChange={(e) => onHasta(e.target.value)} className="w-40" />
        </div>
        <div className="flex gap-2">
          <Button variante="secundario" onClick={onHoy}>
            Solo hoy
          </Button>
          <Button variante="secundario" onClick={onTresDias}>
            Hoy y 2 días
          </Button>
        </div>
      </div>
      {error && (
        <p role="alert" className="mt-2 text-sm text-bad-600">
          {error}
        </p>
      )}
    </div>
  );
}
