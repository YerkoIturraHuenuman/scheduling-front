import { http } from '@/services/http-client';

export interface Recordatorio {
  id: number;
  /** Lugar en la cola: 1 es a quien conviene recordar primero. */
  posicion: number;
  citaId: string;
  pacienteId: string;
  inicioCita: string;
  profesional: string;
  especialidad: string;
  box: string;
  inasistencias90d: number;
  riesgoInasistencia: boolean;
  /** Por qué va en ese lugar. */
  motivo: string;
  estado: 'pendiente' | 'enviado';
  canal: string | null;
  enviadoEn: string | null;
  enviadoPor: string | null;
}

export interface PaginaRecordatorios {
  items: Recordatorio[];
  total: number;
  page: number;
  pageSize: number;
}

export interface ResultadoGeneracion {
  centroId: string;
  fecha: string;
  /** Citas por confirmar que entregó la agenda. */
  candidatas: number;
  creados: number;
  actualizados: number;
  omitidosPorEnviados: number;
}

export type FiltroEnvio = 'pendiente' | 'enviado' | 'todos';

export const listarRecordatorios = (p: { centroId: string; fecha: string; estado: FiltroEnvio; page: number; pageSize: number }, signal?: AbortSignal) =>
  http<PaginaRecordatorios>('/recordatorios', { query: { ...p, estado: p.estado === 'todos' ? undefined : p.estado }, signal });

export const generarRecordatorios = (centroId: string, fecha: string) =>
  http<ResultadoGeneracion>('/recordatorios/generar', { method: 'POST', body: { centroId, fecha } });

export const enviarRecordatorio = (id: number, usuarioId: string) =>
  http<Recordatorio>(`/recordatorios/${id}/enviar`, { method: 'POST', body: { usuarioId } });
