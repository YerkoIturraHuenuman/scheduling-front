import { describe, expect, it } from 'vitest';
import type { DashboardSummary } from '../_services/dashboard.service';
import { offersData, getPeriodError, defaultPeriod, totalPages } from './dashboard';

describe('dashboard', () => {
  it('by default looks at today and the next two days', () => {
    expect(defaultPeriod('2026-12-16')).toEqual({ from: '2026-12-16', to: '2026-12-18' });
    expect(defaultPeriod('2026-12-30')).toEqual({ from: '2026-12-30', to: '2027-01-01' });
  });

  it('validates the period', () => {
    expect(getPeriodError('2026-12-16', '2026-12-18')).toBeNull();
    expect(getPeriodError('2026-12-16', '2026-12-16')).toBeNull();
    expect(getPeriodError('2026-12-18', '2026-12-16')).toMatch(/no puede ser posterior/);
    expect(getPeriodError('', '2026-12-16')).toMatch(/las dos fechas/);
  });

  it('sorts the offer responses for the chart', () => {
    const o: DashboardSummary['offers'] = { total: 6, accepted: 1, rejected: 3, unanswered: 1, pending: 1, acceptanceRate: 0.17 };
    expect(offersData(o).map((d) => [d.label, d.value])).toEqual([['Aceptó', 1], ['Rechazó', 3], ['No contestaron', 1], ['Esperando respuesta', 1]]);
  });

  it('calculates the pages and never goes below one', () => {
    expect([0, 15, 16, 31].map(totalPages)).toEqual([1, 1, 2, 3]);
  });
});
