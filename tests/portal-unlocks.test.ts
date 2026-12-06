import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { emptyBlast, emptyMarathon, emptySuper10, emptySurvive } from '../src/game/career';
import type { DressingRecord } from '../src/game/dressing';

/**
 * The portal build's unlock ladder and its end card's Next unlock (Figma "For
 * game portals", v13 · Unlocks). The ladder is chosen when the module loads,
 * by `ON_PORTAL`, so each side is loaded fresh, the portal's with it set.
 */
const AFTER_DIWALI = Date.parse('2026-12-06T12:00:00+05:30');
type Dressing = typeof import('../src/game/dressing');
type Next = typeof import('../src/game/next-unlock');
let portal: Dressing, site: Dressing, next: Next;

beforeAll(async () => {
  vi.resetModules();
  site = await import('../src/game/dressing');
  vi.resetModules();
  vi.doMock('../src/game/portal', async original => ({ ...await original<typeof import('../src/game/portal')>(), PORTAL: 'poki', ON_PORTAL: true }));
  portal = await import('../src/game/dressing');
  next = await import('../src/game/next-unlock');
});
afterAll(() => { vi.doUnmock('../src/game/portal'); vi.resetModules(); });

const record = (classic: Partial<ReturnType<typeof emptyBlast>> = {}, survive: Partial<ReturnType<typeof emptySurvive>> = {}): DressingRecord => ({
  careers: { classic: { ...emptyBlast(), ...classic }, survive: { ...emptySurvive(), ...survive }, marathon: emptyMarathon(), super10: emptySuper10() },
  rivals: { won: 0, beaten: 0 }, launch: { classic: 0, survive: 0, marathon: 0, super10: 0 }, welcomed: false,
});
const WEARING = { outfit: 'home', bat: 'plain' };

describe('the portal ladder', () => {
  it('gives Boom for the first finished innings and Crimson for the second, and nothing before', () => {
    expect(portal.earned(record(), AFTER_DIWALI).bats).toEqual(['plain']);
    expect(portal.earned(record({ innings: 1, runs: 20 }), AFTER_DIWALI).bats).toContain('boom');
    expect(portal.earned(record({ innings: 1, runs: 20 }), AFTER_DIWALI).outfits).not.toContain('crimson');
    expect(portal.earned(record({ innings: 2, runs: 40 }), AFTER_DIWALI).outfits).toContain('crimson');
    expect(portal.ready('bat', 'boom', record())).toBe(false);
  });

  it('asks for what a portal can reach: no Rival Matches anywhere on it', () => {
    const r = record({ innings: 3, runs: 120, sixes: 4, highest: 55 });
    for (const o of portal.ALL_OUTFITS) for (const step of portal.outfitSteps(o.id, r) ?? []) expect(step.mode).not.toBe('rivals');
    for (const b of portal.ALL_BATS) for (const step of portal.batSteps(b.id, r) ?? []) expect(step.mode).not.toBe('rivals');
    expect(portal.earned(r, AFTER_DIWALI).outfits).toContain('gold');
    expect(portal.earned(r, AFTER_DIWALI).bats).toEqual(expect.arrayContaining(['boom', 'venom']));
  });

  it('says the portal targets in the words of the moment', () => {
    expect(portal.batOf('rage').line).toBe('10 career sixes. Head down, horns out.');
    expect(portal.outfitOf('crimson').short).toBe('2 innings');
  });

  it('leaves the site its own ladder', () => {
    expect(site.batSteps('rage', record())![0]).toMatchObject({ text: 'Hit 100 career sixes', of: 100 });
    expect(site.outfitSteps('crimson', record())![0]).toMatchObject({ text: 'Play 25 finished innings', of: 25 });
    expect(site.batOf('rage').line).toBe('100 career sixes. Head down, horns out.');
    expect(site.ready('bat', 'boom', record())).toBe(true);
  });
});

describe('the Next unlock card', () => {
  it('after the first innings with Boom put off, shows Boom ready to wear', () => {
    const u = next.nextUnlock(record(), record({ innings: 1, runs: 30 }), WEARING, AFTER_DIWALI)!;
    expect(u).toMatchObject({ id: 'boom', state: 'ready', toGo: 'Yours now', gain: 'Unlocked: tap to equip it' });
  });

  it('with Boom on, shows Crimson almost there: one more innings', () => {
    const u = next.nextUnlock(record(), record({ innings: 1, runs: 30 }), { outfit: 'home', bat: 'boom' }, AFTER_DIWALI)!;
    expect(u).toMatchObject({ id: 'crimson', shelf: 'kit', state: 'almost', toGo: '1 more innings!', count: '1 / 2' });
  });

  it('picks the one nearest done, and lights what this innings added', () => {
    const before = record({ innings: 3, runs: 140, sixes: 8, highest: 60 });
    const after = record({ innings: 4, runs: 180, sixes: 9, highest: 60 });
    const u = next.nextUnlock(before, after, { outfit: 'crimson', bat: 'venom' }, AFTER_DIWALI)!;
    // Rage is 9 of 10 sixes; Meg is 180 of 500 runs.
    expect(u).toMatchObject({ id: 'rage', state: 'almost', toGo: '1 more six!', gain: '+1 this innings', count: '9 / 10' });
    expect(u.from).toBeCloseTo(.8); expect(u.to).toBeCloseTo(.9);
  });

  it('says a best score short of the target in runs', () => {
    const before = record({ innings: 2, runs: 60, sixes: 12, highest: 30 });
    const after = record({ innings: 3, runs: 106, sixes: 12, highest: 46 });
    // Venom came with this innings and is on, so it is not the one shown as put off.
    const u = next.nextUnlock(before, after, { outfit: 'crimson', bat: 'venom' }, AFTER_DIWALI)!;
    expect(u).toMatchObject({ id: 'gold', toGo: '4 runs short!', gain: 'Best 46 · this innings' });
  });

  it('only ever offers the ladder: nothing free, nothing for a week, nothing from Super10', () => {
    const shown = new Set<string>();
    for (let innings = 0; innings <= 60; innings++) {
      const r = record({ innings, runs: innings * 45, sixes: innings * 2, highest: Math.min(160, innings * 9) });
      const u = next.nextUnlock(r, r, WEARING, AFTER_DIWALI);
      if (u) shown.add(`${u.shelf}:${u.id}`);
    }
    for (const key of shown) expect(next.LADDER).toContain(key);
  });

});
