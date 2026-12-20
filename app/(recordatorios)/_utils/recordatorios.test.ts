import { describe, expect, it } from 'vitest';
import { mensajeDeGeneracion, totalPaginas } from './recordatorios';

const r = (o: object) => ({ centroId: 'CEN-01', fecha: '2026-12-17', candidatas: 3, creados: 3, actualizados: 0, omitidosPorEnviados: 0, ...o });

describe('recordatorios', () => {
  it('explica qué pasó al armar la cola', () => {
    expect(mensajeDeGeneracion(r({}))).toEqual({ titulo: 'Cola lista: 3 citas por confirmar.', detalle: '3 nuevas' });
    expect(mensajeDeGeneracion(r({ creados: 0, actualizados: 2, omitidosPorEnviados: 1 })).detalle).toBe('2 actualizadas · 1 ya enviada (no se tocan)');
    expect(mensajeDeGeneracion(r({ candidatas: 1, creados: 1 })).titulo).toBe('Cola lista: 1 cita por confirmar.');
  });
  it('si no hay citas por confirmar lo dice', () => {
    expect(mensajeDeGeneracion(r({ candidatas: 0, creados: 0 })).titulo).toMatch(/No hay citas por confirmar/);
  });
  it('calcula páginas', () => {
    expect([0, 25, 26, 100].map(totalPaginas)).toEqual([1, 1, 2, 4]);
  });
});
