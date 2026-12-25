import { describe, expect, it } from 'vitest';
import { Vector3 } from 'three';
import { Batter, CUT_ODDS, SHORT_CUT_ODDS, cutSwing, cutVersionOf, STROKE_CONTACT_MS, STROKE_DURATION_MS } from '../src/entities/Batter';
import { TALL_HOP, HIGH_CUT, CUT_V2, CUT_V2_CONTACT_MS, CUT_V2_MEETS_AT, CUT_V2_TOTAL_MS } from '../src/entities/cut';
import { BALL, BLADE } from '../src/entities/pull';
import { CUT, GAME } from '../src/config/gameplay';
import { SURVIVE } from '../src/config/survive';
import { resolveShot } from '../src/game/ShotResolver';
import { resolveSurvive, TAILENDER } from '../src/game/Survive';
import { fieldFor, fieldRules } from '../src/game/super10-field';
import { flightOf } from '../src/scene/flight';
import type { Delivery } from '../src/game/types';

const v = (p: readonly number[]) => new Vector3(p[0], p[1], p[2]);
const played = (x: number, y: number, version: 1 | 2 | 3 | 4 = 4, spinCut = false) => {
  const batter = new Batter(); batter.prepare(1); batter.update(0);
  batter.swing('SQUARE_CUT', 0, x, y, GAME.contactZ + (version >= 3 && !spinCut ? CUT_V2_MEETS_AT : 0), false, false, false, false, version, spinCut);
  return batter;
};
/** The heights version two is played at: a length and the ribs; from off stump's edge to wide. */
const each = (check: (x: number, y: number, where: string) => void) => { for (const x of [.24, .42, .62]) for (const y of [.54, .81]) check(x, y, `x=${x} y=${y}`); };
const contactAt = (batter: Batter) => batter['contactTime'];

describe('the square cut, version two', () => {
  it('is asked of the swing as version four, no longer than the first, eight times in ten off a length and half the time at a bouncer', () => {
    expect([1, 2].map(n => cutSwing(n as 1 | 2))).toEqual([3, 4]);
    expect(CUT_V2_TOTAL_MS).toBe(STROKE_DURATION_MS); expect(CUT_ODDS).toEqual({ 1: .2, 2: .8 }); expect(SHORT_CUT_ODDS).toEqual({ 1: .5, 2: .5 });
    for (const short of [false, true]) { let second = 0; for (let seed = 1; seed < 100; seed++) for (let ball = 0; ball < 60; ball++) if (cutVersionOf(seed * 7919, ball, short) === 2) second++;
      expect(Math.abs(second / 5940 - (short ? SHORT_CUT_ODDS : CUT_ODDS)[2])).toBeLessThan(.03); }
  });
  it('is for a ball with room off pace: a yorker, one on the stumps and the spinner\'s are cut as they always were', () => {
    expect(contactAt(played(.42, .54))).toBe(CUT_V2_CONTACT_MS);
    for (const version of [3, 4] as const) expect(contactAt(played(.42, .19, version))).toBe(STROKE_CONTACT_MS);
    // One too close to him for version two is version one's, and so is the stroke drawn.
    const [asked, one] = [played(.14, .54, 4), played(.14, .54, 3)]; for (const t of [160, 320]) { asked.update(t); one.update(t); expect(asked.inspect().hands).toEqual(one.inspect().hands); }
    expect(contactAt(played(.42, .54, 2))).toBe(STROKE_CONTACT_MS);
    expect(contactAt(played(.42, .54, 4, true))).toBe(contactAt(played(.42, .54, 2, true)));
  });
  it('meets the ball in the middle of a blade whose face looks back at the bowler, late, the toe behind the hands', () => {
    each((x, y, where) => {
      const batter = played(x, y); batter.update(CUT_V2_CONTACT_MS); const p = batter.inspect();
      expect(batter.bat.worldToLocal(new Vector3(x, y, GAME.contactZ + CUT_V2_MEETS_AT)).distanceTo(new Vector3(0, -BLADE, BALL)), where).toBeLessThan(1e-3);
      expect(p.batFace[2], where).toBeGreaterThan(.6);
      expect(p.bladeTip[2], where).toBeLessThan(p.hands[0][2] - .3);
      expect(p.hands[0][1], where).toBeGreaterThan(y);
    });
  });
  it('goes across on the front foot, stands on it, and wraps the bat over the front shoulder', () => {
    each((x, y, where) => {
      const batter = played(x, y); batter.update(0); const before = batter.inspect(); batter.update(100); const down = batter.inspect();
      if (x > .3) expect(down.frontFoot[0], where).toBeGreaterThan(before.frontFoot[0] + .15);
      // The legs open wide: the back boot is driven back as the front one goes forward, half as far apart again as he stood. Both then stand still through the ball.
      batter.update(CUT_V2.impact); const met = batter.inspect(), apart = (p: typeof met) => v(p.frontFoot).distanceTo(v(p.backFoot));
      expect(apart(met), where).toBeGreaterThan(apart(before) * 1.5);
      for (let t = 150; t <= 285; t += 5) { batter.update(t); const p = batter.inspect();
        expect(v(p.frontFoot).distanceTo(v(down.frontFoot)), `${where} @${t}`).toBeLessThan(.02);
        expect(v(p.backToe).distanceTo(v(met.backToe)), `${where} @${t}`).toBeLessThan(.03); }
      // The ball gone, the front foot is drawn back in under him behind its knee, and the back one stays.
      batter.update(CUT_V2.hold); const drawn = batter.inspect();
      expect(drawn.frontFoot[2], where).toBeLessThan(met.frontFoot[2] - .3); expect(drawn.knees[0][2], where).toBeGreaterThan(drawn.frontFoot[2] + .1);
      expect(v(drawn.backToe).distanceTo(v(met.backToe)), where).toBeLessThan(.03);
      // Out in front of him after it and up: the back arm long, the front one a little bent, and both only softened at the finish.
      for (const ms of [CUT_V2.level, CUT_V2.up, CUT_V2.finish]) { batter.update(ms); const p = batter.inspect();
        for (const i of [0, 1]) expect(v(p.wrists[i]).distanceTo(v(p.shoulders[i])), `${where} arm${i} @${ms}`).toBeGreaterThan(ms === CUT_V2.finish || !i ? .52 : .6); }
      batter.update(CUT_V2.finish); const p = batter.inspect();
      expect(p.bladeTip[1], where).toBeGreaterThan(p.shoulders[0][1] + .3);
      expect(p.bladeTip[0], where).toBeLessThan(Math.min(...p.hands.map(h => h[0])));
    });
  });
  it('keeps both hands on the handle and every limb its own length, without a jump or a twist, and comes home to his guard', () => {
    const still = played(.42, .54, 2); still.update(1500); const guard = still.inspect();
    each((x, y, spot) => {
      const batter = played(x, y); let last = batter.inspect();
      const bow = (p: typeof last, i: number) => { const along = v(p.wrists[i]).sub(v(p.shoulders[i])).normalize(), e = v(p.elbows[i]).sub(v(p.shoulders[i])); return e.addScaledVector(along, -e.dot(along)).normalize(); };
      for (let t = 1; t <= CUT_V2_TOTAL_MS + 60; t++) {
        batter.update(t); const p = batter.inspect(), where = `${spot} @${t}`;
        for (const i of [0, 1]) {
          expect(p.armLengths[i][1], where).toBeLessThan(.345); expect(p.legLengths[i][1], where).toBeLessThan(.445);
          expect(p.cuffAim[i].socketError, where).toBeLessThan(1e-6); expect(p.cuffAim[i].flex, where).toBeLessThan(Math.PI / 2);
          for (const part of ['wrists', 'elbows', 'knees'] as const) expect(v(p[part][i]).distanceTo(v(last[part][i])), `${part}${i} ${where}`).toBeLessThan(.016);
          expect(bow(p, i).angleTo(bow(last, i)), `elbow${i} ${where}`).toBeLessThan(.06);
        }
        expect(p.bladeTip[1], where).toBeGreaterThan(.05);
        last = p;
      }
      expect(v(last.bladeTip).distanceTo(v(guard.bladeTip)), spot).toBeLessThan(2e-3);
      expect(last.frontFoot, spot).toEqual(guard.frontFoot);
    });
  }, 30_000);
});

describe('the square cut, version one, and both at a bouncer', () => {
  const spots = (ys: number[], check: (x: number, y: number, where: string) => void) => { for (const x of [.14, .24, .42, .62]) for (const y of ys) check(x, y, `x=${x} y=${y}`); };
  it('is met late in the middle of a blade that looks back at the bowler, whatever the height', () => {
    for (const version of [3, 4] as const) spots(version === 3 ? [.54, .81, 1.13] : [1.13], (x, y, where) => {
      const batter = played(x, y, version); batter.update(HIGH_CUT.impact); const p = batter.inspect();
      expect(contactAt(batter), where).toBe(HIGH_CUT.impact); expect(HIGH_CUT.impact).toBe(CUT_V2_CONTACT_MS);
      expect(batter.bat.worldToLocal(new Vector3(x, y, GAME.contactZ + CUT_V2_MEETS_AT)).distanceTo(new Vector3(0, -BLADE, BALL)), where).toBeLessThan(1e-3);
      expect(p.batFace[2], where).toBeGreaterThan(.6); expect(p.hands[0][1], where).toBeGreaterThan(y);
    });
  });
  it('off a length goes back on to the back foot, and swings as version two does', () => {
    spots([.54, .81], (x, y, where) => {
      const batter = played(x, y, 3), two = played(.42, y, 4); batter.update(0); const before = batter.inspect();
      batter.update(CUT_V2.impact); const met = batter.inspect();
      expect(met.backToe[2], where).toBeLessThan(before.backToe[2] - .12);
      batter.update(CUT_V2.up); expect(v(batter.inspect().backToe).distanceTo(v(met.backToe)), where).toBeLessThan(.06);
      for (const ms of [CUT_V2.level, CUT_V2.up, CUT_V2.finish]) { batter.update(ms); two.update(ms); const a = batter.inspect(), b = two.inspect();
        const along = (p: typeof a) => v(p.bladeTip).sub(v(p.hands[0])).normalize(); expect(along(a).angleTo(along(b)), `${where} @${ms}`).toBeLessThan(.15); }
    });
  });
  it('at a bouncer version one stands tall on the back foot, swings as it does off a length, and wraps over the front shoulder', () => {
    spots([1.13], (x, y, where) => {
      const batter = played(x, y, 3), low = played(x, .54, 3); batter.update(0); const before = batter.inspect();
      batter.update(CUT_V2.impact); low.update(CUT_V2.impact); const met = batter.inspect();
      expect(met.shoulders[0][1], where).toBeGreaterThan(low.inspect().shoulders[0][1] + .12); expect(met.backToe[2], where).toBeLessThan(before.backToe[2] - .12);
      for (const ms of [CUT_V2.level, CUT_V2.up, CUT_V2.finish]) { batter.update(ms); low.update(ms); const a = batter.inspect(), b = low.inspect();
        const along = (p: typeof a) => v(p.bladeTip).sub(v(p.hands[0])).normalize(); expect(along(a).angleTo(along(b)), `${where} @${ms}`).toBeLessThan(.15); }
      expect(batter.inspect().bladeTip[1], where).toBeGreaterThan(batter.inspect().shoulders[0][1] + .3);
    });
  });
  it('at a bouncer version one jumps: off the back foot with the front knee driven up, both boots off the turf at the ball, and down back foot first with the front leg swung out', () => {
    spots([1.13], (x, y, where) => {
      const batter = played(x, y, 3), feet = (t: number) => { batter.update(t); const p = batter.inspect(); return [p.frontFoot[1], p.backToe[1]]; };
      const stood = feet(420), landed = batter.inspect();
      for (const [i, h] of feet(CUT_V2.impact).entries()) expect(h - stood[i], `${where} foot${i}`).toBeGreaterThan(.1);
      for (const [i, h] of feet(TALL_HOP.top).entries()) expect(h - stood[i], `${where} foot${i}`).toBeLessThan(.34);
      const top = batter.inspect(); expect(top.knees[0][1] - top.knees[1][1], where).toBeGreaterThan(.12);
      expect(landed.frontFoot[2] - top.frontFoot[2], where).toBeGreaterThan(.15); expect(landed.frontFoot[0], where).toBeLessThan(top.frontFoot[0] - .1);
      const [front, back] = feet(TALL_HOP.down); expect(back - stood[1], where).toBeLessThan(.02); expect(front - stood[0], where).toBeGreaterThan(.015);
      for (let t = 385; t <= 600; t += 5) for (const [i, h] of feet(t).entries()) expect(Math.abs(h - stood[i]), `${where} foot${i} @${t}`).toBeLessThan(.02);
    });
  });
  it('at a bouncer version two is four over the infield in every mode, and six only dead on time; version one pays as it did', () => {
    const ball = { style: 'SHORT', line: 'OUTSIDE_OFF', finalTargetX: .42, idealContactTimeMs: 1000 } as Delivery, rng = { next: () => .5 };
    const blast = GAME.timing.perfect, test = TAILENDER.timing.perfect * SURVIVE.fastTimingScale;
    for (const [perfect, play] of [[blast, (ms: number, highCut: boolean) => resolveShot(ball, { shotType: 'SQUARE_CUT', inputTimeMs: 1000 + ms, highCut }, rng)],
      [test, (ms: number, highCut: boolean) => resolveSurvive(ball, { shotType: 'SQUARE_CUT', inputTimeMs: 1000 + ms, highCut }, rng)]] as const) for (const side of [-1, 1]) {
      const dead = side * perfect * CUT.loftedSix * .95, shade = side * perfect * CUT.loftedSix * 1.05, edge = side * perfect * .98;
      expect(play(dead, true)).toMatchObject({ runs: 6, timingGrade: 'PERFECT' }); expect(play(dead, true).pickedUp).toBeUndefined();
      for (const ms of [shade, edge, side * perfect * 1.2]) { const four = play(ms, true);
        expect(four).toMatchObject({ runs: 4, pickedUp: true, isWicket: false }); expect(flightOf(four).bounceAt).toBeGreaterThan(.5);
        expect(fieldRules(four, 100, fieldFor({ bowler: 'SEAM', over: 0 }), rng)).toBe(four); }
      expect(play(edge, false).runs).toBe(6);
      // Under that it is the cut it was, whichever is drawn.
      for (const ms of [side * perfect * 2.5, side * perfect * 4.5]) expect(play(ms, true)).toEqual(play(ms, false));
    }
  });
  it('at a bouncer version two goes up with it on his toes, the hands over his head and the blade out square, and down in front of the lead shoulder', () => {
    spots([1.13], (x, y, where) => {
      const batter = played(x, y, 4); batter.update(85); const low = batter.inspect(); batter.update(HIGH_CUT.over); const top = batter.inspect();
      expect(top.shoulders[0][1], where).toBeGreaterThan(low.shoulders[0][1] + .1);
      expect(Math.min(...top.hands.map(h => h[1])), where).toBeGreaterThan(top.shoulders[0][1] + .3);
      expect(top.bladeTip[0], where).toBeGreaterThan(top.hands[0][0] + .5); expect(top.batFace[2], where).toBeGreaterThan(.9);
      batter.update(HIGH_CUT.finish); const end = batter.inspect();
      expect(end.hands[0][1], where).toBeLessThan(top.hands[0][1] - .35); expect(end.bladeTip[1], where).toBeGreaterThan(end.hands[0][1] + .3); expect(end.bladeTip[2], where).toBeGreaterThan(end.shoulders[0][2]);
    });
  });
  it('keeps both hands on the handle and every limb its own length, without a jump or a twist, and comes home to his guard', () => {
    const still = played(.42, .54, 2); still.update(1500); const guard = still.inspect();
    for (const x of [.14, .24, .42, .62]) for (const [y, version] of [[.54, 3], [.81, 3], [1.13, 3], [1.13, 4]] as const) { const spot = `v${version - 2} x=${x} y=${y}`;
      const batter = played(x, y, version); let last = batter.inspect();
      const bow = (p: typeof last, i: number) => { const along = v(p.wrists[i]).sub(v(p.shoulders[i])).normalize(), e = v(p.elbows[i]).sub(v(p.shoulders[i])); return e.addScaledVector(along, -e.dot(along)).normalize(); };
      for (let t = 1; t <= CUT_V2_TOTAL_MS + 60; t++) {
        batter.update(t); const p = batter.inspect(), where = `${spot} @${t}`;
        for (const i of [0, 1]) {
          expect(p.armLengths[i][1], where).toBeLessThan(.345); expect(p.legLengths[i][1], where).toBeLessThan(.445);
          expect(p.cuffAim[i].socketError, where).toBeLessThan(1e-6); expect(p.cuffAim[i].flex, where).toBeLessThan(Math.PI / 2);
          for (const part of ['wrists', 'elbows', 'knees'] as const) expect(v(p[part][i]).distanceTo(v(last[part][i])), `${part}${i} ${where}`).toBeLessThan(.016);
          expect(bow(p, i).angleTo(bow(last, i)), `elbow${i} ${where}`).toBeLessThan(.06);
        }
        expect(p.bladeTip[1], where).toBeGreaterThan(.05);
        last = p;
      }
      expect(v(last.bladeTip).distanceTo(v(guard.bladeTip)), spot).toBeLessThan(2e-3);
      expect(last.frontFoot, spot).toEqual(guard.frontFoot);
    }
  }, 60_000);
});
