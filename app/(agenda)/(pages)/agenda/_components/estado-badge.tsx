import { Badge } from '@/components/ui/badge';
import { ETIQUETA_ESTADO, TONO_ESTADO, type EstadoCita } from '@/utils/estados';

export function EstadoBadge({ estado }: { estado: EstadoCita }) {
  return <Badge tono={TONO_ESTADO[estado]}>{ETIQUETA_ESTADO[estado]}</Badge>;
}
