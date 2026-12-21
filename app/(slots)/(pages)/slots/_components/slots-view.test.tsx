import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { toast } from 'sonner';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { renderWithProviders, simulateBff } from '@/test/render';
import { SlotsView } from './slots-view';
import { CANDIDATES, slot } from '../_fixtures/slots-view.fixtures';

vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

const navigation = vi.hoisted(() => ({ slot: null as string | null, replace: vi.fn() }));

vi.mock('@/hooks/use-app-context', () => ({ useAppContext: () => ({ centerId: 'CEN-01', today: '2026-12-16', user: { id: 'USR-01' } }) }));
vi.mock('next/navigation', () => ({
  usePathname: () => '/slots',
  useRouter: () => ({ replace: navigation.replace, push: vi.fn() }),
  useSearchParams: () => new URLSearchParams(navigation.slot ? `slot=${navigation.slot}` : ''),
}));

describe('H3 · who to offer a released slot to', () => {
  beforeEach(() => {
    navigation.slot = null;
    navigation.replace.mockClear();
    simulateBff({
      '/slots/7/candidates': () => ({ body: CANDIDATES }),
      '/slots?': () => ({ body: [slot(7), slot(8, { active: false, startsAt: '2026-12-15T09:00:00' })] }),
    });
  });

  it('lists the slots and marks as expired the one that has passed', async () => {
    renderWithProviders(<SlotsView />);
    expect(await screen.findAllByRole('button', { name: /See who to offer the slot of Cardiología/ })).toHaveLength(2);
    expect(screen.getByText('Available')).toBeInTheDocument();
    expect(screen.getByText('Expired')).toBeInTheDocument();
  });

  it('choosing a slot opens its candidates in the URL', async () => {
    renderWithProviders(<SlotsView />);
    const buttons = await screen.findAllByRole('button', { name: /See who to offer the slot/ });
    await userEvent.click(buttons[0]);
    expect(navigation.replace).toHaveBeenCalledWith('/slots?slot=7', { scroll: false });
  });

  it('CA1: shows PAC-022 first, then PAC-014 and PAC-031, each with their reason', async () => {
    navigation.slot = '7';
    renderWithProviders(<SlotsView />);
    const dashboard = await screen.findByRole('dialog');
    await within(dashboard).findByText('PAC-022');
    const list = dashboard.querySelector('ol') as HTMLElement;
    const rows = within(list).getAllByRole('listitem');
    expect(rows.map((f) => within(f).getByText(/^PAC-/).textContent)).toEqual(['PAC-022', 'PAC-014', 'PAC-031']);
    expect(within(rows[0]).getByText(/it is first/)).toBeInTheDocument();
    expect(within(rows[0]).getByText('Priority High')).toBeInTheDocument();
  });

  it('explains who is not offered and why (R4)', async () => {
    navigation.slot = '7';
    renderWithProviders(<SlotsView />);
    expect(await screen.findByText('1 person does not fit this slot')).toBeInTheDocument();
    expect(screen.getByText('Already has another appointment at that time.')).toBeInTheDocument();
  });

  it('with no slots it explains when they will appear', async () => {
    simulateBff({ '/slots?': () => ({ body: [] }) });
    renderWithProviders(<SlotsView />);
    expect(await screen.findByText('No slots to offer')).toBeInTheDocument();
  });
});

const offer = (id: number, order: number, patientId: string, response: string) => ({
  id, slotId: 7, order, patientId, reason: '', response, offeredAt: '2026-12-16T12:00:00', offeredBy: 'USR-01',
  answeredAt: response === 'pending' ? null : '2026-12-16T12:05:00', answeredBy: response === 'pending' ? null : 'USR-01',
});

describe('H4 · offer and record the response', () => {
  const posts = (calls: ReturnType<typeof simulateBff>) => calls.filter((l) => l.init?.method === 'POST');

  beforeEach(() => {
    navigation.slot = '7';
    vi.mocked(toast.success).mockClear();
    vi.mocked(toast.error).mockClear();
  });

  it('with no offer in progress it proposes offering to the first and records it on behalf of whoever acts', async () => {
    const calls = simulateBff({
      '/slots/7/candidates': () => ({ body: CANDIDATES }),
      '/slots/7/offers': (init) => (init?.method === 'POST' ? { status: 201, body: offer(1, 1, 'PAC-022', 'pending') } : { body: [] }),
      '/slots?': () => ({ body: [slot(7)] }),
    });
    renderWithProviders(<SlotsView />);
    await userEvent.click(await screen.findByRole('button', { name: 'Offer to PAC-022' }));
    await waitFor(() => expect(posts(calls)).toHaveLength(1));
    expect(JSON.parse(String(posts(calls)[0].init?.body))).toEqual({ userId: 'USR-01' });
    expect(toast.success).toHaveBeenCalledWith('Slot offered to PAC-022.', expect.anything());
  });

  it('with an offer in progress it shows who was waited for and the three responses', async () => {
    simulateBff({
      '/slots/7/candidates': () => ({ body: CANDIDATES }),
      '/slots/7/offers': () => ({ body: [offer(1, 1, 'PAC-022', 'pending')] }),
      '/slots?': () => ({ body: [slot(7)] }),
    });
    renderWithProviders(<SlotsView />);
    const block = await screen.findByRole('region', { name: 'Offer in progress' });
    expect(within(block).getByText('PAC-022')).toBeInTheDocument();
    for (const name of ['Accepted', 'Rejected', 'No answer']) expect(within(block).getByRole('button', { name: name })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Ofrecer a/ })).not.toBeInTheDocument();
  });

  it('CA2: on rejection it is recorded and it reports that it passed to the next person', async () => {
    const calls = simulateBff({
      '/slots/7/candidates': () => ({ body: CANDIDATES }),
      '/slots/7/offers': () => ({ body: [offer(1, 1, 'PAC-022', 'pending')] }),
      '/offers/1/response': () => ({ body: { offer: offer(1, 1, 'PAC-022', 'rejected'), nextOffer: offer(2, 2, 'PAC-014', 'pending'), noMoreCandidates: false, createdAppointment: null, slot: slot(7) } }),
      '/slots?': () => ({ body: [slot(7)] }),
    });
    renderWithProviders(<SlotsView />);
    await userEvent.click(await screen.findByRole('button', { name: 'Rejected' }));
    await waitFor(() => expect(posts(calls)).toHaveLength(1));
    expect(JSON.parse(String(posts(calls)[0].init?.body))).toEqual({ response: 'rejected', userId: 'USR-01' });
    await waitFor(() => expect(toast.success).toHaveBeenCalledWith('PAC-022 rejected.', { description: expect.stringContaining('PAC-014') }));
  });

  it('"Accepted" asks to confirm before scheduling and "Back" sends nothing', async () => {
    const calls = simulateBff({
      '/slots/7/candidates': () => ({ body: CANDIDATES }),
      '/slots/7/offers': () => ({ body: [offer(1, 1, 'PAC-022', 'pending')] }),
      '/slots?': () => ({ body: [slot(7)] }),
    });
    renderWithProviders(<SlotsView />);
    await userEvent.click(await screen.findByRole('button', { name: 'Accepted' }));
    expect(await screen.findByText('Confirm that they accepted?')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Return' }));
    expect(posts(calls)).toHaveLength(0);
  });

  it('the history shows each offer with its response and who recorded it (R5)', async () => {
    simulateBff({
      '/slots/7/candidates': () => ({ body: CANDIDATES }),
      '/slots/7/offers': () => ({ body: [offer(1, 1, 'PAC-022', 'rejected'), offer(2, 2, 'PAC-014', 'pending')] }),
      '/slots?': () => ({ body: [slot(7)] }),
    });
    renderWithProviders(<SlotsView />);
    const title = await screen.findByRole('heading', { name: 'Offer history' });
    const section = title.closest('section') as HTMLElement;
    expect(await within(section).findByText('Rejected')).toBeInTheDocument();
    expect(within(section).getByText('Waiting for response')).toBeInTheDocument();
    expect(within(section).getByText(/answered .* by USR-01/)).toBeInTheDocument();
    expect(within(section).queryByRole('button')).not.toBeInTheDocument();
  });

  it('a recovered slot offers no actions', async () => {
    simulateBff({
      '/slots/7/candidates': () => ({ body: { ...CANDIDATES, slot: slot(7, { status: 'recovered', active: false }) } }),
      '/slots/7/offers': () => ({ body: [offer(1, 1, 'PAC-022', 'accepted')] }),
      '/slots?': () => ({ body: [slot(7, { status: 'recovered', active: false })] }),
    });
    renderWithProviders(<SlotsView />);
    expect(await screen.findByText(/was already recovered/)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Ofrecer a/ })).not.toBeInTheDocument();
  });

  it('if the server rejects the action it shows its message', async () => {
    simulateBff({
      '/slots/7/candidates': () => ({ body: CANDIDATES }),
      '/slots/7/offers': (init) => (init?.method === 'POST' ? { status: 409, body: { code: 'SLOT_NOT_AVAILABLE', message: 'This slot was already recovered.' } } : { body: [] }),
      '/slots?': () => ({ body: [slot(7)] }),
    });
    renderWithProviders(<SlotsView />);
    await userEvent.click(await screen.findByRole('button', { name: 'Offer to PAC-022' }));
    await waitFor(() => expect(toast.error).toHaveBeenCalledWith('This slot was already recovered.'));
  });
});
