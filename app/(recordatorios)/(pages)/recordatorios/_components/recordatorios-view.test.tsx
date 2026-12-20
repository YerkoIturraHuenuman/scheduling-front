import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { toast } from 'sonner';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { renderConProveedores, simularBff } from '@/test/render';
import { RecordatoriosView } from './recordatorios-view';

vi.mock('@/hooks/use-contexto', () => ({ useContexto: () => ({ centroId: 'CEN-01', hoy: '2026-12-16', usuario: { id: 'USR-01' } }) }));
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

const rec = (id: number, posicion: number, pacienteId: string, inasistencias: number, over: object = {}) => ({
  id, posicion, citaId: `CIT-${id}`, pacienteId, inicioCita: '2026-12-17T09:00:00', profesional: 'Dr. X', especialidad: 'Traumatología', box: 'B3',
  inasistencias90d: inasistencias, riesgoInasistencia: inasistencias >= 2,
  motivo: inasistencias ? `${inasistencias} inasistencias en los últimos 90 días.` : 'Sin inasistencias recientes.',
  estado: 'pendiente', canal: null, enviadoEn: null, enviadoPor: null, ...over,
});
const PAGINA = { items: [rec(7, 1, 'PAC-209', 2), rec(15, 2, 'PAC-203', 1), rec(3, 3, 'PAC-100', 0)], total: 3, page: 1, pageSize: 25 };

describe('Recordatorios priorizados por riesgo', () => {
  beforeEach(() => {
    vi.mocked(toast.success).mockClear();
    vi.mocked(toast.error).mockClear();
  });

  it('muestra la cola en el orden que entrega el servicio, con el motivo y la marca de riesgo', async () => {
    simularBff({ '/recordatorios?': () => ({ body: PAGINA }) });
    renderConProveedores(<RecordatoriosView />);
    const lista = await screen.findByRole('list');
    const filas = within(lista).getAllByRole('listitem');
    expect(filas.map((f) => within(f).getByText(/^PAC-/).textContent)).toEqual(['PAC-209', 'PAC-203', 'PAC-100']);
    expect(within(filas[0]).getByText('Riesgo de inasistencia')).toBeInTheDocument();
    expect(within(filas[2]).queryByText('Riesgo de inasistencia')).not.toBeInTheDocument();
    expect(within(filas[0]).getByText('2 inasistencias en los últimos 90 días.')).toBeInTheDocument();
  });

  it('por defecto pide las citas de mañana, solo las por enviar', async () => {
    const llamadas = simularBff({ '/recordatorios?': () => ({ body: PAGINA }) });
    renderConProveedores(<RecordatoriosView />);
    await screen.findByRole('list');
    expect(llamadas[0].url).toContain('fecha=2026-12-17');
    expect(llamadas[0].url).toContain('estado=pendiente');
  });

  it('enviar registra quién lo envía y avisa', async () => {
    const llamadas = simularBff({
      '/recordatorios?': () => ({ body: PAGINA }),
      '/recordatorios/7/enviar': () => ({ body: rec(7, 1, 'PAC-209', 2, { estado: 'enviado' }) }),
    });
    renderConProveedores(<RecordatoriosView />);
    await userEvent.click(await screen.findByRole('button', { name: 'Enviar recordatorio a PAC-209' }));
    await waitFor(() => expect(toast.success).toHaveBeenCalledWith('Recordatorio enviado a PAC-209.'));
    const envio = llamadas.find((l) => l.url.includes('/7/enviar'))!;
    expect(JSON.parse(String(envio.init?.body))).toEqual({ usuarioId: 'USR-01' });
  });

  it('un recordatorio ya enviado no vuelve a ofrecer el botón', async () => {
    simularBff({ '/recordatorios?': () => ({ body: { ...PAGINA, items: [rec(7, 1, 'PAC-209', 2, { estado: 'enviado', enviadoEn: '2026-12-16T12:10:00' })] } }) });
    renderConProveedores(<RecordatoriosView />);
    expect(await screen.findByText('Enviado')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Enviar recordatorio/ })).not.toBeInTheDocument();
  });

  it('si el servidor dice que ya se envió, muestra su mensaje', async () => {
    simularBff({
      '/recordatorios?': () => ({ body: PAGINA }),
      '/recordatorios/7/enviar': () => ({ status: 409, body: { code: 'RECORDATORIO_YA_ENVIADO', message: 'Este recordatorio ya se envió.' } }),
    });
    renderConProveedores(<RecordatoriosView />);
    await userEvent.click(await screen.findByRole('button', { name: 'Enviar recordatorio a PAC-209' }));
    await waitFor(() => expect(toast.error).toHaveBeenCalledWith('Este recordatorio ya se envió.'));
  });

  it('sin cola ofrece armarla y explica el resultado', async () => {
    const llamadas = simularBff({
      '/recordatorios/generar': () => ({ body: { centroId: 'CEN-01', fecha: '2026-12-17', candidatas: 19, creados: 19, actualizados: 0, omitidosPorEnviados: 0 } }),
      '/recordatorios?': () => ({ body: { items: [], total: 0, page: 1, pageSize: 25 } }),
    });
    renderConProveedores(<RecordatoriosView />);
    expect(await screen.findByText('No hay recordatorios por enviar')).toBeInTheDocument();
    await userEvent.click(screen.getAllByRole('button', { name: 'Armar cola' })[0]);
    await waitFor(() => expect(toast.success).toHaveBeenCalledWith('Cola lista: 19 citas por confirmar.', { description: '19 nuevas' }));
    const generar = llamadas.find((l) => l.url.endsWith('/recordatorios/generar'))!;
    expect(JSON.parse(String(generar.init?.body))).toEqual({ centroId: 'CEN-01', fecha: '2026-12-17' });
  });
});
