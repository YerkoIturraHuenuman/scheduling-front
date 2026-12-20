import { describe, expect, it } from 'vitest';
import type { Oferta, RespuestaRegistrada } from '../_services/cupos.service';
import { mensajeDeRespuesta, ofertaPendiente } from './ofertas';

const oferta = (id: number, pacienteId: string, respuesta: Oferta['respuesta']): Oferta => ({
  id, cupoId: 1, orden: id, pacienteId, motivo: '', respuesta, ofrecidaEn: '', ofrecidaPor: 'USR-01', respondidaEn: null, respondidaPor: null,
});
const resultado = (o: Partial<RespuestaRegistrada>): RespuestaRegistrada =>
  ({ oferta: oferta(1, 'PAC-022', 'rechaza'), siguienteOferta: null, sinMasCandidatos: false, citaCreada: null, cupo: {} as never, ...o });

describe('ofertas', () => {
  it('encuentra la oferta que espera respuesta', () => {
    expect(ofertaPendiente([oferta(1, 'A', 'rechaza'), oferta(2, 'B', 'pendiente')])?.pacienteId).toBe('B');
    expect(ofertaPendiente([oferta(1, 'A', 'rechaza')])).toBeUndefined();
  });

  it('CA2: al rechazar dice que pasó a la siguiente persona', () => {
    const m = mensajeDeRespuesta(resultado({ siguienteOferta: oferta(2, 'PAC-014', 'pendiente') }));
    expect(m.titulo).toBe('PAC-022 rechazó.');
    expect(m.detalle).toContain('PAC-014');
  });

  it('al no contestar redacta distinto que al rechazar', () => {
    expect(mensajeDeRespuesta(resultado({ oferta: oferta(1, 'PAC-022', 'no_contesta') })).titulo).toBe('PAC-022 no contestó.');
  });

  it('avisa cuando no quedan más candidatos', () => {
    expect(mensajeDeRespuesta(resultado({ sinMasCandidatos: true })).detalle).toContain('No quedan más personas');
  });

  it('al aceptar informa la cita creada', () => {
    const m = mensajeDeRespuesta(resultado({ oferta: oferta(1, 'PAC-022', 'acepta'), citaCreada: { id: 'CIT-0200' } }));
    expect(m.titulo).toBe('PAC-022 aceptó el cupo.');
    expect(m.detalle).toContain('CIT-0200');
  });
});
