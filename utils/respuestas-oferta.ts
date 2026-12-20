import type { Tono } from './estados';

export type RespuestaOferta = 'pendiente' | 'acepta' | 'rechaza' | 'no_contesta';

export const ETIQUETA_RESPUESTA: Record<RespuestaOferta, string> = {
  pendiente: 'Esperando respuesta',
  acepta: 'Aceptó',
  rechaza: 'Rechazó',
  no_contesta: 'No contestó',
};

export const TONO_RESPUESTA: Record<RespuestaOferta, Tono> = {
  pendiente: 'info',
  acepta: 'ok',
  rechaza: 'warn',
  no_contesta: 'neutro',
};
