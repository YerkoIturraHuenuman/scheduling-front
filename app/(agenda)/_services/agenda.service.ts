import { http } from '@/services/http-client';
import type { EstadoCita } from '@/utils/estados';

export interface PacienteAgenda {
  id: string;
  tipoIdentificador: number;
  riesgoInasistencia: boolean;
  inasistencias90d: number;
}

export interface CitaAgenda {
  id: string;
  inicio: string;
  fin: string;
  duracionMin: number;
  estado: EstadoCita;
  origen: string;
  tipoConsulta: { codigo: number; nombre: string };
  paciente: PacienteAgenda;
}

export interface BoxAgenda {
  box: string;
  profesional: { id: string; nombre: string };
  especialidad: { codigo: number; nombre: string };
  citas: CitaAgenda[];
}

export interface CupoAbierto {
  id: number;
  citaId: string;
  inicio: string;
  fin: string;
  box: string;
  profesional: { id: string; nombre: string };
  especialidad: { codigo: number; nombre: string };
}

export interface AgendaDelDia {
  fecha: string;
  centroId: string;
  resumen: { total: number; porEstado: Partial<Record<EstadoCita, number>> };
  boxes: BoxAgenda[];
  /** null si no se pudieron cargar; en ese caso `advertencias` lo explica. */
  cuposAbiertos: CupoAbierto[] | null;
  advertencias: string[];
}

export const obtenerAgenda = (params: { fecha: string; centroId: string }, signal?: AbortSignal) =>
  http<AgendaDelDia>('/agenda', { query: params, signal });

export interface CambioDeEstado {
  cita: { id: string; estadoAnterior: EstadoCita; estado: EstadoCita; inicio: string };
  /** Presente solo si la cancelación liberó un cupo (R2). */
  cupoLiberado: { id: number; citaId: string; centroId: string; especialidadCodigo: number; inicio: string; fin: string; estado: string } | null;
}

export const cambiarEstadoCita = (citaId: string, estado: EstadoCita, usuarioId: string) =>
  http<CambioDeEstado>(`/citas/${encodeURIComponent(citaId)}/estado`, { method: 'PATCH', body: { estado, usuarioId } });
