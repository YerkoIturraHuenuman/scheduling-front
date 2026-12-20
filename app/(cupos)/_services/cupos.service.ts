import { http } from '@/services/http-client';

export interface Cupo {
  id: number;
  citaId: string;
  centroId: string;
  profesional: { id: string; nombre: string };
  box: string;
  especialidad: { codigo: number; nombre: string };
  inicio: string;
  fin: string;
  estado: 'abierto' | 'recuperado';
  /** Abierto y con la hora de inicio todavía por delante. */
  vigente: boolean;
  liberadoEn: string;
  ofertas: { total: number; pendiente: { id: number; pacienteId: string } | null };
}

export interface Candidato {
  posicion: number;
  listaEsperaId: number;
  pacienteId: string;
  tipoIdentificador: number;
  prioridad: string;
  fechaIngreso: string;
  /** Por qué le toca en este lugar. */
  motivo: string;
}

export interface Omitido {
  pacienteId: string;
  prioridad: string;
  fechaIngreso: string;
  /** Por qué no se le ofrece este cupo (R4). */
  motivo: string;
}

export interface CandidatosDeCupo {
  cupo: Cupo;
  totalElegibles: number;
  candidatos: Candidato[];
  omitidos: Omitido[];
}

export type FiltroEstadoCupo = 'abierto' | 'recuperado' | 'todos';

export const listarCupos = (centroId: string, estado: FiltroEstadoCupo, signal?: AbortSignal) =>
  http<Cupo[]>('/cupos', { query: { centroId, estado: estado === 'todos' ? undefined : estado }, signal });

export const obtenerCandidatos = (cupoId: number, signal?: AbortSignal) =>
  http<CandidatosDeCupo>(`/cupos/${cupoId}/candidatos`, { query: { limite: 10 }, signal });
