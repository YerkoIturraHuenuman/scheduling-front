import { SearchX } from 'lucide-react';
import { ButtonLink } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';

export default function NoEncontrada() {
  return (
    <div className="grid min-h-dvh place-items-center">
      <EmptyState
        icono={SearchX}
        titulo="Esta página no existe"
        descripcion="Puede que el enlace esté mal escrito o que ya no esté disponible."
        accion={<ButtonLink href="/agenda" variante="primario">Ir a la agenda</ButtonLink>}
      />
    </div>
  );
}
