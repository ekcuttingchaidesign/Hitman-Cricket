import { describe, expect, it } from 'vitest';
import { shownName, obscene } from '../src/game/clean-name';

describe('names shown on the portal board', () => {
  it('lets ordinary names through, trimmed', () => {
    for (const name of ['Riya', 'Kabir Singh', 'xX_Slogger_Xx', 'Analyst99', 'Cucumber', 'Dickens', 'Scunthorpe FC', 'Peacock', 'Hancock'])
      expect(obscene(name), name).toBe(false);
    expect(shownName('  Riya   Sharma ')).toBe('Riya Sharma');
    expect(shownName('a'.repeat(40))).toHaveLength(24);
  });

  it('shows Player in place of an obscene name, however it is dressed', () => {
    for (const name of ['fuck', 'FuCkBoy', 'f.u.c.k', 'fuuuuck', 'sh1t', '$hit happens', 'b!tch', 'big dick', 'c0ck', 'a55hole', 'pu55y', 'CUM', 'Fúck'])
      expect(shownName(name), name).toBe('Player');
  });

  it('shows Player for a name that is empty', () => {
    expect(shownName('')).toBe('Player');
    expect(shownName('   ')).toBe('Player');
  });
});
