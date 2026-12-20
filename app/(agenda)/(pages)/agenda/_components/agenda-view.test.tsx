import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { toast } from 'sonner';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { renderConProveedores, simularBff } from '@/test/render';
import { AgendaView } from './agenda-view';

vi.mock('@/hooks/use-contexto', () => ({ useContexto: () => ({ centroId: 'CEN-01', hoy: '2026-12-16', usuario: { id: 'USR-01' } }) }));
vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }) }));
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

const cita = (id: string, estado: string, riesgo = false) => ({
  id, estado, inicio: '2026-12-16T09:00:00', fin: '2026-12-16T09:30:00', duracionMin: 30, origen: 'agenda',
  tipoConsulta: { codigo: 1, nombre: 'Primera consulta' },
  paciente: { id: `PAC-${id}`, tipoIdentificador: 7, riesgoInasistencia: riesgo, inasistencias90d: riesgo ? 2 : 0 },
});

const AGENDA = {
  fecha: '2026-12-16', centroId: 'CEN-01', resumen: { total: 3, porEstado: {} }, advertencias: [],
  cuposAbiertos: [{ id: 1, citaId: 'X', inicio: '2026-12-17T09:00:00', fin: '2026-12-17T09:30:00', box: 'B4', profesional: { id: 'P', nombre: 'Dra. P' }, especialidad: { codigo: 53, nombre: 'Traumatología' } }],
  boxes: [
    { box: 'B1', profesional: { id: 'P1', nombre: 'Dra. Isabel Fuentes (ficticia)' }, especialidad: { codigo: 3, nombre: 'Cardiología' }, citas: [cita('001', 'atendida'), cita('052', 'agendada', true)] },
    { box: 'B2', profesional: { id: 'P2', nombre: 'Dr. Tomás Bravo (ficticio)' }, especialidad: { codigo: 53, nombre: 'Traumatología' }, citas: [cita('003', 'cancelada')] },
  ],
};

describe('H1 · agenda del día', () => {
  beforeEach(() => {
    simularBff({ '/agenda': () => ({ body: AGENDA }) });
  });

  it('muestra cada box con su profesional, las citas con su estado en texto y la marca de riesgo', async () => {
    renderConProveedores(<AgendaView />);
    expect(await screen.findByRole('heading', { name: 'Dra. Isabel Fuentes' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Dr. Tomás Bravo' })).toBeInTheDocument();
    expect(screen.getByText('PAC-052')).toBeInTheDocument();
    expect(screen.getAllByText('Riesgo de inasistencia')).toHaveLength(1); // CA5: solo quien tiene 2+ inasistencias
    expect(screen.getByText('Atendida', { selector: 'span.rounded-full' })).toBeInTheDocument();
  });

  it('avisa de los cupos liberados y lleva a ofrecerlos', async () => {
    renderConProveedores(<AgendaView />);
    expect(await screen.findByText('1 cupo liberado para ofrecer')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Ofrecer cupos/ })).toHaveAttribute('href', '/cupos');
  });

  it('el chip de estado filtra las citas y se puede quitar', async () => {
    renderConProveedores(<AgendaView />);
    await screen.findByText('PAC-052');
    const grupo = screen.getByRole('group', { name: 'Filtrar por estado' });
    await userEvent.click(within(grupo).getByRole('button', { name: /Cancelada/ }));
    expect(screen.queryByText('PAC-052')).not.toBeInTheDocument();
    expect(screen.getByText('PAC-003')).toBeInTheDocument();
    await userEvent.click(within(grupo).getByRole('button', { name: /Cancelada/ }));
    expect(screen.getByText('PAC-052')).toBeInTheDocument();
  });

  it('pide la agenda del centro y la fecha de hoy', async () => {
    const llamadas = simularBff({ '/agenda': () => ({ body: AGENDA }) });
    renderConProveedores(<AgendaView />);
    await screen.findByText('PAC-052');
    expect(llamadas[0].url).toContain('/agenda?fecha=2026-12-16&centroId=CEN-01');
  });

  it('si falla, lo dice y permite reintentar', async () => {
    simularBff({ '/agenda': () => ({ status: 503, body: { code: 'SERVICIO_NO_DISPONIBLE', message: 'caído' } }) });
    renderConProveedores(<AgendaView />);
    expect(await screen.findByText('No pudimos cargar la agenda de este día.')).toBeInTheDocument();
    simularBff({ '/agenda': () => ({ body: AGENDA }) });
    await userEvent.click(screen.getByRole('button', { name: 'Reintentar' }));
    await waitFor(() => expect(screen.getByText('PAC-052')).toBeInTheDocument());
  });
});

describe('H2 · registrar llegó, no asistió o canceló', () => {
  const abrirMenu = async (paciente: string) => userEvent.click(await screen.findByRole('button', { name: `Registrar cambio de estado de ${paciente}` }));

  it('desde «agendada» ofrece confirmar, cancelar y no asistió; no ofrece llegar (R1)', async () => {
    renderConProveedores(<AgendaView />);
    await abrirMenu('PAC-052');
    expect(await screen.findByRole('menuitem', { name: 'Marcar como confirmada' })).toBeInTheDocument();
    expect(screen.getByRole('menuitem', { name: 'Cancelar la cita' })).toBeInTheDocument();
    expect(screen.getByRole('menuitem', { name: 'Registrar que no asistió' })).toBeInTheDocument();
    expect(screen.queryByRole('menuitem', { name: 'Registrar llegada' })).not.toBeInTheDocument();
  });

  it('CA4: una cita atendida no ofrece ningún cambio', async () => {
    renderConProveedores(<AgendaView />);
    await screen.findByText('PAC-001');
    expect(screen.queryByRole('button', { name: 'Registrar cambio de estado de PAC-001' })).not.toBeInTheDocument();
  });

  it('cancelar pide confirmación y, al confirmar, envía el cambio con quién lo registra', async () => {
    const llamadas = simularBff({
      '/agenda': () => ({ body: AGENDA }),
      '/citas/052/estado': () => ({ body: { cita: { id: '052', estadoAnterior: 'agendada', estado: 'cancelada', inicio: '2026-12-16T09:00:00' }, cupoLiberado: { id: 9, inicio: '2026-12-16T09:00:00' } } }),
    });
    renderConProveedores(<AgendaView />);
    await abrirMenu('PAC-052');
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Cancelar la cita' }));

    expect(await screen.findByText('¿Cancelar esta cita?')).toBeInTheDocument();
    expect(llamadas.some((l) => l.init?.method === 'PATCH')).toBe(false); // todavía nada se envió

    await userEvent.click(screen.getByRole('button', { name: 'Cancelar cita' }));
    await waitFor(() => expect(llamadas.some((l) => l.init?.method === 'PATCH')).toBe(true));
    const patch = llamadas.find((l) => l.init?.method === 'PATCH')!;
    expect(JSON.parse(String(patch.init?.body))).toEqual({ estado: 'cancelada', usuarioId: 'USR-01' });
  });

  it('«Volver» en el diálogo no envía nada', async () => {
    const llamadas = simularBff({ '/agenda': () => ({ body: AGENDA }) });
    renderConProveedores(<AgendaView />);
    await abrirMenu('PAC-052');
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Registrar que no asistió' }));
    await userEvent.click(await screen.findByRole('button', { name: 'Volver' }));
    expect(llamadas.some((l) => l.init?.method === 'PATCH')).toBe(false);
  });

  it('confirmar una cita no pide diálogo y se envía al tiro', async () => {
    const llamadas = simularBff({
      '/agenda': () => ({ body: AGENDA }),
      '/citas/052/estado': () => ({ body: { cita: { id: '052', estadoAnterior: 'agendada', estado: 'confirmada', inicio: '2026-12-16T09:00:00' }, cupoLiberado: null } }),
    });
    renderConProveedores(<AgendaView />);
    await abrirMenu('PAC-052');
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Marcar como confirmada' }));
    await waitFor(() => expect(llamadas.some((l) => l.init?.method === 'PATCH')).toBe(true));
    expect(screen.queryByText('¿Cancelar esta cita?')).not.toBeInTheDocument();
  });

  it('si el servidor rechaza el cambio (R1) muestra su mensaje', async () => {
    simularBff({
      '/agenda': () => ({ body: AGENDA }),
      '/citas/052/estado': () => ({ status: 422, body: { code: 'TRANSICION_INVALIDA', message: 'La cita ya no admite ese cambio.' } }),
    });
    renderConProveedores(<AgendaView />);
    await abrirMenu('PAC-052');
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Marcar como confirmada' }));
    await waitFor(() => expect(toast.error).toHaveBeenCalledWith('La cita ya no admite ese cambio.'));
  });
});
