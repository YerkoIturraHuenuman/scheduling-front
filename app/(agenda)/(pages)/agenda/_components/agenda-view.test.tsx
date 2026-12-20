import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { renderConProveedores, simularBff } from '@/test/render';
import { AgendaView } from './agenda-view';

vi.mock('@/hooks/use-contexto', () => ({ useContexto: () => ({ centroId: 'CEN-01', hoy: '2026-12-16' }) }));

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
