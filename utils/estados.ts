export type EstadoCita = 'agendada' | 'confirmada' | 'llego' | 'atendida' | 'cancelada' | 'no_asistio';

export const ETIQUETA_ESTADO: Record<EstadoCita, string> = {
  agendada: 'Agendada',
  confirmada: 'Confirmada',
  llego: 'Llegó',
  atendida: 'Atendida',
  cancelada: 'Cancelada',
  no_asistio: 'No asistió',
};

/** Tono visual de cada estado; el significado está también en el texto, nunca solo en el color. */
export type Tono = 'neutro' | 'brand' | 'info' | 'ok' | 'warn' | 'bad';

export const TONO_ESTADO: Record<EstadoCita, Tono> = {
  agendada: 'neutro',
  confirmada: 'info',
  llego: 'brand',
  atendida: 'ok',
  cancelada: 'bad',
  no_asistio: 'warn',
};
