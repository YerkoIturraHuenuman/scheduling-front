import { http } from '@/services/http-client';

export interface ResumenPanel {
  centroId: string;
  periodo: { desde: string; hasta: string };
  cupos: {
    /** Horas que quedaron libres por una cancelación con 60 minutos o más de aviso. */
    liberados: number;
    recuperados: number;
    /** Aún se están ofreciendo. */
    enGestion: number;
    /** La hora ya pasó sin que nadie la tomara. */
    perdidos: number;
    perdidosSinOfertas: number;
    tasaRecuperacion: number | null;
  };
  ofertas: {
    total: number;
    aceptadas: number;
    rechazadas: number;
    noContestadas: number;
    pendientes: number;
    tasaAceptacion: number | null;
  };
  horas: {
    agendadas: number;
    perdidas: number;
    recuperadas: number;
    perdidasNetas: number;
    porcentajePerdidas: number | null;
    porcentajePerdidasNetas: number | null;
  };
  perdidasPorMotivo: Array<{ motivo: string; etiqueta: string; citas: number; horas: number }>;
}

export interface OfertaHistorial {
  id: number;
  cupoId: number;
  orden: number;
  pacienteId: string;
  respuesta: 'pendiente' | 'acepta' | 'rechaza' | 'no_contesta';
  motivo: string;
  ofrecidaEn: string;
  ofrecidaPor: { id: string; nombre: string };
  respondidaEn: string | null;
  respondidaPor: { id: string; nombre: string } | null;
  cupo: { inicio: string; box: string; profesional: string; especialidad: string };
}

export interface PaginaOfertas {
  items: OfertaHistorial[];
  total: number;
  page: number;
  pageSize: number;
}

export interface Periodo {
  centroId: string;
  desde: string;
  hasta: string;
}

export const obtenerResumen = (p: Periodo, usuarioId: string, signal?: AbortSignal) =>
  http<ResumenPanel>('/panel/resumen', { query: { ...p }, usuarioId, signal });

export const listarOfertasDelPeriodo = (p: Periodo & { respuesta?: string; page: number; pageSize: number }, usuarioId: string, signal?: AbortSignal) =>
  http<PaginaOfertas>('/panel/ofertas', { query: { ...p }, usuarioId, signal });
