import { describe, expect, it } from 'vitest';
import { capitalize, shortDate, dayMonthYear, dateTime, longDate, time, hours, percentage, shiftDays } from './dates';

describe('dates', () => {
  it('reads the wall-clock time as it comes, without shifting zones', () => {
    expect(time('2026-12-16T09:00:00')).toBe('09:00');
    expect(time('2026-12-16T23:30:00')).toBe('23:30');
  });

  it('gives formats in Spanish', () => {
    expect(capitalize(longDate('2026-12-16'))).toBe('Miércoles 16 de diciembre');
    expect(shortDate('2026-12-16')).toBe('16 dic');
    expect(dateTime('2026-12-16T09:00:00')).toBe('16 dic, 09:00');
    expect(dayMonthYear('2026-10-11')).toBe('11-10-2026');
  });

  it('adds days crossing month and year end', () => {
    expect(shiftDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(shiftDays('2026-12-16', -16)).toBe('2026-11-30');
  });

  it('formats percentages and hours', () => {
    expect(percentage(0.254)).toBe('25 %');
    expect(percentage(null)).toBe('—');
    expect(hours(7.5)).toBe('7,5 h');
  });
});
