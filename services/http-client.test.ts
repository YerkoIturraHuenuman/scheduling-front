import { afterEach, describe, expect, it, vi } from 'vitest';
import { ApiError, http } from './http-client';

const responder = (status: number, cuerpo: unknown) =>
  vi.stubGlobal('fetch', vi.fn(async () => new Response(cuerpo === null ? null : JSON.stringify(cuerpo), { status })));

afterEach(() => vi.unstubAllGlobals());

describe('http', () => {
  it('arma la URL con parámetros, omite los vacíos y manda el usuario', async () => {
    responder(200, { ok: true });
    await http('/agenda', { query: { fecha: '2026-12-16', profesionalId: undefined, x: '' }, usuarioId: 'USR-03' });
    const [url, init] = (fetch as ReturnType<typeof vi.fn>).mock.calls[0];
    expect(String(url)).toMatch(/\/agenda\?fecha=2026-12-16$/);
    expect((init as RequestInit).headers).toMatchObject({ 'x-usuario-id': 'USR-03' });
  });

  it('manda el cuerpo como JSON', async () => {
    responder(200, {});
    await http('/citas/CIT-1/estado', { method: 'PATCH', body: { estado: 'cancelada' } });
    const init = (fetch as ReturnType<typeof vi.fn>).mock.calls[0][1] as RequestInit;
    expect(init.method).toBe('PATCH');
    expect(init.body).toBe('{"estado":"cancelada"}');
  });

  it('un error de negocio llega con su código y mensaje', async () => {
    responder(422, { statusCode: 422, code: 'TRANSICION_INVALIDA', message: 'No se puede pasar de atendida a no asistió.' });
    await expect(http('/x')).rejects.toMatchObject({ status: 422, code: 'TRANSICION_INVALIDA', message: 'No se puede pasar de atendida a no asistió.' });
  });

  it('une los mensajes de validación en una sola frase', async () => {
    responder(400, { code: 'SOLICITUD_INVALIDA', message: ['fecha inválida', 'centroId requerido'] });
    await expect(http('/x')).rejects.toThrow('fecha inválida. centroId requerido');
  });

  it('un 5xx no filtra detalles y un corte de red se explica', async () => {
    responder(502, { code: 'SERVICIO_CON_ERROR', message: '' });
    await expect(http('/x')).rejects.toThrow(/servidor tuvo un problema/);
    vi.stubGlobal('fetch', vi.fn(async () => Promise.reject(new TypeError('fail'))));
    const error = (await http('/x').catch((e: unknown) => e)) as ApiError;
    expect(error).toBeInstanceOf(ApiError);
    expect(error.code).toBe('SIN_CONEXION');
  });
});
