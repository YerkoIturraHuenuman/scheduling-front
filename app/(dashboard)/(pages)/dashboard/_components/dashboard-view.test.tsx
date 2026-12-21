import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { renderWithProviders, simulateBff } from '@/test/render';
import { DashboardView } from './dashboard-view';
import { SUMMARY, OFFER } from '../_fixtures/dashboard-view.fixtures';

const session = vi.hoisted(() => ({ role: 'manager' as 'manager' | 'secretary' }));
vi.mock('@/hooks/use-app-context', () => ({
  useAppContext: () => ({ centerId: 'CEN-01', today: '2026-12-16', role: session.role, user: { id: session.role === 'manager' ? 'USR-03' : 'USR-01' } }),
}));

vi.mock('recharts', async (original) => {
  const real = await original<typeof import('recharts')>();
  return { ...real, ResponsiveContainer: ({ children }: { children: React.ReactNode }) => <div>{children}</div> };
});

describe('US-5 · manager dashboard', () => {
  let calls: ReturnType<typeof simulateBff>;
  beforeEach(() => {
    session.role = 'manager';
    calls = simulateBff({
      '/dashboard/summary': () => ({ body: SUMMARY }),
      '/dashboard/offers': () => ({ body: { items: [OFFER], total: 1, page: 1, pageSize: 15 } }),
    });
  });

  it('shows released slots, recovered slots and the rate in words', async () => {
    renderWithProviders(<DashboardView />);
    const summary = await screen.findByRole('region', { name: 'Period summary' });
    expect(within(summary).getByText('Released slots').nextElementSibling).toHaveTextContent('4');
    expect(within(summary).getByText('Recovered slots').nextElementSibling).toHaveTextContent('1');
    expect(within(summary).getByText(/25% of the released/)).toBeInTheDocument();
  });

  it('the offer history shows who offered and who recorded the response', async () => {
    renderWithProviders(<DashboardView />);
    expect(await screen.findByText('PAC-022')).toBeInTheDocument();
    expect(screen.getByText('Rejected')).toBeInTheDocument();
    expect(screen.getAllByText('Camila Rojas')).toHaveLength(2);
  });

  it('requests the data with the default period and sends who is querying', async () => {
    renderWithProviders(<DashboardView />);
    await screen.findByText('PAC-022');
    const summary = calls.find((l) => l.url.includes('/dashboard/summary'))!;
    expect(summary.url).toContain('from=2026-12-16');
    expect(summary.url).toContain('to=2026-12-18');
    expect((summary.init?.headers as Record<string, string>)['x-user-id']).toBe('USR-03');
  });

  it('an inverted period is explained and queries nothing', async () => {
    renderWithProviders(<DashboardView />);
    await screen.findByText('PAC-022');
    calls.length = 0;
    fireEvent.change(screen.getByLabelText('From'), { target: { value: '2026-12-20' } });
    expect(await screen.findByRole('alert')).toHaveTextContent('cannot be later');
    expect(calls).toHaveLength(0);
  });

  it('a secretary sees an explanation and the dashboard is not queried', async () => {
    session.role = 'secretary';
    renderWithProviders(<DashboardView />);
    expect(await screen.findByText('This dashboard is for the center manager')).toBeInTheDocument();
    expect(calls).toHaveLength(0);
  });

  it('if there are no offers in the period it says so', async () => {
    simulateBff({ '/dashboard/summary': () => ({ body: SUMMARY }), '/dashboard/offers': () => ({ body: { items: [], total: 0, page: 1, pageSize: 15 } }) });
    renderWithProviders(<DashboardView />);
    expect(await screen.findByText('No offers in this period')).toBeInTheDocument();
  });

  it('if the summary fails it allows retrying', async () => {
    simulateBff({ '/dashboard/summary': () => ({ status: 503, body: { message: 'x' } }), '/dashboard/offers': () => ({ body: { items: [], total: 0, page: 1, pageSize: 15 } }) });
    renderWithProviders(<DashboardView />);
    const error = await screen.findByText('We could not load the period summary.');
    expect(error).toBeInTheDocument();
    simulateBff({ '/dashboard/summary': () => ({ body: SUMMARY }), '/dashboard/offers': () => ({ body: { items: [], total: 0, page: 1, pageSize: 15 } }) });
    await userEvent.click(screen.getAllByRole('button', { name: 'Retry' })[0]);
    await waitFor(() => expect(screen.getByRole('region', { name: 'Period summary' })).toBeInTheDocument());
  });
});
