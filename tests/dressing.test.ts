import { rewardOf } from '../src/game/week-rewards';
import { describe, expect, it } from 'vitest';
import { emptyBlast, emptyMarathon, emptySuper10, emptySurvive } from '../src/game/career';
import { ALL_BATS, ALL_OUTFITS, FREE_BATS, FREE_OUTFITS, batsAt, batOf, OUTFITS, batOwned, batSteps, done, earned, isSuper10Kit, kitSteps, nextUp, onShelf, outfitOf, outfitOwned, outfitSteps, outfitsAt, ready, shareOf, super10KitFor, super10Owned, super10Steps, type DressingRecord } from '../src/game/dressing';
import { lookOf } from '../src/game/dressing-ids';

/** A day in Diwali week, and the first moment after the Diwali kit comes off the shelf (midnight in India). */
const DIWALI_WEEK = Date.parse('2026-11-08T20:00:00+05:30'), AFTER_DIWALI = Date.parse('2026-11-12T00:00:00+05:30');

const record = (patch: {
  classic?: Partial<ReturnType<typeof emptyBlast>>; survive?: Partial<ReturnType<typeof emptySurvive>>; marathon?: Partial<ReturnType<typeof emptyMarathon>>;
  rivals?: { won: number; beaten: number }; launch?: Partial<DressingRecord['launch']>; welcomed?: boolean;
} = {}): DressingRecord => ({
  careers: { classic: { ...emptyBlast(), ...patch.classic }, survive: { ...emptySurvive(), ...patch.survive }, marathon: { ...emptyMarathon(), ...patch.marathon }, super10: emptySuper10() },
  rivals: patch.rivals ?? { won: 0, beaten: 0 },
  launch: { classic: 0, survive: 0, marathon: 0, super10: 0, ...patch.launch },
  welcomed: patch.welcomed ?? false,
});

describe('a look as it travels', () => {
  it('wears the free guard when none is named, and refuses one that is not on the shelf', () => {
    expect(lookOf({ kit: 'home', bat: 'plain' })).toEqual({ kit: 'home', bat: 'plain', guard: 'sterling' });
    expect(lookOf({ kit: 'home', bat: 'plain', guard: 'blaze' })).toEqual({ kit: 'home', bat: 'plain', guard: 'blaze' });
    expect(lookOf({ kit: 'home', bat: 'plain', guard: 'gauntlets' })).toBeNull();
    expect(lookOf({ kit: 'tartan', bat: 'plain' })).toBeNull();
  });
});

describe('the Dressing Room shelves', () => {
  it('has thirteen kits and twelve bats, each named once, the bats from the easiest to Hitman', () => {
    const own = <T extends { id: string }>(list: readonly T[]) => list.filter(one => !rewardOf(one.id));
    expect(own(ALL_OUTFITS).map(o => o.id)).toEqual(['home', 'papaya', 'diwali', 'diwali-blue', 'diwali-ivory', 'diwali-green', 'diwali-yellow', 'crimson', 'forest', 'gold', 'violet', 'electric', 'lagoon']);
    expect(own(ALL_BATS).map(b => b.id)).toEqual(['plain', 'boom', 'goldenarrow', 'dhoom', 'chainreaction', 'angaar', 'chakri', 'rage', 'venom', 'lonewolf', 'meg', 'icecold', 'roar', 'savage', 'reign', 'inferno', 'hitman']);
    // And the Weekly Slogger's twenty-one bats and twenty kits, no name used twice.
    expect(new Set(ALL_BATS.map(b => b.name)).size).toBe(17 + 21);
    expect(new Set(ALL_OUTFITS.map(o => o.name)).size).toBe(13 + 20);
  });

  it('gives a new player OG Navy, Papaya, Plain and the Midnight Panthers, and nothing else', () => {
    expect(earned(record(), AFTER_DIWALI)).toEqual({ outfits: ['home', 'papaya'], bats: ['plain'], super10: ['s10-purple'] });
  });

  it('gives every player the five Diwali bats until 12:30 on 11 November in India, and never after', () => {
    const diwali = ['goldenarrow', 'dhoom', 'chainreaction', 'angaar', 'chakri'] as const;
    expect(earned(record(), DIWALI_WEEK).bats).toEqual(['plain', ...diwali]);
    for (const id of diwali) {
      expect(FREE_BATS).toContain(id);
      expect(batSteps(id, record())).toBeNull();
      expect(batOwned(id, record(), Date.parse('2026-11-11T12:29:00+05:30'))).toBe(true);
      expect(batOwned(id, record(), AFTER_DIWALI)).toBe(false);
      expect(batsAt(DIWALI_WEEK).map(b => b.id)).toContain(id);
      expect(batsAt(AFTER_DIWALI).map(b => b.id)).not.toContain(id);
      expect(batOf(id).id).toBe(id);
      expect(batOf(id).limited?.tag).toBe('DIWALI');
    }
    expect(diwali.map(id => batOf(id).name)).toEqual(['Golden Arrow', 'Dhoom', 'Chain Reaction', 'Angaar', 'Chakri']);
    expect(lookOf({ kit: 'home', bat: 'chakri' })).toEqual({ kit: 'home', bat: 'chakri', guard: 'sterling' });
  });

  describe('the Diwali kits', () => {
    it('is free to everybody until 12:30 on 11 November in India, and off the shelf after', () => {
      const r = record();
      expect(outfitSteps('diwali', r)).toBeNull();
      expect(earned(r, DIWALI_WEEK).outfits).toEqual(['home', 'papaya', 'diwali', 'diwali-blue', 'diwali-ivory', 'diwali-green', 'diwali-yellow']);
      for (const id of ['diwali', 'diwali-blue', 'diwali-ivory', 'diwali-green', 'diwali-yellow'] as const) {
        expect(outfitSteps(id, r)).toBeNull();
        expect(outfitOwned(id, r, Date.parse('2026-11-11T12:29:00+05:30'))).toBe(true);
        expect(outfitOwned(id, r, Date.parse('2026-11-11T12:30:00+05:30'))).toBe(false);
        expect(outfitsAt(DIWALI_WEEK).map(o => o.id)).toContain(id);
        expect(outfitsAt(AFTER_DIWALI).map(o => o.id)).not.toContain(id);
      }
      expect(onShelf('home', AFTER_DIWALI)).toBe(true);
    });

    it('is never won or celebrated, and stays readable once it is gone', () => {
      expect(FREE_OUTFITS).toContain('diwali');
      expect(FREE_OUTFITS).toContain('diwali-blue');
      expect(FREE_OUTFITS).toContain('diwali-ivory');
      expect(FREE_OUTFITS).toContain('diwali-green');
      expect(FREE_OUTFITS).toContain('diwali-yellow');
      expect(outfitOf('diwali').id).toBe('diwali');
      expect(outfitOf('diwali-blue').id).toBe('diwali-blue');
      expect(lookOf({ kit: 'diwali', bat: 'plain' })).toEqual({ kit: 'diwali', bat: 'plain', guard: 'sterling' });
    });

    it('is a maroon kurta with gold butis, a gold placket and champagne trousers, and no number', () => {
      const kit = outfitOf('diwali');
      expect(kit.print?.butis).toBeTruthy();
      expect(kit.print?.number).toBeUndefined();
      expect(kit.print?.chest.map(m => m.shape)).toEqual(['bar']);
      expect(kit.limited?.tag).toBe('DIWALI');
    });

    it('has a blue one with a cream block print and the same gold trousers', () => {
      const blue = outfitOf('diwali-blue');
      expect(blue.print?.fronds).toBeTruthy();
      expect(blue.print?.number).toBeUndefined();
      expect(blue.trousers).toBe(outfitOf('diwali').trousers);
      expect(blue.limited?.tag).toBe('DIWALI');
    });

    it('names them after Diwali: Royal Anaar, Sky Shot, Kaju Katli, Sutli Bomb and Soan Papdi', () => {
      expect(['diwali', 'diwali-blue', 'diwali-ivory', 'diwali-green', 'diwali-yellow'].map(id => outfitOf(id).name))
        .toEqual(['Royal Anaar', 'Sky Shot', 'Kaju Katli', 'Sutli Bomb', 'Soan Papdi']);
    });

    it('gives Sutli Bomb its red fuse: the blooms, the placket line, the collar and the sleeve hems', () => {
      const green = outfitOf('diwali-green'), red = green.trim;
      expect(green.print?.sprigs?.bloom).toBe(red);
      expect(green.print?.hem?.colour).toBe(red);
      expect(green.print?.chest.some(m => m.colour === red)).toBe(true);
      expect(green.trousers).toBe('#711313');
    });

    it('gives Soan Papdi a patola ikat on mustard, with trousers in the shirt\'s mustard', () => {
      const yellow = outfitOf('diwali-yellow');
      expect(yellow.print?.patola).toBeTruthy();
      expect(yellow.print?.number).toBeUndefined();
      expect(yellow.trousers).toBe(yellow.shirt);
    });

    it('has an ivory one with pastel florals and the same gold trousers', () => {
      const ivory = outfitOf('diwali-ivory');
      expect(Object.keys(ivory.print?.florals ?? {})).toEqual(['pink', 'blue', 'yellow', 'green']);
      expect(ivory.print?.number).toBeUndefined();
      expect(ivory.trousers).toBe(outfitOf('diwali').trousers);
      expect(ivory.limited?.tag).toBe('DIWALI');
    });
  });

  it('keeps Boom waiting in the Dressing Room for its key, whatever has been played', () => {
    expect(batSteps('boom', record())).toEqual([{ text: 'Unlock it here, in the Dressing Room', now: 0, of: 1 }]);
    expect(batOwned('boom', record({ classic: { innings: 400, sixes: 900, highest: 160 } }))).toBe(false);
    expect(ready('bat', 'boom', record())).toBe(true);
    expect(ready('bat', 'icecold', record())).toBe(false);
    expect(earned(record({ welcomed: true }), AFTER_DIWALI).bats).toEqual(['plain', 'boom']);
    expect(ready('bat', 'boom', record({ welcomed: true }))).toBe(false);
  });
});

describe('what the second set of bats takes', () => {
  it('counts sixes and runs across every mode, Survival wins, Rival wins', () => {
    const r = record({ classic: { sixes: 60, runs: 700 }, survive: { sixes: 25, runs: 200, wins: 9 }, marathon: { sixes: 15, runs: 100 }, rivals: { won: 4, beaten: 2 } });
    expect(batOwned('rage', r)).toBe(true);
    expect(batOwned('venom', r)).toBe(true);
    expect(batSteps('lonewolf', r)![0]).toMatchObject({ now: 9, of: 10, mode: 'survival' });
    expect(batSteps('meg', r)![0]).toMatchObject({ now: 4, of: 5, mode: 'rivals' });
    expect(batSteps('reign', r)![0]).toMatchObject({ now: 1000, of: 10000 });
  });

  it('gives Roar for a Star in any one mode, shown in the mode nearest it', () => {
    expect(batSteps('roar', record({ survive: { balls: 600 } }))![0]).toMatchObject({ text: 'Reach Star in Test Survival', now: 600, of: 1000, mode: 'survival' });
    expect(batOwned('roar', record({ marathon: { runs: 7500 } }))).toBe(true);
  });
});

describe('what each kit takes', () => {
  it('counts finished innings across every mode for Crimson and Lagoon', () => {
    const r = record({ classic: { innings: 10 }, survive: { innings: 9 }, marathon: { innings: 6 } });
    expect(outfitOwned('crimson', r)).toBe(true);
    expect(outfitSteps('lagoon', r)![0]).toMatchObject({ now: 25, of: 500 });
  });

  it('wants Emerging in all three modes for British Racing Green, read off each mode’s own figure', () => {
    const almost = record({ classic: { runs: 350 }, survive: { balls: 100 }, marathon: { runs: 749 } });
    expect(outfitSteps('forest', almost)!.map(done)).toEqual([true, true, false]);
    expect(outfitOwned('forest', record({ classic: { runs: 350 }, survive: { balls: 100 }, marathon: { runs: 750 } }))).toBe(true);
  });

  it('wants ten Rival wins over five different players for Bumblebee', () => {
    expect(outfitOwned('gold', record({ rivals: { won: 12, beaten: 4 } }))).toBe(false);
    expect(outfitOwned('gold', record({ rivals: { won: 10, beaten: 5 } }))).toBe(true);
  });

  it('reads the Test Marathon double off the best score, which is shown as a best', () => {
    const steps = outfitSteps('violet', record({ marathon: { highest: 142 } }))!;
    expect(steps[0]).toMatchObject({ now: 142, of: 200, best: true });
    expect(outfitOwned('violet', record({ marathon: { highest: 200 } }))).toBe(true);
  });

  it('wants a Blast of 150 and 5,000 Blast runs for Electric, and nothing from the other modes', () => {
    const steps = outfitSteps('electric', record({ classic: { highest: 142, runs: 3200 } }))!;
    expect(steps).toMatchObject([{ now: 142, of: 150, best: true, mode: 'blast' }, { now: 3200, of: 5000, mode: 'blast' }]);
    expect(outfitOwned('electric', record({ classic: { highest: 150, runs: 4999 } }))).toBe(false);
    expect(outfitOwned('electric', record({ classic: { highest: 149, runs: 5000 } }))).toBe(false);
    expect(outfitOwned('electric', record({ classic: { highest: 120, runs: 4000 }, survive: { wins: 50, runs: 2000 }, marathon: { highest: 300 } }))).toBe(false);
    expect(outfitOwned('electric', record({ classic: { highest: 150, runs: 5000 } }))).toBe(true);
  });
});

describe('what each bat takes', () => {
  it('adds up sixes from every mode for Ice Cold', () => {
    expect(batOwned('icecold', record({ classic: { sixes: 200 }, survive: { sixes: 30 }, marathon: { sixes: 20 } }))).toBe(true);
  });

  it('wants a hundred in each mode for Savage: the top score in two, a win in Survival', () => {
    const r = record({ classic: { highest: 112 }, survive: { wins: 0 }, marathon: { highest: 88 } });
    expect(batSteps('savage', r)!.map(done)).toEqual([true, false, false]);
    expect(batOwned('savage', record({ classic: { highest: 100 }, survive: { wins: 1 }, marathon: { highest: 100 } }))).toBe(true);
  });

  it('wants Star everywhere and then a quarter of each Star since launch for Inferno', () => {
    const stars = { classic: { runs: 3600 }, survive: { balls: 1000 }, marathon: { runs: 7500 } };
    // History counts toward the Star; the quarter has to come after launch.
    expect(batOwned('inferno', record({ ...stars, launch: { classic: 3600, survive: 1000, marathon: 7500 } }))).toBe(false);
    const after = record({ classic: { runs: 4500 }, survive: { balls: 1250 }, marathon: { runs: 9375 }, launch: { classic: 3600, survive: 1000, marathon: 7500 } });
    expect(batOwned('inferno', after)).toBe(true);
    // A new player's launch is nought, so everything they play is after it.
    expect(batOwned('inferno', record(stars))).toBe(true);
  });

  it('wants Hitman in any one mode and a quarter of it since launch for the Hitman bat', () => {
    const blast = record({ classic: { runs: 15000 }, launch: { classic: 14000 } });
    expect(batOwned('hitman', blast)).toBe(false);
    expect(batSteps('hitman', blast)![1]).toMatchObject({ now: 1000, of: 3750, mode: 'blast' });
    expect(batOwned('hitman', record({ classic: { runs: 18750 }, launch: { classic: 14000 } }))).toBe(true);
    // Shown in whichever mode is nearest done.
    expect(batSteps('hitman', record({ survive: { balls: 4000 } }))![0].text).toBe('Reach Hitman in Test Survival');
  });
});

describe('Next up', () => {
  it('is the locked one nearest done, and nothing once the shelf is full', () => {
    const r = record({ marathon: { highest: 180, innings: 3 } });
    expect(nextUp(OUTFITS.map(o => o.id), id => outfitSteps(id, r))).toBe('violet');
    expect(nextUp(['home'] as const, id => outfitSteps(id, r))).toBeNull();
    expect(shareOf([{ text: '', now: 1, of: 2 }, { text: '', now: 5, of: 5 }])).toBeCloseTo(.75);
  });
});

describe("Super10's kits", () => {
  const ten = (patch: Partial<ReturnType<typeof emptySuper10>>): DressingRecord => ({ ...record(), careers: { ...record().careers, super10: { ...emptySuper10(), ...patch } } });

  it('gives everybody the Midnight Panthers and nothing else of them', () => {
    expect(super10Steps('s10-purple', record())).toBeNull();
    expect(earned(record()).super10).toEqual(['s10-purple']);
  });

  it('climbs the ladder on Super10 team totals alone, easiest first', () => {
    expect(super10Steps('s10-neon', ten({ innings: 9 }))!.map(done)).toEqual([false]);
    expect(super10Owned('s10-neon', ten({ innings: 10 }))).toBe(true);
    expect(super10Steps('s10-yellow', ten({ sixes: 50, runs: 1499 }))!.map(done)).toEqual([true, false]);
    expect(super10Owned('s10-cherry', ten({ hundreds: 10 }))).toBe(true);
    expect(super10Owned('s10-orange', ten({ runs: 5000 }))).toBe(true);
    const mavericks = super10Steps('s10-violet', ten({ highest: 200, runs: 9999 }))!;
    expect(mavericks.map(step => [step.now, step.of, !!step.best])).toEqual([[200, 200, true], [9999, 10000, false]]);
    expect(mavericks.every(step => step.mode === 'super10')).toBe(true);
    // Runs in every other mode count for nothing here.
    const elsewhere = { ...record({ classic: { runs: 20000, innings: 500, sixes: 900 } }) };
    expect(earned(elsewhere).super10).toEqual(['s10-purple']);
  });

  it('bats in the one picked while it is earned, else one of those earned at random', () => {
    const two = ten({ innings: 10 });
    expect(super10KitFor('s10-neon', two, .99).id).toBe('s10-neon');
    expect(super10KitFor(null, two, 0).id).toBe('s10-purple');
    expect(super10KitFor(null, two, .99).id).toBe('s10-neon');
    // A pick no longer earned (another device's, a career lost) is drawn round.
    expect(super10KitFor('s10-violet', record(), .5).id).toBe('s10-purple');
  });

  it('tells a Super10 kit from the room’s own', () => {
    expect(isSuper10Kit('s10-cherry')).toBe(true);
    expect(isSuper10Kit('crimson')).toBe(false);
    expect(kitSteps('s10-neon', record())![0].text).toBe('Play 10 Super10 innings');
    expect(kitSteps('crimson', record())![0].text).toBe('Play 25 finished innings');
  });
});
