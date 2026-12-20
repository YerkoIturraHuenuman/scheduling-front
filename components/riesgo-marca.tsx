import { TriangleAlert } from 'lucide-react';
import { Badge } from './ui/badge';
import { Tooltip } from './ui/tooltip';

interface Props {
  inasistencias90d: number;
}

/** R7: dos o más inasistencias en 90 días. Se explica con texto, no solo con color. */
export function RiesgoMarca({ inasistencias90d }: Props) {
  return (
    <Tooltip texto={`${inasistencias90d} inasistencias en los últimos 90 días`}>
      <Badge tono="warn" className="cursor-help">
        <TriangleAlert className="size-3" aria-hidden />
        Riesgo de inasistencia
      </Badge>
    </Tooltip>
  );
}
