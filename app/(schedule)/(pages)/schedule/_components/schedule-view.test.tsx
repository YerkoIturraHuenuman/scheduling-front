import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { toast } from 'sonner';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { renderWithProviders, simulateBff } from '@/test/render';
import { ScheduleView } from './schedule-view';
import { SCHEDULE, appointment } from '../_fixtures/schedule-view.fixtures';

vi.mock('@/hooks/use-app-context', () => ({ useAppContext: () => ({ centerId: 'CEN-01', today: '2026-12-16', user: { id: 'USR-01' } }) }));
vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }) }));
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

describe('H1 · daily schedule', () => {
  beforeEach(() => {
    simulateBff({ '/schedule': () => ({ body: SCHEDULE }) });
  });

  it('shows each room with its professional, the appointments with their status as text and the risk mark', async () => {
    renderWithProviders(<ScheduleView />);
    expect(await screen.findByRole('heading', { name: 'Dra. Isabel Fuentes' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Dr. Tomás Bravo' })).toBeInTheDocument();
    expect(screen.getByText('PAC-052')).toBeInTheDocument();
    expect(screen.getAllByText('No-show risk')).toHaveLength(1);
    expect(screen.getByText('Attended', { selector: 'span.rounded-full' })).toBeInTheDocument();
  });

  it('notifies about released slots and leads to offering them', async () => {
    renderWithProviders(<ScheduleView />);
    expect(await screen.findByText('1 released slot to offer')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Offer slots/ })).toHaveAttribute('href', '/slots');
  });

  it('the status chip filters the appointments and can be removed', async () => {
    renderWithProviders(<ScheduleView />);
    await screen.findByText('PAC-052');
    const group = screen.getByRole('group', { name: 'Filter by status' });
    await userEvent.click(within(group).getByRole('button', { name: /Cancelled/ }));
    expect(screen.queryByText('PAC-052')).not.toBeInTheDocument();
    expect(screen.getByText('PAC-003')).toBeInTheDocument();
    await userEvent.click(within(group).getByRole('button', { name: /Cancelled/ }));
    expect(screen.getByText('PAC-052')).toBeInTheDocument();
  });

  it('requests the center\'s schedule and today\'s date', async () => {
    const calls = simulateBff({ '/schedule': () => ({ body: SCHEDULE }) });
    renderWithProviders(<ScheduleView />);
    await screen.findByText('PAC-052');
    expect(calls[0].url).toContain('/schedule?date=2026-12-16&centerId=CEN-01');
  });

  it('if it fails, it says so and allows retrying', async () => {
    simulateBff({ '/schedule': () => ({ status: 503, body: { code: 'SERVICE_NOT_AVAILABLE', message: 'down' } }) });
    renderWithProviders(<ScheduleView />);
    expect(await screen.findByText('We could not load the schedule for this day.')).toBeInTheDocument();
    simulateBff({ '/schedule': () => ({ body: SCHEDULE }) });
    await userEvent.click(screen.getByRole('button', { name: 'Retry' }));
    await waitFor(() => expect(screen.getByText('PAC-052')).toBeInTheDocument());
  });
});

describe('H2 · record arrived, no-show or cancelled', () => {
  const openMenu = async (patient: string) => userEvent.click(await screen.findByRole('button', { name: `Record status change for ${patient}` }));

  it('from "scheduled" it offers confirm, cancel and no-show; it does not offer arrived (R1)', async () => {
    renderWithProviders(<ScheduleView />);
    await openMenu('PAC-052');
    expect(await screen.findByRole('menuitem', { name: 'Mark as confirmed' })).toBeInTheDocument();
    expect(screen.getByRole('menuitem', { name: 'Cancel the appointment' })).toBeInTheDocument();
    expect(screen.getByRole('menuitem', { name: 'Record no-show' })).toBeInTheDocument();
    expect(screen.queryByRole('menuitem', { name: 'Record arrival' })).not.toBeInTheDocument();
  });

  it('CA4: an attended appointment offers no change', async () => {
    renderWithProviders(<ScheduleView />);
    await screen.findByText('PAC-001');
    expect(screen.queryByRole('button', { name: 'Record status change for PAC-001' })).not.toBeInTheDocument();
  });

  it('cancelling asks for confirmation and, on confirming, sends the change with who records it', async () => {
    const calls = simulateBff({
      '/schedule': () => ({ body: SCHEDULE }),
      '/appointments/052/status': () => ({ body: { appointment: { id: '052', previousStatus: 'scheduled', status: 'cancelled', startsAt: '2026-12-16T09:00:00' }, releasedSlot: { id: 9, startsAt: '2026-12-16T09:00:00' } } }),
    });
    renderWithProviders(<ScheduleView />);
    await openMenu('PAC-052');
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Cancel the appointment' }));

    expect(await screen.findByText('Cancel this appointment?')).toBeInTheDocument();
    expect(calls.some((l) => l.init?.method === 'PATCH')).toBe(false);

    await userEvent.click(screen.getByRole('button', { name: 'Cancel appointment' }));
    await waitFor(() => expect(calls.some((l) => l.init?.method === 'PATCH')).toBe(true));
    const patch = calls.find((l) => l.init?.method === 'PATCH')!;
    expect(JSON.parse(String(patch.init?.body))).toEqual({ status: 'cancelled', userId: 'USR-01' });
  });

  it('"Back" in the dialog sends nothing', async () => {
    const calls = simulateBff({ '/schedule': () => ({ body: SCHEDULE }) });
    renderWithProviders(<ScheduleView />);
    await openMenu('PAC-052');
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Record no-show' }));
    await userEvent.click(await screen.findByRole('button', { name: 'Return' }));
    expect(calls.some((l) => l.init?.method === 'PATCH')).toBe(false);
  });

  it('confirming an appointment asks for no dialog and is sent right away', async () => {
    const calls = simulateBff({
      '/schedule': () => ({ body: SCHEDULE }),
      '/appointments/052/status': () => ({ body: { appointment: { id: '052', previousStatus: 'scheduled', status: 'confirmed', startsAt: '2026-12-16T09:00:00' }, releasedSlot: null } }),
    });
    renderWithProviders(<ScheduleView />);
    await openMenu('PAC-052');
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Mark as confirmed' }));
    await waitFor(() => expect(calls.some((l) => l.init?.method === 'PATCH')).toBe(true));
    expect(screen.queryByText('Cancel this appointment?')).not.toBeInTheDocument();
  });

  it('if the server rejects the change (R1) it shows its message', async () => {
    simulateBff({
      '/schedule': () => ({ body: SCHEDULE }),
      '/appointments/052/status': () => ({ status: 422, body: { code: 'INVALID_TRANSITION', message: 'The appointment no longer accepts that change.' } }),
    });
    renderWithProviders(<ScheduleView />);
    await openMenu('PAC-052');
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Mark as confirmed' }));
    await waitFor(() => expect(toast.error).toHaveBeenCalledWith('The appointment no longer accepts that change.'));
  });
});
