import type { Rol } from './navegacion';

/** "Camila Rojas (secretaria, ficticia)" → "Camila Rojas" */
export const nombreCorto = (nombre: string): string => nombre.replace(/\s*\(.*\)\s*$/, '').trim();

export const iniciales = (nombre: string): string =>
  nombreCorto(nombre)
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');

export const etiquetaRol = (rol: Rol): string => (rol === 'jefa' ? 'Jefa del centro' : 'Secretaría');
