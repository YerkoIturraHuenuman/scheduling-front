import { describe, expect, it } from 'vitest';
import { accionesPara } from './transiciones';

describe('acciones disponibles por estado (R1)', () => {
  it('agendada: confirmar, cancelar o no asistió', () => {
    expect(accionesPara('agendada').map((a) => a.estado)).toEqual(['confirmada', 'cancelada', 'no_asistio']);
  });
  it('confirmada: llegó, cancelar o no asistió', () => {
    expect(accionesPara('confirmada').map((a) => a.estado)).toEqual(['llego', 'cancelada', 'no_asistio']);
  });
  it('llegó solo puede pasar a atendida', () => {
    expect(accionesPara('llego').map((a) => a.estado)).toEqual(['atendida']);
  });
  it('los estados finales no ofrecen acciones (CA4)', () => {
    for (const e of ['atendida', 'cancelada', 'no_asistio'] as const) expect(accionesPara(e)).toEqual([]);
  });
  it('cancelar y no asistió piden confirmación; las demás no', () => {
    const todas = [...accionesPara('agendada'), ...accionesPara('confirmada'), ...accionesPara('llego')];
    expect(todas.filter((a) => a.irreversible).map((a) => a.estado).sort()).toEqual(['cancelada', 'cancelada', 'no_asistio', 'no_asistio']);
  });
});
