import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { renderConProveedores, simularBff } from '@/test/render';
import { PanelView } from './panel-view';

const sesion = vi.hoisted(() => ({ rol: 'jefa' as 'jefa' | 'secretaria' }));
vi.mock('@/hooks/use-contexto', () => ({
  useContexto: () => ({ centroId: 'CEN-01', hoy: '2026-12-16', rol: sesion.rol, usuario: { id: sesion.rol === 'jefa' ? 'USR-03' : 'USR-01' } }),
}));

// Recharts mide el contenedor; en jsdom no hay layout, así que el gráfico se reemplaza por una tabla equivalente
vi.mock('recharts', async (original) => {
  const real = await original<typeof import('recharts')>();
  return { ...real, ResponsiveContainer: ({ children }: { children: React.ReactNode }) => <div>{children}</div> };
});

const RESUMEN = {
  centroId: 'CEN-01', periodo: { desde: '2026-12-16', hasta: '2026-12-18' },
  cupos: { liberados: 4, recuperados: 1, enGestion: 2, perdidos: 1, perdidosSinOfertas: 0, tasaRecuperacion: 0.25 },
  ofertas: { total: 6, aceptadas: 1, rechazadas: 3, noContestadas: 1, pendientes: 1, tasaAceptacion: 0.17 },
  horas: { agendadas: 76.5, perdidas: 7, recuperadas: 0.5, perdidasNetas: 6.5, porcentajePerdidas: 0.092, porcentajePerdidasNetas: 0.085 },
  perdidasPorMotivo: [{ motivo: 'no_asistio', etiqueta: 'No asistió (la hora ya pasó, no libera cupo)', citas: 9, horas: 4.5 }],
};
const OFERTA = {
  id: 1, cupoId: 7, orden: 1, pacienteId: 'PAC-022', respuesta: 'rechaza', motivo: '', ofrecidaEn: '2026-12-16T12:00:00',
  ofrecidaPor: { id: 'USR-01', nombre: 'Camila Rojas (secretaria, ficticia)' }, respondidaEn: '2026-12-16T12:05:00',
  respondidaPor: { id: 'USR-01', nombre: 'Camila Rojas (secretaria, ficticia)' },
  cupo: { inicio: '2026-12-17T09:00:00', box: 'B3', profesional: 'Dr. Bravo', especialidad: 'Cardiología' },
};

describe('H5 · panel de la jefa', () => {
  let llamadas: ReturnType<typeof simularBff>;
  beforeEach(() => {
    sesion.rol = 'jefa';
    llamadas = simularBff({
      '/panel/resumen': () => ({ body: RESUMEN }),
      '/panel/ofertas': () => ({ body: { items: [OFERTA], total: 1, page: 1, pageSize: 15 } }),
    });
  });

  it('muestra cupos liberados, recuperados y la tasa en palabras', async () => {
    renderConProveedores(<PanelView />);
    const resumen = await screen.findByRole('region', { name: 'Resumen del período' });
    expect(within(resumen).getByText('Cupos liberados').nextElementSibling).toHaveTextContent('4');
    expect(within(resumen).getByText('Cupos recuperados').nextElementSibling).toHaveTextContent('1');
    expect(within(resumen).getByText(/25 % de los liberados/)).toBeInTheDocument();
  });

  it('el historial de ofertas muestra quién ofreció y quién registró la respuesta', async () => {
    renderConProveedores(<PanelView />);
    expect(await screen.findByText('PAC-022')).toBeInTheDocument();
    expect(screen.getByText('Rechazó')).toBeInTheDocument();
    expect(screen.getAllByText('Camila Rojas')).toHaveLength(2);
  });

  it('pide los datos con el período por defecto y envía quién consulta', async () => {
    renderConProveedores(<PanelView />);
    await screen.findByText('PAC-022');
    const resumen = llamadas.find((l) => l.url.includes('/panel/resumen'))!;
    expect(resumen.url).toContain('desde=2026-12-16');
    expect(resumen.url).toContain('hasta=2026-12-18');
    expect((resumen.init?.headers as Record<string, string>)['x-usuario-id']).toBe('USR-03');
  });

  it('un período invertido se explica y no consulta nada', async () => {
    renderConProveedores(<PanelView />);
    await screen.findByText('PAC-022');
    llamadas.length = 0;
    fireEvent.change(screen.getByLabelText('Desde'), { target: { value: '2026-12-20' } });
    expect(await screen.findByRole('alert')).toHaveTextContent('no puede ser posterior');
    expect(llamadas).toHaveLength(0);
  });

  it('una secretaria ve una explicación y no se consulta el panel', async () => {
    sesion.rol = 'secretaria';
    renderConProveedores(<PanelView />);
    expect(await screen.findByText('Este panel es para la jefa del centro')).toBeInTheDocument();
    expect(llamadas).toHaveLength(0);
  });

  it('si no hay ofertas en el período lo dice', async () => {
    simularBff({ '/panel/resumen': () => ({ body: RESUMEN }), '/panel/ofertas': () => ({ body: { items: [], total: 0, page: 1, pageSize: 15 } }) });
    renderConProveedores(<PanelView />);
    expect(await screen.findByText('Sin ofertas en este período')).toBeInTheDocument();
  });

  it('si el resumen falla permite reintentar', async () => {
    simularBff({ '/panel/resumen': () => ({ status: 503, body: { message: 'x' } }), '/panel/ofertas': () => ({ body: { items: [], total: 0, page: 1, pageSize: 15 } }) });
    renderConProveedores(<PanelView />);
    const error = await screen.findByText('No pudimos cargar el resumen del período.');
    expect(error).toBeInTheDocument();
    simularBff({ '/panel/resumen': () => ({ body: RESUMEN }), '/panel/ofertas': () => ({ body: { items: [], total: 0, page: 1, pageSize: 15 } }) });
    await userEvent.click(screen.getAllByRole('button', { name: 'Reintentar' })[0]);
    await waitFor(() => expect(screen.getByRole('region', { name: 'Resumen del período' })).toBeInTheDocument());
  });
});
