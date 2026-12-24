import { describe, expect, it } from 'vitest';
import { Box3, Vector3 } from 'three';
import { ACTION_MS, Bowler, SPIN_ACTION_V4 } from '../src/entities/Bowler';
import { ARM_REACH, BUILD, SPINE } from '../src/entities/Cricketer';
import { OFF_SPIN } from '../src/entities/offSpin';
import { GAME } from '../src/config/gameplay';

const spinner = () => { const b = new Bowler(); b.spinner(true); b.action(SPIN_ACTION_V4); return b; };
const at = (b: Bowler, ms: number) => { b.animate(ms); return b.figure.inspect(); };
const v = (p: readonly number[]) => new Vector3(p[0], p[1], p[2]);

describe('The off-spinner read off a clip', () => {
  it('lets the ball go on the game\'s clock, off a straight arm', () => {
    const p = at(spinner(), OFF_SPIN.release);
    expect(OFF_SPIN.release).toBe(GAME.runupMs);
    expect(v(p.hands[1]).distanceTo(v(p.shoulders[1]))).toBeGreaterThan(ARM_REACH - .01);
    expect(p.hands[1][1]).toBeGreaterThan(p.shoulders[1][1] + .5);
    expect(p.chest[0] - p.hip[0]).toBeGreaterThan(.2);
  });

  it('brings both hands up by his face, the right elbow high and the right knee out to the side', () => {
    const p = at(spinner(), OFF_SPIN.cocked);
    for (const i of [0, 1]) expect(p.hands[i][1]).toBeGreaterThan(p.shoulders[i][1] - .05);
    expect(v(p.hands[0]).distanceTo(v(p.hands[1]))).toBeLessThan(.3);
    expect(p.elbows[1][1]).toBeGreaterThan(p.shoulders[1][1]);
    expect(p.feet[1][1]).toBeGreaterThan(p.feet[0][1] + .35);
    expect(p.knees[1][0]).toBeLessThan(p.hip[0] - .15);
  });

  it('hops, then turns past side-on with the front arm up and the front leg swung out', () => {
    const b = spinner(), air = at(b, 480), p = at(b, OFF_SPIN.point);
    expect(Math.min(air.feet[0][1], air.feet[1][1])).toBeGreaterThan(.1);
    expect(p.shoulders[0][2]).toBeLessThan(p.shoulders[1][2] - .25);
    expect(p.hands[0][1]).toBeGreaterThan(p.shoulders[0][1] + .35);
    expect(p.hands[1][1]).toBeLessThan(p.shoulders[1][1] - .3);
    expect(p.feet[0][1]).toBeGreaterThan(.3);
    expect(p.feet[0][0]).toBeLessThan(p.hip[0] - .2);
  });

  it('swings right round after the ball, his bowling shoulder leading and the front arm up behind', () => {
    const p = at(spinner(), OFF_SPIN.turned);
    expect(p.shoulders[1][2]).toBeLessThan(p.shoulders[0][2] - .2);
    expect(p.hands[1][0]).toBeGreaterThan(p.chest[0]);
    expect(p.hands[0][1]).toBeGreaterThan(p.shoulders[0][1]);
    expect(p.feet[1][2]).toBeLessThan(p.feet[0][2]);
  });

  it('never jumps, stretches or sinks a boot in the ground', () => {
    const b = spinner(), last = at(b, 0);
    let gap = 0, error = 0, lowest = Infinity;
    for (let t = 0; t <= ACTION_MS; t++) {
      const p = at(b, t);
      error = Math.max(error, Math.abs(v(p.chest).distanceTo(v(p.hip)) - SPINE));
      for (const i of [0, 1]) {
        const [u, l] = p.armLengths[i], [th, sh] = p.legLengths[i];
        error = Math.max(error, Math.abs(u - BUILD.upperArm), Math.abs(l - BUILD.foreArm), Math.abs(th - BUILD.thigh), Math.abs(sh - BUILD.shin));
        for (const k of ['hands', 'feet', 'knees', 'elbows'] as const) {
          gap = Math.max(gap, v(p[k][i]).distanceTo(v(last[k][i])));
          last[k][i] = p[k][i];
        }
        lowest = Math.min(lowest, new Box3().setFromObject(b.figure['legs'][i].end, true).min.y);
      }
    }
    expect(gap).toBeLessThan(.032);
    expect(error).toBeLessThan(1e-6);
    expect(lowest).toBeGreaterThan(.004);
  });
});
