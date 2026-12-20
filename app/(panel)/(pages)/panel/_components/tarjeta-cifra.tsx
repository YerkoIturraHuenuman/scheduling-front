import { Card } from '@/components/ui/card';
import { cn } from '@/utils/cn';

interface Props {
  etiqueta: string;
  valor: string;
  ayuda: string;
  destacada?: boolean;
}

export function TarjetaCifra({ etiqueta, valor, ayuda, destacada }: Props) {
  return (
    <Card className={cn('p-4', destacada && 'border-brand-300 bg-brand-50')}>
      <p className="text-sm font-medium text-ink-2">{etiqueta}</p>
      <p className="mt-1 text-3xl font-semibold tracking-tight text-ink">{valor}</p>
      <p className="mt-1.5 text-[0.8125rem] leading-snug text-ink-3">{ayuda}</p>
    </Card>
  );
}
