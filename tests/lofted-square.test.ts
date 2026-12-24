import { describe, expect, it } from 'vitest';
import { Quaternion, Vector3 } from 'three';
import { Batter, SQUARE_SIX_ODDS, squareSixOf } from '../src/entities/Batter';
import { LOFT_SQUARE, LOFT_SQUARE_CONTACT_MS, LOFT_SQUARE_MEETS_AT, LOFT_SQUARE_TOTAL_MS } from '../src/entities/loftedSquare';
import { BALL, BLADE } from '../src/entities/pull';
import { GAME, LINE_X, SQUARE_DRIVE } from '../src/config/gameplay';
import { fitOf, gradeOf, resolveShot, squareSix } from '../src/game/ShotResolver';
import { inTheSlot, surviveBall } from '../src/game/Survive';
import { DeliveryGenerator } from '../src/game/DeliveryGenerator';
import { SeededRandom } from '../src/game/SeededRandom';
import type { ShotAttempt } from '../src/game/types';

const L = LOFT_SQUARE;
const played = (x: number, y: number) => { const batter = new Batter(); batter.prepare(1); batter.update(0);
  batter.swing('COVER_LONG_OFF', 0, x, y, GAME.contactZ + LOFT_SQUARE_MEETS_AT, false, true); return batter; };
const each = (check: (batter: Batter, where: string, ball: Vector3) => void) => { for (const x of [SQUARE_DRIVE.minWidth, .42, .60]) for (const y of [.54, .37, .19])
  check(played(x, y), `x=${x} y=${y}`, new Vector3(x, y, GAME.contactZ + LOFT_SQUARE_MEETS_AT)); };
const down = (batter: Batter) => new Vector3(0, -1, 0).applyQuaternion(batter.bat.quaternion);

describe('the lofted square drive off the clip', () => {
  it('is played on its own clock, as quick as the square drive', () => {
    expect(played(.42, .54)['contactTime']).toBe(LOFT_SQUARE_CONTACT_MS);
    expect(LOFT_SQUARE_TOTAL_MS).toBeLessThanOrEqual(1000);
  });
  it('meets the ball in the middle of a blade hanging straight down, the toe off the turf', () => each((batter, where, ball) => {
    batter.update(L.impact); batter.root.updateMatrixWorld(true);
    expect(batter.bat.localToWorld(new Vector3(0, ball.y < .3 ? -BLADE - .15 : -BLADE, BALL)).distanceTo(ball), where).toBeLessThan(.03);
    expect(down(batter).y, where).toBeLessThan(-.85);
    for (let t = 0; t <= L.home; t += 4) { batter.update(t); expect(batter.inspect().bladeTip[1], `${where} @${t}`).toBeGreaterThan(-.005); }
  }));
  it('keeps his arms and legs their own length and moves without a jerk', () => each((batter, where) => {
    let last: ReturnType<Batter['inspect']> | null = null;
    for (let t = 0; t <= L.home; t += 2) {
      batter.update(t); const pose = batter.inspect();
      for (const l of pose.legLengths) expect(l[1], `${where} leg @${t}`).toBeLessThan(.4451);
      for (const l of pose.armLengths) expect(l[1], `${where} arm @${t}`).toBeLessThan(.345);
      if (last) for (const part of ['hands', 'elbows', 'knees'] as const) pose[part].forEach((p, i) =>
        expect(new Vector3(...p as [number, number, number]).distanceTo(new Vector3(...last![part][i] as [number, number, number])) / 2, `${where} ${part}${i} @${t}`).toBeLessThan(.018));
      last = pose;
    }
  }));
  it('steps short, braces the front leg and drags the back foot after him on its toe', () => {
    const at = (t: number) => { const batter = played(.42, .54); batter.update(t); return batter.inspect(); };
    const stance = at(0), plant = at(L.plant), hit = at(L.impact), end = at(L.finish);
    const stride = plant.frontFoot[2] - stance.frontFoot[2];
    expect(stride).toBeGreaterThan(.2); expect(stride).toBeLessThan(.4);
    // The hips come up and through, and the back foot after them.
    expect(end.hip[1]).toBeGreaterThan(plant.hip[1] + .05); expect(end.hip[2]).toBeGreaterThan(hit.hip[2]);
    expect(end.backFoot[2]).toBeGreaterThan(stance.backFoot[2] + .15);
    // He leans away from it, both hands over his head.
    expect(end.chest[2]).toBeLessThan(end.hip[2] - .1);
    for (const h of end.hands) expect(h[1]).toBeGreaterThan(end.chest[1] + .4);
  });
  it('hits it with the flat, which looks at the sky from there up, the bat still pointing the way the ball went', () => each((batter, where, ball) => {
    const flat = (t: number) => { batter.update(t); return new Vector3(0, 0, 1).applyQuaternion(batter.bat.quaternion); };
    const hit = flat(L.impact); batter.root.updateMatrixWorld(true);
    expect(batter.bat.worldToLocal(ball.clone()).z, where).toBeGreaterThan(.03);
    expect(hit.x, where).toBeGreaterThan(.5); expect(hit.z, where).toBeGreaterThan(.55);
    for (let t = L.through; t <= L.hold; t += 5) { expect(flat(t).y, `${where} @${t}`).toBeGreaterThan(.6); expect(down(batter).z, `${where} @${t}`).toBeGreaterThan(.4); expect(down(batter).x, `${where} @${t}`).toBeGreaterThan(.2); }
    let last = flat(0), up = down(batter); for (let t = 2; t <= L.home; t += 2) { const now = flat(t), axis = down(batter);
      const kept = last.clone().applyQuaternion(new Quaternion().setFromUnitVectors(up, axis)); expect(kept.angleTo(now) / 2, `${where} @${t}`).toBeLessThan(.03); last = now; up = axis; }
  }));
  it('is home in his guard at the end of it', () => { const batter = played(.42, .54), guard = new Batter(); guard.update(0); batter.update(L.home + 5);
    expect(new Vector3(...batter.inspect().grip).distanceTo(new Vector3(...guard.inspect().grip))).toBeLessThan(.01); });
});

describe('which six the square drive is', () => {
  it('is half and half, the same every time it is asked', () => {
    expect(SQUARE_SIX_ODDS).toEqual({ 1: .5, 2: .5 });
    let lofted = 0; for (let ball = 0; ball < 20000; ball++) lofted += +(squareSixOf(ball * 7919, ball % 60) === 2);
    expect(lofted / 20000).toBeGreaterThan(.48); expect(lofted / 20000).toBeLessThan(.52);
    expect(squareSixOf(12345, 7)).toBe(squareSixOf(12345, 7));
  });
  it('is asked only where the score pays six, in the Blast and in a Test', () => {
    const rng = { next: () => .5 }; let sixes = 0, fours = 0, tests = 0;
    const generator = new DeliveryGenerator(new SeededRandom(3));
    for (let n = 0; n < 60; n++) for (const x of [LINE_X.OFF, LINE_X.OUTSIDE_OFF]) for (const slot of [false, true]) for (const late of [-120, -60, -30, 0, 30, 60, 120]) {
      const next = generator.next(0), delivery = { ...next, idealContactTimeMs: 1000, line: x === LINE_X.OFF ? 'OFF' as const : 'OUTSIDE_OFF' as const, baseTargetX: x, finalTargetX: x, ...(slot ? { style: 'NORMAL' as const, speedKph: 128, bounceZ: 8.3 } : {}) };
      const attempt: ShotAttempt = { shotType: 'COVER_LONG_OFF', inputTimeMs: 1000 + late };
      const blast = resolveShot(delivery, attempt, rng);
      if (blast.squared) { expect(squareSix(delivery, attempt, gradeOf(delivery, attempt))).toBe(blast.runs === 6); blast.runs === 6 ? sixes++ : fours++; }
      else expect(squareSix(delivery, attempt, gradeOf(delivery, attempt))).toBe(false);
      const test = surviveBall(delivery, attempt, rng), grade = test.timingGrade;
      if (squareSix(delivery, attempt, grade, inTheSlot(delivery, fitOf(delivery, 'COVER_LONG_OFF')))) { expect(test.runs).toBe(6); tests++; }
    }
    expect(sixes).toBeGreaterThan(0); expect(fours).toBeGreaterThan(0); expect(tests).toBeGreaterThan(0);
  });
});
