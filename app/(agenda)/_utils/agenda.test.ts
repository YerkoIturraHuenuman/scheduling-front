import { describe, expect, it } from 'vitest';
import type { BoxAgenda, CitaAgenda } from '../_services/agenda.service';
import { contarPorEstado, filtrarPorEstado, filtrarPorProfesional, nombreProfesional, opcionesProfesional } from './agenda';

const cita = (id: string, estado: CitaAgenda['estado']): CitaAgenda => ({
  id, estado, inicio: '2026-12-16T09:00:00', fin: '2026-12-16T09:30:00', duracionMin: 30, origen: 'agenda',
  tipoConsulta: { codigo: 1, nombre: 'Primera consulta' },
  paciente: { id: 'PAC-1', tipoIdentificador: 7, riesgoInasistencia: false, inasistencias90d: 0 },
});
const box = (b: string, prof: string, citas: CitaAgenda[]): BoxAgenda => ({
  box: b, profesional: { id: prof, nombre: `Dra. ${prof} (ficticia)` }, especialidad: { codigo: 3, nombre: 'Cardiología' }, citas,
});
const boxes = [box('B1', 'P1', [cita('1', 'atendida'), cita('2', 'cancelada')]), box('B2', 'P2', [cita('3', 'atendida')])];

describe('utilidades de la agenda', () => {
  it('filtra por profesional', () => {
    expect(filtrarPorProfesional(boxes, 'todos')).toHaveLength(2);
    expect(filtrarPorProfesional(boxes, 'P2').map((b) => b.box)).toEqual(['B2']);
  });

  it('filtra por estado y omite los boxes que quedan vacíos', () => {
    expect(filtrarPorEstado(boxes, null)).toBe(boxes);
    const r = filtrarPorEstado(boxes, 'cancelada');
    expect(r.map((b) => b.box)).toEqual(['B1']);
    expect(r[0].citas.map((c) => c.id)).toEqual(['2']);
  });

  it('cuenta por estado incluyendo los que no tienen citas', () => {
    expect(contarPorEstado(boxes)).toMatchObject({ atendida: 2, cancelada: 1, agendada: 0, no_asistio: 0 });
  });

  it('arma las opciones de profesional sin repetir ni mostrar notas entre paréntesis', () => {
    const dup = [...boxes, box('B3', 'P1', [])];
    expect(opcionesProfesional(dup)).toEqual([
      { valor: 'todos', etiqueta: 'Todos los profesionales' },
      { valor: 'P1', etiqueta: 'Dra. P1' },
      { valor: 'P2', etiqueta: 'Dra. P2' },
    ]);
    expect(nombreProfesional('Dr. Tomás Bravo (ficticio)')).toBe('Dr. Tomás Bravo');
  });
});
