import type { EstadoCita } from '@/utils/estados';

/**
 * R1, solo como ayuda de pantalla: muestra únicamente las acciones que tienen sentido desde cada estado.
 * La regla vive en el servidor, que rechaza cualquier otro cambio; si esta tabla se desactualizara,
 * el servidor sigue protegiendo los datos.
 */
const SIGUIENTES: Record<EstadoCita, EstadoCita[]> = {
  agendada: ['confirmada', 'cancelada', 'no_asistio'],
  confirmada: ['llego', 'cancelada', 'no_asistio'],
  llego: ['atendida'],
  atendida: [],
  cancelada: [],
  no_asistio: [],
};

export interface AccionCita {
  estado: EstadoCita;
  etiqueta: string;
  /** No se puede deshacer: pide confirmación antes de enviar. */
  irreversible: boolean;
  peligro: boolean;
}

const ACCIONES: Record<EstadoCita, Omit<AccionCita, 'estado'>> = {
  agendada: { etiqueta: 'Volver a agendada', irreversible: false, peligro: false },
  confirmada: { etiqueta: 'Marcar como confirmada', irreversible: false, peligro: false },
  llego: { etiqueta: 'Registrar llegada', irreversible: false, peligro: false },
  atendida: { etiqueta: 'Marcar como atendida', irreversible: false, peligro: false },
  no_asistio: { etiqueta: 'Registrar que no asistió', irreversible: true, peligro: true },
  cancelada: { etiqueta: 'Cancelar la cita', irreversible: true, peligro: true },
};

export const accionesPara = (estado: EstadoCita): AccionCita[] => SIGUIENTES[estado].map((e) => ({ estado: e, ...ACCIONES[e] }));
