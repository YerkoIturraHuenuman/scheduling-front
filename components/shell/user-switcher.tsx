import * as Menu from '@radix-ui/react-dropdown-menu';
import { ChevronsUpDown, Check } from 'lucide-react';
import type { Usuario } from '@/services/catalogos.service';
import { iniciales, nombreCorto, etiquetaRol } from '@/utils/usuarios';

interface Props {
  usuarios: Usuario[];
  actual: Usuario;
  onElegir: (id: string) => void;
}

export function UserSwitcher({ usuarios, actual, onElegir }: Props) {
  return (
    <Menu.Root>
      <Menu.Trigger className="flex items-center gap-3 rounded-control border border-line bg-surface py-1.5 pr-2.5 pl-1.5 text-left transition-[border-color,background-color] duration-150 [@media(hover:hover)]:hover:border-brand-300 data-[state=open]:border-brand-400">
        <Avatar nombre={actual.nombre} />
        <span className="hidden min-w-0 sm:block">
          <span className="block truncate text-sm font-medium text-ink">{nombreCorto(actual.nombre)}</span>
          <span className="block text-xs text-ink-3">{etiquetaRol(actual.rol)}</span>
        </span>
        <ChevronsUpDown className="size-4 text-ink-3" aria-hidden />
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Content align="end" sideOffset={8} className="pop-content z-[60] min-w-64 rounded-card border border-line bg-surface p-1.5 shadow-pop">
          <Menu.Label className="px-2.5 py-1.5 text-xs font-medium text-ink-3">Actuando como</Menu.Label>
          {usuarios.map((u) => (
            <Menu.Item
              key={u.id}
              onSelect={() => onElegir(u.id)}
              className="flex cursor-default items-center gap-3 rounded-lg px-2.5 py-2 outline-none data-[highlighted]:bg-brand-50"
            >
              <Avatar nombre={u.nombre} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium text-ink">{nombreCorto(u.nombre)}</span>
                <span className="block text-xs text-ink-3">{etiquetaRol(u.rol)}</span>
              </span>
              {u.id === actual.id && <Check className="size-4 text-brand-600" aria-label="Usuario actual" />}
            </Menu.Item>
          ))}
        </Menu.Content>
      </Menu.Portal>
    </Menu.Root>
  );
}

export function Avatar({ nombre }: { nombre: string }) {
  return (
    <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-full bg-brand-100 text-xs font-semibold text-brand-800">
      {iniciales(nombre)}
    </span>
  );
}
