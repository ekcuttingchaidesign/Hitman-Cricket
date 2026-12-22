import { describe, expect, it } from 'vitest';
import { Vector3 } from 'three';
import { Batter, LOFT_ODDS } from '../src/entities/Batter';
import { LOFTED, LOFTED_CONTACT_MS, LOFTED_TOTAL_MS } from '../src/entities/lofted';
import { GAME } from '../src/config/gameplay';

type P = readonly number[];
const v = (p: P) => new Vector3(p[0], p[1], p[2]);
/** The game's own balls where he meets them: a stock one, the fuller one and a yorker, on the lines a straight six is hit from. */
const HEIGHTS = [.54, .37, .12], LINES = [-.28, 0, .28];
const played = (x = 0, y = .54) => {
  const batter = new Batter(); batter.prepare(1); batter.update(0);
  batter.swing('STRAIGHT', 0, x, y, GAME.contactZ, false, true, false, false, 1);
  return batter;
};
/** The pose at a moment of the study's own clock. */
const at = (batter: Batter, ms: number) => { batter.update(ms - LOFTED.swipe); return batter.inspect(); };

describe('the straight six, version one', () => {
  it('is seven of the straight sixes in ten', () => { expect(LOFT_ODDS).toEqual({ 1: .7, 2: .3 }); });
  it('meets every ball it is hit off on the blade, upright, with the toe off the turf', () => {
    for (const x of LINES) for (const y of HEIGHTS) {
      const batter = played(x, y), where = `x=${x} y=${y}`; batter.update(LOFTED_CONTACT_MS); const hit = batter.inspect();
      const grip = v(hit.grip).add(batter.root.position), blade = v(hit.bladeTip).sub(grip).normalize();
      const ball = new Vector3(x, y, GAME.contactZ).sub(grip), along = ball.dot(blade);
      expect(ball.addScaledVector(blade, -along).length(), where).toBeLessThan(1e-6);
      expect(along, where).toBeGreaterThan(.40); expect(along, where).toBeLessThan(.80);
      expect(blade.y, where).toBeLessThan(-.99);
      for (let t = 0; t <= LOFTED_TOTAL_MS; t += 2) { batter.update(t); expect(batter.inspect().bladeTip[1], `${where} @${t}`).toBeGreaterThan(.01); }
    }
  });
  it('drives off a planted front foot, the back knee almost down, and never stops at the ball', () => {
    for (const x of LINES) {
      const batter = played(x), planted = at(batter, LOFTED.plant), where = `x=${x}`;
      expect(at(batter, LOFTED.impact).knees[1][1], where).toBeLessThan(.28);
      for (let ms = LOFTED.plant; ms <= LOFTED.hold; ms += 2) {
        const p = at(batter, ms);
        expect(v(p.frontFoot).distanceTo(v(planted.frontFoot)), `${where} @${ms}`).toBeLessThan(1e-6);
        expect(v(p.backToe).distanceTo(v(planted.backToe)), `${where} @${ms}`).toBeLessThan(1e-3);
      }
      for (let ms = 350; ms < 395; ms++) expect(at(batter, ms + 1).bladeTip[2] - at(batter, ms).bladeTip[2], `${where} @${ms}`).toBeGreaterThan(.014);
    }
  });
  it('finishes with both hands above the helmet and the blade level down the pitch, and holds it', () => {
    for (const x of LINES) {
      const batter = played(x), first = at(batter, LOFTED.high);
      for (let ms = LOFTED.high; ms <= LOFTED.hold; ms += 4) {
        const p = at(batter, ms), blade = v(p.bladeTip).sub(v(p.grip).add(batter.root.position)).normalize(), where = `x=${x} @${ms}`;
        for (const hand of p.hands) expect(hand[1], where).toBeGreaterThan(batter['head'].position.y + .25);
        expect(blade.z, where).toBeGreaterThan(.98); expect(blade.y, where).toBeGreaterThan(.08); expect(blade.y, where).toBeLessThan(.18);
        expect(v(p.grip).distanceTo(v(first.grip)), where).toBeLessThan(.07);
      }
    }
  });
  it('keeps both hands on the handle and every limb its own length, without a jump, and comes home to his guard', () => {
    const still = new Batter(); still.prepare(1); still.update(0);
    still.swing('STRAIGHT', 0, 0, .54, GAME.contactZ, false, false, false, false, 1); still.update(LOFTED_TOTAL_MS + 60); const guard = still.inspect();
    for (const x of LINES) for (const y of HEIGHTS) {
      const batter = played(x, y); let last = batter.inspect();
      for (let t = 1; t <= LOFTED_TOTAL_MS + 60; t++) {
        batter.update(t); const p = batter.inspect(), where = `x=${x} y=${y} @${t}`;
        const apart = v(p.hands[0]).distanceTo(v(p.hands[1]));
        expect(apart, where).toBeGreaterThan(.11 - 1e-6); expect(apart, where).toBeLessThan(.138 + 1e-6);
        for (const i of [0, 1]) {
          expect(p.armLengths[i][1], where).toBeLessThan(.345); expect(p.legLengths[i][1], where).toBeLessThan(.445);
          for (const part of ['knees', 'elbows'] as const) expect(v(p[part][i]).distanceTo(v(last[part][i])), `${part}${i} ${where}`).toBeLessThan(.024);
        }
        last = p;
      }
      expect(v(last.bladeTip).distanceTo(v(guard.bladeTip)), `x=${x} y=${y}`).toBeLessThan(2e-3);
      expect(last.frontFoot).toEqual(guard.frontFoot);
    }
  });
});
