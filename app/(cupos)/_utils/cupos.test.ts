import { describe, expect, it } from 'vitest';
import type { Cupo } from '../_services/cupos.service';
import { ordenarCupos, situacionDe, textoOfertas } from './cupos';

const cupo = (id: number, inicio: string, estado: Cupo['estado'] = 'abierto', vigente = true): Cupo => ({
  id, citaId: `C${id}`, centroId: 'CEN-01', profesional: { id: 'P', nombre: 'Dra. P' }, box: 'B1',
  especialidad: { codigo: 3, nombre: 'Cardiología' }, inicio, fin: inicio, estado, vigente, liberadoEn: inicio, ofertas: { total: 0, pendiente: null },
});

describe('cupos', () => {
  it('distingue disponible, recuperado y vencido', () => {
    expect(situacionDe(cupo(1, '2026-12-17T09:00:00'))).toBe('ofertable');
    expect(situacionDe(cupo(2, '2026-12-17T09:00:00', 'recuperado', false))).toBe('recuperado');
    expect(situacionDe(cupo(3, '2026-12-16T09:00:00', 'abierto', false))).toBe('vencido');
  });
  it('ordena primero lo ofertable por hora y deja al final lo vencido y lo recuperado', () => {
    const orden = ordenarCupos([cupo(1, '2026-12-16T08:00:00', 'abierto', false), cupo(2, '2026-12-17T11:00:00'), cupo(3, '2026-12-17T09:00:00'), cupo(4, '2026-12-17T08:00:00', 'recuperado', false)]);
    expect(orden.map((c) => c.id)).toEqual([3, 2, 1, 4]);
  });
  it('redacta la cantidad de ofertas', () => {
    expect([0, 1, 3].map(textoOfertas)).toEqual(['Sin ofertas aún', '1 oferta', '3 ofertas']);
  });
});
