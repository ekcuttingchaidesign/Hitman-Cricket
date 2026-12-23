import { describe, expect, it } from 'vitest';
import { Vector3 } from 'three';
import { Batter, STROKE_DURATION_MS } from '../src/entities/Batter';
import { SUPLA, SUPLA_CONTACT_MS, SUPLA_MEETS_AT, SUPLA_TOTAL_MS, suplaFrame, suplaTime } from '../src/entities/supla';
import { GAME, STYLES } from '../src/config/gameplay';
import { DeliveryGenerator, spun } from '../src/game/DeliveryGenerator';
import { SeededRandom } from '../src/game/SeededRandom';
import { fitOf, gradeOf, gradeTiming, pickupFour, resolveShot, suplaShot } from '../src/game/ShotResolver';
import { inTheSlot, resolveSurvive, TAILENDER } from '../src/game/Survive';
import { SURVIVE } from '../src/config/survive';

type P = readonly number[];
const v = (p: P) => new Vector3(p[0], p[1], p[2]);
/** The game's own balls where he meets them: a stock ball at the thigh, the fuller one at the shin, a yorker at the toes; on outside leg, leg and middle. */
const HEIGHTS = [.56, .37, .12], LINES = [-.42, -.14, 0];
const played = (x = -.14, y = .56, six = true) => {
  const batter = new Batter(); batter.prepare(1); batter.update(0);
  batter.swing('LEG', 0, x, y, GAME.contactZ + (six ? SUPLA_MEETS_AT : 0), false, six, false, false, 1);
  return batter;
};
/** When the game's clock is at `ms` of the study's, from the top of the backlift on. */
const at = (ms: number) => ms - SUPLA.impact + SUPLA_CONTACT_MS;

describe('when the Supla shot is played', () => {
  // The rig and the score have to agree on every ball, in the Blast and in a Test: a Supla shot is always six and a flick for six always a Supla shot.
  it('is every flick hit for six and no other', () => {
    const generator = new DeliveryGenerator(new SeededRandom(7));
    let sixes = 0, others = 0;
    for (let n = 0; n < 1500; n++) {
      const delivery = generator.next(0);
      if (delivery.style === 'SHORT') continue;
      delivery.idealContactTimeMs = 1000;
      for (let off = -90; off <= 90; off += 10) {
        const attempt = { shotType: 'LEG' as const, inputTimeMs: 1000 + off };
        const blast = resolveShot(delivery, attempt, new SeededRandom(n + 1));
        if (blast.swept || blast.sweptFlat || blast.spinPulled) continue;
        const supla = suplaShot(delivery, attempt, gradeOf(delivery, attempt));
        expect(supla, `${delivery.style} ${delivery.finalTargetX.toFixed(2)} ${off}ms`).toBe(blast.runs === 6);
        const test = resolveSurvive(delivery, attempt, new SeededRandom(n + 1), TAILENDER);
        if (!test.spinPulled && !test.swept && !test.sweptFlat) {
          const grade = gradeTiming(off, !!STYLES[delivery.style].tight, TAILENDER.timing, SURVIVE.fastTimingScale);
          expect(suplaShot(delivery, attempt, grade, inTheSlot(delivery, fitOf(delivery, 'LEG')))).toBe(test.runs === 6);
        }
        // Off the spinner never, and what he middles is the pick-up, for four.
        if (spun(delivery)) { expect(supla).toBe(false); expect(!!blast.pickedUp).toBe(pickupFour(delivery, attempt, gradeOf(delivery, attempt))); }
        if (supla) sixes++; else others++;
      }
    }
    expect(sixes).toBeGreaterThan(200); expect(others).toBeGreaterThan(sixes);
  });
  it('is never the flick worked off the pads, which is four at the most', () => {
    const delivery = { ...new DeliveryGenerator(new SeededRandom(3)).next(0), style: 'NORMAL' as const, idealContactTimeMs: 1000, baseTargetX: -.14, finalTargetX: -.14 };
    expect(suplaShot(delivery, { shotType: 'LEG', inputTimeMs: 1000 }, 'PERFECT')).toBe(true);
    expect(suplaShot(delivery, { shotType: 'LEG', inputTimeMs: 1000, flicked: true }, 'PERFECT')).toBe(false);
    expect(suplaShot(delivery, { shotType: 'LONG_ON', inputTimeMs: 1000 }, 'PERFECT')).toBe(false);
  });
  it('leaves the flick for four exactly as it was', () => {
    const four = played(-.14, .54, false), plain = new Batter(); plain.prepare(1); plain.update(0);
    plain.swing('LEG', 0, -.14, .54, GAME.contactZ, false, false, false, false, 1);
    for (const time of [60, 110, 220, 410, 700, STROKE_DURATION_MS]) {
      four.update(time); plain.update(time); expect(four.inspect()).toEqual(plain.inspect());
    }
    four.update(410); const six = played(); six.update(at(SUPLA.wrap));
    expect(v(six.inspect().bladeTip).distanceTo(v(four.inspect().bladeTip))).toBeGreaterThan(.2);
  });
});

describe('the Supla shot', () => {
  it('hurries only the wind-up: from the top of the backlift on it is the study at its own speed', () => {
    const wind = SUPLA_CONTACT_MS - (SUPLA.impact - SUPLA.load);
    expect(suplaTime(0)).toBe(0); expect(suplaTime(wind)).toBeCloseTo(SUPLA.load, 9);
    expect(suplaTime(SUPLA_CONTACT_MS)).toBe(SUPLA.impact); expect(suplaTime(SUPLA_TOTAL_MS)).toBe(SUPLA.home);
    for (let t = 1; t <= SUPLA_TOTAL_MS; t++) {
      expect(suplaTime(t)).toBeGreaterThan(suplaTime(t - 1));
      if (t > wind) expect(suplaTime(t) - suplaTime(t - 1)).toBeCloseTo(1, 6);
    }
    expect(Object.values(SUPLA).map(suplaFrame)).toEqual([32,53,65,69,74,77,82,92,100,114,150]);
  });
  it('meets every ball the game bowls him on the blade, with the toe off the turf', () => {
    for (const x of LINES) for (const y of HEIGHTS) {
      const batter = played(x, y); batter.update(SUPLA_CONTACT_MS); const hit = batter.inspect();
      const grip = v(hit.grip).add(batter.root.position), blade = v(hit.bladeTip).sub(grip).normalize();
      const ball = new Vector3(x, y, GAME.contactZ + SUPLA_MEETS_AT).sub(grip), along = ball.dot(blade);
      expect(ball.addScaledVector(blade, -along).length(), `x=${x} y=${y}`).toBeLessThan(1e-6);
      expect(along, `x=${x} y=${y}`).toBeGreaterThan(.5); expect(along, `x=${x} y=${y}`).toBeLessThan(.80);
      for (let t = 0; t <= SUPLA_TOTAL_MS; t += 2) { batter.update(t); expect(batter.inspect().bladeTip[1], `x=${x} y=${y} @${t}`).toBeGreaterThan(.01); }
    }
  });
  it('plants, whips through the ball, wraps behind his head and only then hops', () => {
    for (const x of LINES) {
      const batter = played(x), pose = (ms: number) => { batter.update(at(ms)); return batter.inspect(); };
      const hit = pose(SUPLA.impact), lift = pose(SUPLA.lift), wrap = pose(SUPLA.wrap), hop = pose(SUPLA.hop);
      expect(v(wrap.frontFoot).distanceTo(v(hit.frontFoot)), `x=${x}`).toBeLessThan(1e-6);
      const toe = v(hit.backToe);
      for (let ms = SUPLA.impact; ms <= SUPLA.wrap; ms++) expect(toe.distanceTo(v(pose(ms).backToe)), `x=${x} @${ms}`).toBeLessThan(1e-6);
      // The bat never stops at the ball.
      for (let ms = SUPLA.impact - 6; ms <= SUPLA.impact + 6; ms++) expect(pose(ms).bladeTip[0] - pose(ms + 1).bladeTip[0], `x=${x} @${ms}`).toBeGreaterThan(.008);
      expect(lift.bladeTip[1], `x=${x}`).toBeGreaterThan(lift.grip[1] + .5);
      expect(wrap.batUp[0], `x=${x}`).toBeLessThan(-.8);
      expect(wrap.bladeTip[1], `x=${x}`).toBeLessThan(wrap.grip[1] - .28);
      expect(hop.knees[0][1], `x=${x}`).toBeGreaterThan(wrap.knees[0][1] + .22);
    }
  });
  it('keeps both hands on the handle and every limb its own length, without a jump, and comes home to his guard', () => {
    const classic = played(-.14, .54, false); classic.update(SUPLA_TOTAL_MS + 200); const guard = classic.inspect();
    for (const x of LINES) for (const y of HEIGHTS) {
      const batter = played(x, y); let last = batter.inspect();
      for (let t = 1; t <= SUPLA_TOTAL_MS + 60; t++) {
        batter.update(t); const p = batter.inspect(), where = `x=${x} y=${y} @${t}`;
        const apart = v(p.hands[0]).distanceTo(v(p.hands[1]));
        expect(apart, where).toBeGreaterThan(.11 - 1e-6); expect(apart, where).toBeLessThan(.138 + 1e-6);
        for (const i of [0, 1]) {
          expect(p.armLengths[i][1], where).toBeLessThan(.345); expect(p.legLengths[i][1], where).toBeLessThan(.445);
          for (const part of ['knees', 'elbows'] as const) expect(v(p[part][i]).distanceTo(v(last[part][i])), `${part}${i} ${where}`).toBeLessThan(.024);
        }
        last = p;
      }
      expect(v(last.bladeTip).distanceTo(v(guard.bladeTip)), `x=${x} y=${y}`).toBeLessThan(1e-3);
      expect(last.frontFoot).toEqual(guard.frontFoot);
    }
  });
});
