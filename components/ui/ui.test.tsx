import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Inbox } from 'lucide-react';
import { describe, expect, it, vi } from 'vitest';
import { Badge } from './badge';
import { Button } from './button';
import { EmptyState } from './empty-state';
import { ErrorState } from './error-state';
import { Field } from './field';

describe('componentes globales', () => {
  it('Button llama a onClick y se bloquea mientras carga', async () => {
    const onClick = vi.fn();
    const { rerender } = render(<Button onClick={onClick}>Guardar</Button>);
    await userEvent.click(screen.getByRole('button', { name: 'Guardar' }));
    expect(onClick).toHaveBeenCalledTimes(1);

    rerender(<Button onClick={onClick} cargando>Guardar</Button>);
    expect(screen.getByRole('button', { name: 'Guardar' })).toBeDisabled();
  });

  it('Field muestra el error junto al campo con rol de alerta', () => {
    render(
      <Field etiqueta="Fecha" htmlFor="f" error="Formato inválido">
        <input id="f" />
      </Field>,
    );
    expect(screen.getByLabelText('Fecha')).toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveTextContent('Formato inválido');
  });

  it('EmptyState explica y ofrece una acción', () => {
    render(<EmptyState icono={Inbox} titulo="Sin cupos" descripcion="Cuando se libere uno aparecerá aquí." accion={<button>Ver agenda</button>} />);
    expect(screen.getByRole('heading', { name: 'Sin cupos' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Ver agenda' })).toBeInTheDocument();
  });

  it('ErrorState permite reintentar', async () => {
    const onReintentar = vi.fn();
    render(<ErrorState mensaje="Falló" onReintentar={onReintentar} />);
    await userEvent.click(screen.getByRole('button', { name: 'Reintentar' }));
    expect(onReintentar).toHaveBeenCalled();
  });

  it('Badge muestra el texto del estado (el color no es el único canal)', () => {
    render(<Badge tono="warn">No asistió</Badge>);
    expect(screen.getByText('No asistió')).toBeInTheDocument();
  });
});
