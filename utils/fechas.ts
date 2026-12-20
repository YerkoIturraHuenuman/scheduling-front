import { addDays, format, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';

/**
 * El servidor entrega horas "de pared" del centro, sin zona (2026-12-16T09:00:00).
 * Se leen como vienen: nunca se convierten a la zona del navegador.
 */
const aFecha = (iso: string): Date => parseISO(iso);

/** 2026-12-16T09:00:00 → 09:00 */
export const hora = (iso: string): string => format(aFecha(iso), 'HH:mm');

/** 2026-12-16 → miércoles 16 de diciembre */
export const fechaLarga = (fecha: string): string => format(aFecha(fecha), "EEEE d 'de' MMMM", { locale: es });

/** 2026-12-16 → 16 dic */
export const fechaCorta = (fecha: string): string => format(aFecha(fecha), 'd MMM', { locale: es }).replace('.', '');

/** 2026-12-16T09:00:00 → 16 dic, 09:00 */
export const fechaHora = (iso: string): string => `${fechaCorta(iso)}, ${hora(iso)}`;

/** 2026-10-11 → 11-10-2026 (formato de los datos de origen) */
export const fechaDMA = (fecha: string): string => format(aFecha(fecha), 'dd-MM-yyyy');

export const sumarDias = (fecha: string, n: number): string => format(addDays(aFecha(fecha), n), 'yyyy-MM-dd');

export const capitalizar = (texto: string): string => (texto ? texto[0].toUpperCase() + texto.slice(1) : texto);

/** 0.2543 → 25 % ; null → — */
export const porcentaje = (valor: number | null | undefined): string =>
  valor === null || valor === undefined ? '—' : `${Math.round(valor * 100)} %`;

/** 7.5 → 7,5 h */
export const horas = (valor: number): string => `${valor.toLocaleString('es-CL', { maximumFractionDigits: 1 })} h`;
