import { describe, expect, it } from 'vitest';
import { capitalizar, fechaCorta, fechaDMA, fechaHora, fechaLarga, hora, horas, porcentaje, sumarDias } from './fechas';

describe('fechas', () => {
  it('lee la hora de pared tal como viene, sin mover de zona', () => {
    expect(hora('2026-12-16T09:00:00')).toBe('09:00');
    expect(hora('2026-12-16T23:30:00')).toBe('23:30');
  });

  it('da formatos en español', () => {
    expect(capitalizar(fechaLarga('2026-12-16'))).toBe('Miércoles 16 de diciembre');
    expect(fechaCorta('2026-12-16')).toBe('16 dic');
    expect(fechaHora('2026-12-16T09:00:00')).toBe('16 dic, 09:00');
    expect(fechaDMA('2026-10-11')).toBe('11-10-2026');
  });

  it('suma días cruzando fin de mes y de año', () => {
    expect(sumarDias('2026-12-31', 1)).toBe('2027-01-01');
    expect(sumarDias('2026-12-16', -16)).toBe('2026-11-30');
  });

  it('formatea porcentajes y horas', () => {
    expect(porcentaje(0.254)).toBe('25 %');
    expect(porcentaje(null)).toBe('—');
    expect(horas(7.5)).toBe('7,5 h');
  });
});
