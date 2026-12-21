import { describe, expect, it } from 'vitest';
import { navigation } from './navigation';
import { roleLabel, initials, shortName } from './users';

describe('users', () => {
  it('removes the parenthetical note from the name', () => {
    expect(shortName('Camila Rojas (secretaria, ficticia)')).toBe('Camila Rojas');
    expect(initials('Patricia Vidal (jefa del centro, ficticia)')).toBe('PV');
  });
  it('labels the roles', () => {
    expect(roleLabel('manager')).toBe('Jefatura del centro');
    expect(roleLabel('secretary')).toBe('Secretaría');
  });
  it('the dashboard only appears in the manager\'s menu', () => {
    expect(navigation('secretary').map((i) => i.href)).not.toContain('/dashboard');
    expect(navigation('manager').map((i) => i.href)).toContain('/dashboard');
    expect(navigation(undefined)).toEqual([]);
  });
});
