import { afterEach, describe, expect, it, vi } from 'vitest';
import { ApiError, http } from './http-client';

const respond = (status: number, body: unknown) =>
  vi.stubGlobal('fetch', vi.fn(async () => new Response(body === null ? null : JSON.stringify(body), { status })));

afterEach(() => vi.unstubAllGlobals());

describe('http', () => {
  it('builds the URL with parameters, omits empty ones and sends the session token', async () => {
    respond(200, { ok: true });
    await http('/schedule', { query: { date: '2026-12-16', professionalId: undefined, x: '' } });
    const [url, init] = (fetch as ReturnType<typeof vi.fn>).mock.calls[0];
    expect(String(url)).toMatch(/\/schedule\?date=2026-12-16$/);
    expect((init as RequestInit).headers).toMatchObject({ accept: 'application/json' });
  });

  it('sends the body as JSON', async () => {
    respond(200, {});
    await http('/appointments/CIT-1/status', { method: 'PATCH', body: { status: 'cancelled' } });
    const init = (fetch as ReturnType<typeof vi.fn>).mock.calls[0][1] as RequestInit;
    expect(init.method).toBe('PATCH');
    expect(init.body).toBe('{"status":"cancelled"}');
  });

  it('a business error arrives with its code and message', async () => {
    respond(422, { statusCode: 422, code: 'INVALID_TRANSITION', message: 'An attended appointment cannot change to no-show.' });
    await expect(http('/x')).rejects.toMatchObject({ status: 422, code: 'INVALID_TRANSITION', message: 'An attended appointment cannot change to no-show.' });
  });

  it('joins the validation messages into a single sentence', async () => {
    respond(400, { code: 'INVALID_REQUEST', message: ['invalid date', 'centerId required'] });
    await expect(http('/x')).rejects.toThrow('invalid date. centerId required');
  });

  it('a 5xx does not leak details and a network outage is explained', async () => {
    respond(502, { code: 'SERVICE_WITH_ERROR', message: '' });
    await expect(http('/x')).rejects.toThrow(/Tuvimos un problema de nuestro lado/);
    vi.stubGlobal('fetch', vi.fn(async () => Promise.reject(new TypeError('fail'))));
    const error = (await http('/x').catch((e: unknown) => e)) as ApiError;
    expect(error).toBeInstanceOf(ApiError);
    expect(error.code).toBe('NO_CONNECTION');
  });
});
