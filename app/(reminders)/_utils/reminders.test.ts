import { describe, expect, it } from 'vitest';
import { generationMessage, totalPages } from './reminders';

const r = (o: object) => ({ centerId: 'CEN-01', date: '2026-12-17', candidates: 3, created: 3, updated: 0, skippedBySent: 0, ...o });

describe('reminders', () => {
  it('explains what happened when building the queue', () => {
    expect(generationMessage(r({}))).toEqual({ title: 'Cola lista: 3 citas por confirmar.', detail: '3 nuevas' });
    expect(generationMessage(r({ created: 0, updated: 2, skippedBySent: 1 })).detail).toBe('2 actualizadas · 1 ya enviadas (sin cambios)');
    expect(generationMessage(r({ candidates: 1, created: 1 })).title).toBe('Cola lista: 1 cita por confirmar.');
  });
  it('if there are no appointments to confirm it says so', () => {
    expect(generationMessage(r({ candidates: 0, created: 0 })).title).toMatch(/No hay citas por confirmar/);
  });
  it('calculates pages', () => {
    expect([0, 25, 26, 100].map(totalPages)).toEqual([1, 1, 2, 4]);
  });
});
