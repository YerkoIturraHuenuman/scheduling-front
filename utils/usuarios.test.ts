import { describe, expect, it } from 'vitest';
import { navegacionPara } from './navegacion';
import { etiquetaRol, iniciales, nombreCorto } from './usuarios';

describe('usuarios', () => {
  it('quita la nota entre paréntesis del nombre', () => {
    expect(nombreCorto('Camila Rojas (secretaria, ficticia)')).toBe('Camila Rojas');
    expect(iniciales('Patricia Vidal (jefa del centro, ficticia)')).toBe('PV');
  });
  it('etiqueta los roles', () => {
    expect(etiquetaRol('jefa')).toBe('Jefa del centro');
    expect(etiquetaRol('secretaria')).toBe('Secretaría');
  });
  it('el panel solo aparece en el menú de la jefa', () => {
    expect(navegacionPara('secretaria').map((i) => i.href)).not.toContain('/panel');
    expect(navegacionPara('jefa').map((i) => i.href)).toContain('/panel');
    expect(navegacionPara(undefined)).toEqual([]);
  });
});
