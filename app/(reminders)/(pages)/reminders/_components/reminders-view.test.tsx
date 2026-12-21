import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { toast } from 'sonner';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { renderWithProviders, simulateBff } from '@/test/render';
import { RemindersView } from './reminders-view';
import { PAGE, rec } from '../_fixtures/reminders-view.fixtures';

vi.mock('@/hooks/use-app-context', () => ({ useAppContext: () => ({ centerId: 'CEN-01', today: '2026-12-16', user: { id: 'USR-01' } }) }));
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

describe('Reminders prioritized by risk', () => {
  beforeEach(() => {
    vi.mocked(toast.success).mockClear();
    vi.mocked(toast.error).mockClear();
  });

  it('shows the queue in the order the service returns, with the reason and the risk mark', async () => {
    simulateBff({ '/reminders?': () => ({ body: PAGE }) });
    renderWithProviders(<RemindersView />);
    const list = await screen.findByRole('list');
    const rows = within(list).getAllByRole('listitem');
    expect(rows.map((f) => within(f).getByText(/^PAC-/).textContent)).toEqual(['PAC-209', 'PAC-203', 'PAC-100']);
    expect(within(rows[0]).getByText('No-show risk')).toBeInTheDocument();
    expect(within(rows[2]).queryByText('No-show risk')).not.toBeInTheDocument();
    expect(within(rows[0]).getByText('2 no-shows in the last 90 days.')).toBeInTheDocument();
  });

  it('by default requests tomorrow\'s appointments, only those pending to send', async () => {
    const calls = simulateBff({ '/reminders?': () => ({ body: PAGE }) });
    renderWithProviders(<RemindersView />);
    await screen.findByRole('list');
    expect(calls[0].url).toContain('date=2026-12-17');
    expect(calls[0].url).toContain('status=pending');
  });

  it('sending records who sends it and notifies', async () => {
    const calls = simulateBff({
      '/reminders?': () => ({ body: PAGE }),
      '/reminders/7/send': () => ({ body: rec(7, 1, 'PAC-209', 2, { status: 'sent' }) }),
    });
    renderWithProviders(<RemindersView />);
    await userEvent.click(await screen.findByRole('button', { name: 'Send reminder to PAC-209' }));
    await waitFor(() => expect(toast.success).toHaveBeenCalledWith('Reminder sent to PAC-209.'));
    const delivery = calls.find((l) => l.url.includes('/7/send'))!;
    expect(JSON.parse(String(delivery.init?.body))).toEqual({ userId: 'USR-01' });
  });

  it('an already sent reminder no longer offers the button', async () => {
    simulateBff({ '/reminders?': () => ({ body: { ...PAGE, items: [rec(7, 1, 'PAC-209', 2, { status: 'sent', sentAt: '2026-12-16T12:10:00' })] } }) });
    renderWithProviders(<RemindersView />);
    expect(await screen.findByText('Sent')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Enviar recordatorio/ })).not.toBeInTheDocument();
  });

  it('if the server says it was already sent, it shows its message', async () => {
    simulateBff({
      '/reminders?': () => ({ body: PAGE }),
      '/reminders/7/send': () => ({ status: 409, body: { code: 'REMINDER_ALREADY_SENT', message: 'This reminder was already sent.' } }),
    });
    renderWithProviders(<RemindersView />);
    await userEvent.click(await screen.findByRole('button', { name: 'Send reminder to PAC-209' }));
    await waitFor(() => expect(toast.error).toHaveBeenCalledWith('This reminder was already sent.'));
  });

  it('with no queue it offers to build it and explains the result', async () => {
    const calls = simulateBff({
      '/reminders/generate': () => ({ body: { centerId: 'CEN-01', date: '2026-12-17', candidates: 19, created: 19, updated: 0, skippedBySent: 0 } }),
      '/reminders?': () => ({ body: { items: [], total: 0, page: 1, pageSize: 25 } }),
    });
    renderWithProviders(<RemindersView />);
    expect(await screen.findByText('No reminders to send')).toBeInTheDocument();
    await userEvent.click(screen.getAllByRole('button', { name: 'Build queue' })[0]);
    await waitFor(() => expect(toast.success).toHaveBeenCalledWith('Queue ready: 19 appointments to confirm.', { description: '19 new' }));
    const generate = calls.find((l) => l.url.endsWith('/reminders/generate'))!;
    expect(JSON.parse(String(generate.init?.body))).toEqual({ centerId: 'CEN-01', date: '2026-12-17' });
  });
});
