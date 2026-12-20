import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { toast } from 'sonner';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { renderConProveedores, simularBff } from '@/test/render';
import { CuposView } from './cupos-view';

vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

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

const oferta = (id: number, orden: number, pacienteId: string, respuesta: string) => ({
  id, cupoId: 7, orden, pacienteId, motivo: '', respuesta, ofrecidaEn: '2026-12-16T12:00:00', ofrecidaPor: 'USR-01',
  respondidaEn: respuesta === 'pendiente' ? null : '2026-12-16T12:05:00', respondidaPor: respuesta === 'pendiente' ? null : 'USR-01',
});

describe('H4 · ofrecer y registrar la respuesta', () => {
  const posts = (llamadas: ReturnType<typeof simularBff>) => llamadas.filter((l) => l.init?.method === 'POST');

  beforeEach(() => {
    navegacion.cupo = '7';
    vi.mocked(toast.success).mockClear();
    vi.mocked(toast.error).mockClear();
  });

  it('sin oferta en curso propone ofrecer a la primera y lo registra a nombre de quien actúa', async () => {
    const llamadas = simularBff({
      '/cupos/7/candidatos': () => ({ body: CANDIDATOS }),
      '/cupos/7/ofertas': (init) => (init?.method === 'POST' ? { status: 201, body: oferta(1, 1, 'PAC-022', 'pendiente') } : { body: [] }),
      '/cupos?': () => ({ body: [cupo(7)] }),
    });
    renderConProveedores(<CuposView />);
    await userEvent.click(await screen.findByRole('button', { name: 'Ofrecer a PAC-022' }));
    await waitFor(() => expect(posts(llamadas)).toHaveLength(1));
    expect(JSON.parse(String(posts(llamadas)[0].init?.body))).toEqual({ usuarioId: 'USR-01' });
    expect(toast.success).toHaveBeenCalledWith('Cupo ofrecido a PAC-022.', expect.anything());
  });

  it('con una oferta en curso muestra a quién se esperó y las tres respuestas', async () => {
    simularBff({
      '/cupos/7/candidatos': () => ({ body: CANDIDATOS }),
      '/cupos/7/ofertas': () => ({ body: [oferta(1, 1, 'PAC-022', 'pendiente')] }),
      '/cupos?': () => ({ body: [cupo(7)] }),
    });
    renderConProveedores(<CuposView />);
    const bloque = await screen.findByRole('region', { name: 'Oferta en curso' });
    expect(within(bloque).getByText('PAC-022')).toBeInTheDocument();
    for (const nombre of ['Aceptó', 'Rechazó', 'No contestó']) expect(within(bloque).getByRole('button', { name: nombre })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Ofrecer a/ })).not.toBeInTheDocument();
  });

  it('CA2: al rechazar se registra y se informa que pasó a la siguiente persona', async () => {
    const llamadas = simularBff({
      '/cupos/7/candidatos': () => ({ body: CANDIDATOS }),
      '/cupos/7/ofertas': () => ({ body: [oferta(1, 1, 'PAC-022', 'pendiente')] }),
      '/ofertas/1/respuesta': () => ({ body: { oferta: oferta(1, 1, 'PAC-022', 'rechaza'), siguienteOferta: oferta(2, 2, 'PAC-014', 'pendiente'), sinMasCandidatos: false, citaCreada: null, cupo: cupo(7) } }),
      '/cupos?': () => ({ body: [cupo(7)] }),
    });
    renderConProveedores(<CuposView />);
    await userEvent.click(await screen.findByRole('button', { name: 'Rechazó' }));
    await waitFor(() => expect(posts(llamadas)).toHaveLength(1));
    expect(JSON.parse(String(posts(llamadas)[0].init?.body))).toEqual({ respuesta: 'rechaza', usuarioId: 'USR-01' });
    await waitFor(() => expect(toast.success).toHaveBeenCalledWith('PAC-022 rechazó.', { description: expect.stringContaining('PAC-014') }));
  });

  it('«Aceptó» pide confirmar antes de agendar y «Volver» no envía nada', async () => {
    const llamadas = simularBff({
      '/cupos/7/candidatos': () => ({ body: CANDIDATOS }),
      '/cupos/7/ofertas': () => ({ body: [oferta(1, 1, 'PAC-022', 'pendiente')] }),
      '/cupos?': () => ({ body: [cupo(7)] }),
    });
    renderConProveedores(<CuposView />);
    await userEvent.click(await screen.findByRole('button', { name: 'Aceptó' }));
    expect(await screen.findByText('¿Confirmar que aceptó?')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Volver' }));
    expect(posts(llamadas)).toHaveLength(0);
  });

  it('el historial muestra cada oferta con su respuesta y quién la registró (R5)', async () => {
    simularBff({
      '/cupos/7/candidatos': () => ({ body: CANDIDATOS }),
      '/cupos/7/ofertas': () => ({ body: [oferta(1, 1, 'PAC-022', 'rechaza'), oferta(2, 2, 'PAC-014', 'pendiente')] }),
      '/cupos?': () => ({ body: [cupo(7)] }),
    });
    renderConProveedores(<CuposView />);
    const titulo = await screen.findByRole('heading', { name: 'Historial de ofertas' });
    const seccion = titulo.closest('section') as HTMLElement;
    expect(await within(seccion).findByText('Rechazó')).toBeInTheDocument();
    expect(within(seccion).getByText('Esperando respuesta')).toBeInTheDocument();
    expect(within(seccion).getByText(/respondida .* por USR-01/)).toBeInTheDocument();
    expect(within(seccion).queryByRole('button')).not.toBeInTheDocument(); // sin borrar ni editar
  });

  it('un cupo recuperado no ofrece acciones', async () => {
    simularBff({
      '/cupos/7/candidatos': () => ({ body: { ...CANDIDATOS, cupo: cupo(7, { estado: 'recuperado', vigente: false }) } }),
      '/cupos/7/ofertas': () => ({ body: [oferta(1, 1, 'PAC-022', 'acepta')] }),
      '/cupos?': () => ({ body: [cupo(7, { estado: 'recuperado', vigente: false })] }),
    });
    renderConProveedores(<CuposView />);
    expect(await screen.findByText(/ya fue recuperado/)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Ofrecer a/ })).not.toBeInTheDocument();
  });

  it('si el servidor rechaza la acción muestra su mensaje', async () => {
    simularBff({
      '/cupos/7/candidatos': () => ({ body: CANDIDATOS }),
      '/cupos/7/ofertas': (init) => (init?.method === 'POST' ? { status: 409, body: { code: 'CUPO_NO_DISPONIBLE', message: 'Este cupo ya fue recuperado.' } } : { body: [] }),
      '/cupos?': () => ({ body: [cupo(7)] }),
    });
    renderConProveedores(<CuposView />);
    await userEvent.click(await screen.findByRole('button', { name: 'Ofrecer a PAC-022' }));
    await waitFor(() => expect(toast.error).toHaveBeenCalledWith('Este cupo ya fue recuperado.'));
  });
});
