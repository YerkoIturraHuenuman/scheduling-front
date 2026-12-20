import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { renderConProveedores, simularBff } from '@/test/render';
import { CuposView } from './cupos-view';

const navegacion = vi.hoisted(() => ({ cupo: null as string | null, replace: vi.fn() }));

vi.mock('@/hooks/use-contexto', () => ({ useContexto: () => ({ centroId: 'CEN-01', hoy: '2026-12-16', usuario: { id: 'USR-01' } }) }));
vi.mock('next/navigation', () => ({
  usePathname: () => '/cupos',
  useRouter: () => ({ replace: navegacion.replace, push: vi.fn() }),
  useSearchParams: () => new URLSearchParams(navegacion.cupo ? `cupo=${navegacion.cupo}` : ''),
}));

const cupo = (id: number, over: object = {}) => ({
  id, citaId: `CIT-${id}`, centroId: 'CEN-01', profesional: { id: 'P', nombre: 'Dr. Tomás Bravo (ficticio)' }, box: 'B3',
  especialidad: { codigo: 3, nombre: 'Cardiología' }, inicio: '2026-12-17T09:00:00', fin: '2026-12-17T09:30:00',
  estado: 'abierto', vigente: true, liberadoEn: '2026-12-16T12:00:00', ofertas: { total: 0, pendiente: null }, ...over,
});

const CANDIDATOS = {
  cupo: cupo(7),
  totalElegibles: 3,
  candidatos: [
    { posicion: 1, listaEsperaId: 2, pacienteId: 'PAC-022', tipoIdentificador: 7, prioridad: 'Alta', fechaIngreso: '2026-11-28', motivo: 'Prioridad Alta, en espera desde 28-11-2026; es la primera.' },
    { posicion: 2, listaEsperaId: 1, pacienteId: 'PAC-014', tipoIdentificador: 7, prioridad: 'Alta', fechaIngreso: '2026-12-01', motivo: 'Prioridad Alta, en espera desde 01-12-2026; va 2.º.' },
    { posicion: 3, listaEsperaId: 3, pacienteId: 'PAC-031', tipoIdentificador: 7, prioridad: 'Media', fechaIngreso: '2026-11-20', motivo: 'Prioridad Media; va 3.º.' },
  ],
  omitidos: [{ pacienteId: 'PAC-070', prioridad: 'Alta', fechaIngreso: '2026-11-01', motivo: 'Ya tiene otra cita a esa hora.' }],
};

describe('H3 · a quién ofrecer un cupo liberado', () => {
  beforeEach(() => {
    navegacion.cupo = null;
    navegacion.replace.mockClear();
    simularBff({
      '/cupos/7/candidatos': () => ({ body: CANDIDATOS }),
      '/cupos?': () => ({ body: [cupo(7), cupo(8, { vigente: false, inicio: '2026-12-15T09:00:00' })] }),
    });
  });

  it('lista los cupos y marca como vencido el que ya pasó', async () => {
    renderConProveedores(<CuposView />);
    expect(await screen.findAllByRole('button', { name: /Ver a quién ofrecer el cupo de Cardiología/ })).toHaveLength(2);
    expect(screen.getByText('Disponible')).toBeInTheDocument();
    expect(screen.getByText('Vencido')).toBeInTheDocument();
  });

  it('al elegir un cupo abre sus candidatos en la URL', async () => {
    renderConProveedores(<CuposView />);
    const botones = await screen.findAllByRole('button', { name: /Ver a quién ofrecer el cupo/ });
    await userEvent.click(botones[0]);
    expect(navegacion.replace).toHaveBeenCalledWith('/cupos?cupo=7', { scroll: false });
  });

  it('CA1: muestra a PAC-022 primero, luego PAC-014 y PAC-031, cada uno con su motivo', async () => {
    navegacion.cupo = '7';
    renderConProveedores(<CuposView />);
    const panel = await screen.findByRole('dialog');
    await within(panel).findByText('PAC-022');
    const lista = panel.querySelector('ol') as HTMLElement; // la lista ordenada de candidatos (no la de omitidos)
    const filas = within(lista).getAllByRole('listitem');
    expect(filas.map((f) => within(f).getByText(/^PAC-/).textContent)).toEqual(['PAC-022', 'PAC-014', 'PAC-031']);
    expect(within(filas[0]).getByText(/es la primera/)).toBeInTheDocument();
    expect(within(filas[0]).getByText('Prioridad Alta')).toBeInTheDocument();
  });

  it('explica a quién no se ofrece y por qué (R4)', async () => {
    navegacion.cupo = '7';
    renderConProveedores(<CuposView />);
    expect(await screen.findByText('1 persona no entra en este cupo')).toBeInTheDocument();
    expect(screen.getByText('Ya tiene otra cita a esa hora.')).toBeInTheDocument();
  });

  it('sin cupos explica cuándo aparecerán', async () => {
    simularBff({ '/cupos?': () => ({ body: [] }) });
    renderConProveedores(<CuposView />);
    expect(await screen.findByText('No hay cupos por ofrecer')).toBeInTheDocument();
  });
});
