import type { Usuario } from '@/services/catalogos.service';
import { Logo } from '../ui/logo';
import { Avatar } from './user-switcher';
import { etiquetaRol, nombreCorto } from '@/utils/usuarios';

interface Props {
  usuarios: Usuario[];
  onElegir: (id: string) => void;
}

/** Sin login real: se elige quién actúa. Cada acción queda registrada con esa persona. */
export function UserPicker({ usuarios, onElegir }: Props) {
  return (
    <main className="grid min-h-dvh place-items-center px-4 py-12">
      <div className="anim-pop w-full max-w-md">
        <Logo className="mb-6 size-11" />
        <h1 className="text-balance text-2xl font-semibold tracking-tight text-ink">¿Quién usa la agenda hoy?</h1>
        <p className="mt-1 text-sm text-ink-2">Elige tu nombre. Lo que registres quedará a tu nombre en el historial.</p>
        <ul className="mt-6 flex flex-col gap-2">
          {usuarios.map((u) => (
            <li key={u.id}>
              <button
                type="button"
                onClick={() => onElegir(u.id)}
                className="flex w-full items-center gap-3 rounded-card border border-line bg-surface p-3 text-left shadow-card transition-[border-color,transform] duration-150 active:scale-[0.98] [@media(hover:hover)]:hover:-translate-y-0.5 [@media(hover:hover)]:hover:border-brand-300"
              >
                <Avatar nombre={u.nombre} />
                <span>
                  <span className="block font-medium text-ink">{nombreCorto(u.nombre)}</span>
                  <span className="block text-sm text-ink-3">{etiquetaRol(u.rol)}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
