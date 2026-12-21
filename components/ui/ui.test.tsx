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
  it('Button calls onClick and is blocked while loading', async () => {
    const onClick = vi.fn();
    const { rerender } = render(<Button onClick={onClick}>Save</Button>);
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(onClick).toHaveBeenCalledTimes(1);

    rerender(<Button onClick={onClick} loading>Save</Button>);
    expect(screen.getByRole('button', { name: 'Save' })).toBeDisabled();
  });

  it('Field shows the error next to the field with an alert role', () => {
    render(
      <Field label="Date" htmlFor="f" error="Invalid format">
        <input id="f" />
      </Field>,
    );
    expect(screen.getByLabelText('Date')).toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveTextContent('Invalid format');
  });

  it('EmptyState explains and offers an action', () => {
    render(<EmptyState icon={Inbox} title="No slots" description="When one is released it will appear here." action={<button>View schedule</button>} />);
    expect(screen.getByRole('heading', { name: 'No slots' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'View schedule' })).toBeInTheDocument();
  });

  it('ErrorState allows retrying', async () => {
    const onRetry = vi.fn();
    render(<ErrorState message="Failed" onRetry={onRetry} />);
    await userEvent.click(screen.getByRole('button', { name: 'Reintentar' }));
    expect(onRetry).toHaveBeenCalled();
  });

  it('Badge shows the status text (color is not the only channel)', () => {
    render(<Badge tone="warn">No-show</Badge>);
    expect(screen.getByText('No-show')).toBeInTheDocument();
  });
});
