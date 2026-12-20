import { describe, expect, it } from 'vitest';
import type { ResumenPanel } from '../_services/panel.service';
import { datosOfertas, errorDePeriodo, periodoPorDefecto, totalPaginas } from './panel';

describe('panel', () => {
  it('por defecto mira hoy y los dos días siguientes', () => {
    expect(periodoPorDefecto('2026-12-16')).toEqual({ desde: '2026-12-16', hasta: '2026-12-18' });
    expect(periodoPorDefecto('2026-12-30')).toEqual({ desde: '2026-12-30', hasta: '2027-01-01' });
  });

  it('valida el período', () => {
    expect(errorDePeriodo('2026-12-16', '2026-12-18')).toBeNull();
    expect(errorDePeriodo('2026-12-16', '2026-12-16')).toBeNull();
    expect(errorDePeriodo('2026-12-18', '2026-12-16')).toMatch(/no puede ser posterior/);
    expect(errorDePeriodo('', '2026-12-16')).toMatch(/dos fechas/);
  });

  it('ordena las respuestas de las ofertas para el gráfico', () => {
    const o: ResumenPanel['ofertas'] = { total: 6, aceptadas: 1, rechazadas: 3, noContestadas: 1, pendientes: 1, tasaAceptacion: 0.17 };
    expect(datosOfertas(o).map((d) => [d.etiqueta, d.valor])).toEqual([['Aceptaron', 1], ['Rechazaron', 3], ['No contestaron', 1], ['Esperando', 1]]);
  });

  it('calcula las páginas y nunca baja de una', () => {
    expect([0, 15, 16, 31].map(totalPaginas)).toEqual([1, 1, 2, 3]);
  });
});
