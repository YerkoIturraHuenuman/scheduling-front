import * as AlertDialog from '@radix-ui/react-alert-dialog';
import { Button } from './button';

interface Props {
  abierto: boolean;
  titulo: string;
  descripcion: string;
  confirmar: string;
  cancelar?: string;
  peligro?: boolean;
  cargando?: boolean;
  onConfirmar: () => void;
  onCancelar: () => void;
}

/** Para acciones que no se pueden deshacer: pide confirmar y dice qué va a pasar. */
export function ConfirmDialog({ abierto, titulo, descripcion, confirmar, cancelar = 'Volver', peligro, cargando, onConfirmar, onCancelar }: Props) {
  return (
    <AlertDialog.Root open={abierto} onOpenChange={(o) => !o && onCancelar()}>
      <AlertDialog.Portal>
        <AlertDialog.Overlay className="sheet-overlay fixed inset-0 z-40 bg-brand-900/35" />
        <AlertDialog.Content className="dialog-content fixed top-1/2 left-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-card border border-line bg-surface p-6 shadow-pop focus:outline-none">
          <AlertDialog.Title className="text-lg font-semibold text-ink">{titulo}</AlertDialog.Title>
          <AlertDialog.Description className="mt-2 text-sm text-ink-2">{descripcion}</AlertDialog.Description>
          <div className="mt-6 flex justify-end gap-2">
            <AlertDialog.Cancel asChild>
              <Button variante="secundario">{cancelar}</Button>
            </AlertDialog.Cancel>
            <Button variante={peligro ? 'peligro' : 'primario'} cargando={cargando} onClick={onConfirmar}>
              {confirmar}
            </Button>
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}
