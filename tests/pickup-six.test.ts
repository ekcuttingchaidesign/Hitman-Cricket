import { describe, expect, it } from 'vitest';
import { Vector3 } from 'three';
import { Batter, FLICK_SIX_ODDS, flickSixOf } from '../src/entities/Batter';
import { PICKUP, PICKUP_CONTACT_MS, PICKUP_MEETS_AT, PICKUP_TOTAL_MS } from '../src/entities/pickup';
import { GAME } from '../src/config/gameplay';
import { DeliveryGenerator } from '../src/game/DeliveryGenerator';
import { SeededRandom } from '../src/game/SeededRandom';
import { pickupFour, resolveShot, suplaShot } from '../src/game/ShotResolver';
import { resolveSurvive, TAILENDER } from '../src/game/Survive';
import { fieldFor, fieldRules } from '../src/game/super10-field';
import { flightOf } from '../src/scene/flight';

type P = readonly number[];
const v = (p: P) => new Vector3(p[0], p[1], p[2]);
/** The game's own balls where he meets them, as the Supla shot's test has them. */
const HEIGHTS = [.56, .37, .12], LINES = [-.42, -.14, 0];
const played = (x = -.14, y = .56) => {
  const batter = new Batter(); batter.prepare(1); batter.update(0);
  batter.swing('LEG', 0, x, y, GAME.contactZ + PICKUP_MEETS_AT, false, true, false, false, 2);
  return batter;
};
const at = (ms: number) => ms + PICKUP_CONTACT_MS;

describe('which of the flick\'s two sixes is played', () => {
  it('is half and half, and the same one for the same ball of the same innings', () => {
    expect(FLICK_SIX_ODDS).toEqual({ 1: .5, 2: .5 });
    let pickups = 0, n = 0;
    for (let seed = 1; seed <= 200; seed++) for (let ball = 0; ball < 60; ball++) {
      const six = flickSixOf(seed * 7919, ball);
      expect(flickSixOf(seed * 7919, ball)).toBe(six);
      n++; if (six === 2) pickups++;
    }
    expect(pickups / n).toBeGreaterThan(.47); expect(pickups / n).toBeLessThan(.53);
  });
});

describe('the pick-up off the spinner', () => {
  const ball = (style: 'LEG_SPIN' | 'NORMAL', finalTargetX: number) => ({ ...new DeliveryGenerator(new SeededRandom(3)).next(0), style, idealContactTimeMs: 1000, baseTargetX: finalTargetX - .2, finalTargetX, bounceZ: 8.3, dragged: false, flighted: false });
  const flick = { shotType: 'LEG' as const, inputTimeMs: 1000 };
  it('is four, over the infield, in the Blast, in a Test and past Super10\'s field, and never a Supla shot', () => {
    for (const x of [-.42, -.14, 0]) {
      const spin = ball('LEG_SPIN', x), blast = resolveShot(spin, flick, new SeededRandom(1)), test = resolveSurvive(spin, flick, new SeededRandom(1), TAILENDER);
      for (const outcome of [blast, test]) { expect(outcome, `${x}`).toMatchObject({ runs: 4, pickedUp: true, isWicket: false, aerial: false }); expect(flightOf(outcome).bounceAt).toBeGreaterThan(.5); }
      expect(suplaShot(spin, flick, 'PERFECT')).toBe(false); expect(pickupFour(spin, flick, 'PERFECT')).toBe(true);
      for (let angle = -100; angle <= -45; angle += 5) expect(fieldRules(blast, angle, fieldFor({ bowler: 'SPIN', over: 4 }), { next: () => 0 }).runs).toBe(4);
    }
  });
  it('leaves the quicks\' ball its six, and the spinner\'s its old runs a shade off', () => {
    const quick = ball('NORMAL', -.14); quick.baseTargetX = -.14;
    expect(resolveShot(quick, flick, new SeededRandom(1))).toMatchObject({ runs: 6 }); expect(pickupFour(quick, flick, 'PERFECT')).toBe(false);
    const late = resolveShot(ball('LEG_SPIN', -.14), { ...flick, inputTimeMs: 1060 }, new SeededRandom(1));
    expect(late.timingGrade).toBe('GOOD'); expect(late.runs).toBe(4); expect(late.pickedUp).toBeUndefined();
  });
});

describe('the pick-up six', () => {
  it('meets every ball the game bowls him on the blade, upright, with the toe off the turf', () => {
    for (const x of LINES) for (const y of HEIGHTS) {
      const batter = played(x, y), where = `x=${x} y=${y}`; batter.update(PICKUP_CONTACT_MS); const hit = batter.inspect();
      const grip = v(hit.grip).add(batter.root.position), blade = v(hit.bladeTip).sub(grip).normalize();
      const ball = new Vector3(x, y, GAME.contactZ + PICKUP_MEETS_AT).sub(grip), along = ball.dot(blade);
      expect(ball.addScaledVector(blade, -along).length(), where).toBeLessThan(1e-6);
      expect(along, where).toBeGreaterThan(.44); expect(along, where).toBeLessThan(.80);
      expect(blade.y, where).toBeLessThan(-.99);
      for (let t = 0; t <= PICKUP_TOTAL_MS; t += 2) { batter.update(t); expect(batter.inspect().bladeTip[1], `${where} @${t}`).toBeGreaterThan(.01); }
    }
  });
  it('plants the front foot, goes up on that one leg, and holds the bat across the front of him, never wrapped', () => {
    for (const x of LINES) {
      const batter = played(x), pose = (ms: number) => { batter.update(at(ms)); return batter.inspect(); }, where = `x=${x}`;
      const planted = v(pose(PICKUP.plant).frontFoot), hit = pose(PICKUP.ball), kick = pose(PICKUP.kick), finish = pose(PICKUP.finish), land = pose(PICKUP.land);
      for (let ms = PICKUP.plant; ms <= 380; ms += 2) expect(planted.distanceTo(v(pose(ms).frontFoot)), `${where} @${ms}`).toBeLessThan(1e-6);
      // On one leg, the back boot well off the ground behind him, then down in front of the other.
      expect(kick.backFoot[1], where).toBeGreaterThan(hit.backFoot[1] + .15); expect(kick.backFoot[2], where).toBeLessThan(kick.frontFoot[2] - .3);
      expect(land.backFoot[1], where).toBeCloseTo(.08, 6); expect(land.backFoot[2], where).toBeGreaterThan(land.frontFoot[2] + .3);
      // The toe up and out to off, in front of him all the way.
      const toe = (p: typeof finish) => v(p.bladeTip).sub(batter.root.position);
      expect(finish.bladeTip[1], where).toBeGreaterThan(finish.grip[1] + .35); expect(toe(finish).x, where).toBeGreaterThan(finish.grip[0] + .4);
      for (let ms = PICKUP.flat; ms <= PICKUP.land; ms += 4) { const p = pose(ms); expect(toe(p).z, `${where} @${ms}`).toBeGreaterThan(p.hip[2] + .3); }
    }
  });
  it('keeps both hands on the handle and every limb its own length, without a jump, and comes home to his guard', () => {
    const still = new Batter(); still.prepare(1); still.update(0);
    still.swing('LEG', 0, -.14, .54, GAME.contactZ, false, false, false, false, 1); still.update(PICKUP_TOTAL_MS + 60); const guard = still.inspect();
    for (const x of LINES) for (const y of HEIGHTS) {
      const batter = played(x, y); let last = batter.inspect();
      for (let t = 1; t <= PICKUP_TOTAL_MS + 60; t++) {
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
