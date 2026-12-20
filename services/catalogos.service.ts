import { http } from './http-client';
import type { Rol } from '@/utils/navegacion';

export interface Usuario {
  id: string;
  nombre: string;
  rol: Rol;
  centroId: string;
}
export interface Centro {
  id: string;
  nombre: string;
}
export interface Especialidad {
  codigo: number;
  nombre: string;
}
export interface Contexto {
  usuarios: Usuario[];
  centros: Centro[];
  especialidades: Especialidad[];
  /** Hora del centro según el servidor; con reloj simulado es la fecha de referencia. */
  ahora: { ahora: string; fecha: string };
}

export const obtenerContexto = (signal?: AbortSignal) => http<Contexto>('/catalogos/contexto', { signal });
