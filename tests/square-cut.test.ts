import { describe, expect, it } from 'vitest';
import { Vector3 } from 'three';
import { Batter, CUT_ODDS, cutSwing, cutVersionOf, STROKE_CONTACT_MS, STROKE_DURATION_MS } from '../src/entities/Batter';
import { CUT_V2, CUT_V2_CONTACT_MS, CUT_V2_MEETS_AT, CUT_V2_TOTAL_MS } from '../src/entities/cut';
import { BALL, BLADE } from '../src/entities/pull';
import { GAME } from '../src/config/gameplay';

const v = (p: readonly number[]) => new Vector3(p[0], p[1], p[2]);
const played = (x: number, y: number, version: 1 | 2 | 3 | 4 = 4, spinCut = false) => {
  const batter = new Batter(); batter.prepare(1); batter.update(0);
  batter.swing('SQUARE_CUT', 0, x, y, GAME.contactZ + (version === 4 && !spinCut ? CUT_V2_MEETS_AT : 0), false, false, false, false, version, spinCut);
  return batter;
};
/** The heights a cut ball comes at: a length, the ribs and a bouncer; from off stump's edge to wide. */
const each = (check: (x: number, y: number, where: string) => void) => { for (const x of [.24, .42, .62]) for (const y of [.54, .81, 1.13]) check(x, y, `x=${x} y=${y}`); };
const contactAt = (batter: Batter) => batter['contactTime'];

describe('the square cut, version two', () => {
  it('is asked of the swing as version four, no longer than the first, and is bowled to nobody until its odds are given', () => {
    expect([1, 2].map(n => cutSwing(n as 1 | 2))).toEqual([2, 4]);
    expect(CUT_V2_TOTAL_MS).toBe(STROKE_DURATION_MS); expect(CUT_ODDS).toEqual({ 1: .2, 2: .8 });
    let second = 0; for (let seed = 1; seed < 100; seed++) for (let ball = 0; ball < 60; ball++) if (cutVersionOf(seed * 7919, ball) === 2) second++;
    expect(Math.abs(second / 5940 - CUT_ODDS[2])).toBeLessThan(.03);
  });
  it('is for a ball with room off pace: a yorker, one on the stumps and the spinner\'s are cut as they always were', () => {
    expect(contactAt(played(.42, .54))).toBe(CUT_V2_CONTACT_MS);
    for (const [x, y] of [[.42, .19], [.14, .54]]) expect(contactAt(played(x, y)), `${x} ${y}`).toBe(STROKE_CONTACT_MS);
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
