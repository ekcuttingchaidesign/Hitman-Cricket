import { describe, expect, it } from 'vitest';
import { Box3, Vector3 } from 'three';
import { ACTION_MS, Bowler, LEFT_ARM_ACTION, SEAM_ACTION } from '../src/entities/Bowler';
import { BUILD, SPINE } from '../src/entities/Cricketer';
import { seamFlight } from '../src/entities/fastBowling';
import { LEFT } from '../src/entities/leftArmFast';
import { GAME } from '../src/config/gameplay';
import { ballPosition } from '../src/game/DeliveryTrajectory';
import type { Delivery } from '../src/game/types';

function lefty() { const b = new Bowler(); b.action(LEFT_ARM_ACTION); b.reset(); return b; }
const at = (b: Bowler, ms: number) => { b.animate(ms); return b.figure.inspect(); };

/** A time on the clip's own clock, on the match's: he is bowled 1.2 times as fast (`hurried`). */
const clock = (ms: number) => GAME.runupMs + (ms - GAME.runupMs) / 1.2;

// Hands and feet are [left, right]; his left is +x in the pitch's own frame, and forward is -z.
describe('The left-arm fast bowler', () => {
  it('makes the shapes of the clip', () => {
    const b = lefty();
    const carry = at(b, LEFT.carry);       // frame 118: the ball beside his head, the other hand still low
    expect(carry.hands[0][1]).toBeGreaterThan(carry.chest[1] + .35);
    expect(carry.hands[1][1]).toBeLessThan(carry.chest[1]);
    const point = at(b, LEFT.point);       // frame 154: the right arm straight up, the ball going down
    expect(point.armReach[1]).toBeGreaterThan(.95);
    expect(point.hands[1][1]).toBeGreaterThan(point.chest[1] + .6);
    expect(point.hands[0][1]).toBeLessThan(point.chest[1]);
    const release = at(b, LEFT.release);   // frame 188: fallen away to his right, the left arm high
    expect(release.chest[0]).toBeLessThan(release.hip[0] - .15);
    expect(release.shoulders[0][1]).toBeGreaterThan(release.shoulders[1][1] + .1);
    expect(release.legReach[1]).toBeGreaterThan(.93);
    const trail = at(b, LEFT.trail);       // frame 216: folded, the right arm flung up behind
    expect(trail.hands[1][1]).toBeGreaterThan(trail.chest[1] + .5);
    expect(trail.hands[1][2]).toBeGreaterThan(trail.chest[2]);
  });

  it('holds the ball in his left hand, lets go on the clock, and gives it back to a right-armer', () => {
    expect(LEFT.release).toBe(GAME.runupMs);
    const b = lefty();
    expect(b['ball'].parent).toBe(b.figure['hands'][0]);
    b.animate(LEFT.release - 1); expect(b['ball'].visible).toBe(true);
    b.animate(LEFT.release); expect(b['ball'].visible).toBe(false);
    b.action(SEAM_ACTION);
    const plain = new Bowler(); plain.action(SEAM_ACTION);
    expect(b['ball'].parent).toBe(b.figure['hands'][1]);
    expect(at(b, 700)).toEqual(at(plain, 700));
    expect(b.figure['grips'].map(g => !!g?.visible)).toEqual([false, true]);
  });

  it('comes from the other side of the stumps, the ball going from his hand onto the same path', () => {
    const b = lefty(), right = new Bowler(); right.action(SEAM_ACTION);
    for (const round of [false, true]) {
      b.round(round); right.round(round);
      expect(Math.sign(b.releaseX())).toBe(-Math.sign(right.releaseX()));
    }
    b.round(false);
    const hand = b.releaseOrigin(), d = { baseTargetX: .1, finalTargetX: .1, bounceZ: GAME.bounceZ, rise: GAME.rise } as Delivery;
    const first = seamFlight(d, 0, hand);
    expect(hand.distanceTo(new Vector3(first.x, first.y, first.z))).toBeLessThan(1e-6);
    for (const k of [.08, .3, .6, 1]) expect(seamFlight(d, k, hand)).toEqual(ballPosition(d, k));
  });

  it('keeps his plants still and his front boot behind the line', () => {
    const b = lefty();
    for (const [i, start, end] of [[0, LEFT.back + 1, Math.floor(clock(704))], [1, LEFT.brace + 2, Math.floor(clock(920))], [0, LEFT.land + 1, Math.floor(clock(1150))]]) {
      b.animate(start);
      const shoe = b.figure['legs'][i].end, plant = shoe.getWorldPosition(new Vector3());
      if (i) expect(new Box3().setFromObject(shoe, true).min.z).toBeGreaterThan(18.7 - GAME.creaseZ);
      for (let ms = start; ms <= end; ms++) { b.animate(ms); expect(plant.distanceTo(shoe.getWorldPosition(new Vector3()))).toBeLessThan(1e-6); }
    }
  });

  it('jumps into the delivery, both boots well clear of the ground', () => {
    const b = lefty();
    const hip = (t: number) => at(b, t).hip[1], run = Math.max(...[100, 150, 200, 250, 300].map(ms => hip(clock(ms))));
    const top = Math.max(...Array.from({ length: 80 }, (_, i) => hip(clock(430 + i * 2))));
    expect(top - run).toBeGreaterThan(.18);
    const air = at(b, clock(488));
    expect(Math.min(air.feet[0][1], air.feet[1][1])).toBeGreaterThan(.35);
    let aloft = 0;
    for (let t = 470; t < 675; t++) { b.animate(t); if (new Box3().setFromObject(b.figure['legs'][0].end, true).union(new Box3().setFromObject(b.figure['legs'][1].end, true)).min.y > .04) aloft++; }
    expect(aloft).toBeGreaterThan(130 / 1.2);
    expect(aloft).toBeLessThan(190 / 1.2);
  });

  it('drops his arms to his sides as he runs off, with neither elbow stuck out', () => {
    const b = lefty();
    for (let t = 1420; t <= ACTION_MS; t += 5) {
      const p = at(b, t);
      for (const i of [0, 1]) {
        expect(p.elbows[i][1]).toBeLessThan(p.shoulders[i][1] - .15);
        expect(Math.abs(p.elbows[i][0] - p.shoulders[i][0])).toBeLessThan(.22);
      }
    }
  });

  it('runs in level, and never jumps, stretches or sinks a boot in the ground', () => {
    const b = lefty(), last = at(b, 0), heads: number[] = [];
    let gap = 0, error = 0, lowest = Infinity;
    for (let t = 0; t <= ACTION_MS; t++) {
      const p = at(b, t);
      if (t <= 470) { b.root.updateMatrixWorld(true); heads.push(b.figure['head'].getWorldPosition(new Vector3()).x); }
      error = Math.max(error, Math.abs(new Vector3(...p.chest).distanceTo(new Vector3(...p.hip)) - SPINE));
      for (const i of [0, 1]) {
        const [u, l] = p.armLengths[i], [th, sh] = p.legLengths[i];
        error = Math.max(error, Math.abs(u - BUILD.upperArm), Math.abs(l - BUILD.foreArm), Math.abs(th - BUILD.thigh), Math.abs(sh - BUILD.shin));
        for (const k of ['hands', 'feet', 'knees', 'elbows'] as const) {
          gap = Math.max(gap, new Vector3(...p[k][i]).distanceTo(new Vector3(...last[k][i])));
          last[k][i] = p[k][i];
        }
        lowest = Math.min(lowest, new Box3().setFromObject(b.figure['legs'][i].end, true).min.y);
      }
    }
    expect(Math.max(...heads) - Math.min(...heads)).toBeLessThan(.02);
    expect(gap).toBeLessThan(.036);
    expect(error).toBeLessThan(1e-6);
    expect(lowest).toBeGreaterThan(.004);
  });
});
