import { describe, expect, it } from 'vitest';
import { actions } from './transitions';

describe('actions available by status (R1)', () => {
  it('scheduled: confirm, cancel or no-show', () => {
    expect(actions('scheduled').map((a) => a.status)).toEqual(['confirmed', 'cancelled', 'no_show']);
  });
  it('confirmed: arrived, cancel or no-show', () => {
    expect(actions('confirmed').map((a) => a.status)).toEqual(['arrived', 'cancelled', 'no_show']);
  });
  it('arrived can only change to attended', () => {
    expect(actions('arrived').map((a) => a.status)).toEqual(['attended']);
  });
  it('final statuses offer no actions (CA4)', () => {
    for (const e of ['attended', 'cancelled', 'no_show'] as const) expect(actions(e)).toEqual([]);
  });
  it('cancel and no-show ask for confirmation; the others do not', () => {
    const all = [...actions('scheduled'), ...actions('confirmed'), ...actions('arrived')];
    expect(all.filter((a) => a.irreversible).map((a) => a.status).sort()).toEqual(['cancelled', 'cancelled', 'no_show', 'no_show']);
  });
});
