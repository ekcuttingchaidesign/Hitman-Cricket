import { describe, expect, it } from 'vitest';
import { Box3, Vector3 } from 'three';
import { ACTION_MS, Bowler, SPIN_ACTION_V3 } from '../src/entities/Bowler';
import { ARM_REACH, BUILD, SPINE } from '../src/entities/Cricketer';
import { LEG_SPIN } from '../src/entities/legSpin';
import { GAME } from '../src/config/gameplay';

const spinner = () => { const b = new Bowler(); b.spinner(true); b.action(SPIN_ACTION_V3); return b; };
const at = (b: Bowler, ms: number) => { b.animate(ms); return b.figure.inspect(); };
const v = (p: readonly number[]) => new Vector3(p[0], p[1], p[2]);

describe('The leg-spinner read off a clip', () => {
  it('lets the ball go on the game\'s clock, off a straight arm', () => {
    const p = at(spinner(), LEG_SPIN.release);
    expect(LEG_SPIN.release).toBe(GAME.runupMs);
    expect(v(p.hands[1]).distanceTo(v(p.shoulders[1]))).toBeGreaterThan(ARM_REACH - .01);
    expect(p.hands[1][1]).toBeGreaterThan(p.shoulders[1][1] + .5);
    expect(p.chest[0] - p.hip[0]).toBeGreaterThan(.2);
  });

  it('walks in with the ball up beside his ear and the other hand across his chest', () => {
    const p = at(spinner(), LEG_SPIN.cocked);
    expect(p.hands[1][1]).toBeGreaterThan(p.shoulders[1][1] + .15);
    expect(p.hands[1][0]).toBeLessThan(p.chest[0] - .2);
    expect(p.hands[0][1]).toBeLessThan(p.shoulders[0][1]);
    expect(p.hands[0][0]).toBeLessThan(p.chest[0]);
  });

  it('starts with both hands together at his chest, and they meet again in the hop', () => {
    const b = spinner();
    for (const ms of [0, 512]) { const p = at(b, ms); expect(v(p.hands[0]).distanceTo(v(p.hands[1]))).toBeLessThan(.27); }
    const p = at(b, LEG_SPIN.cocked);
    // The elbow out wide at the shoulder, the hand up at his cap; the other elbow down by his ribs.
    expect(p.elbows[1][1]).toBeGreaterThan(p.shoulders[1][1] - .06);
    expect(p.elbows[0][1]).toBeLessThan(p.shoulders[0][1] - .1);
  });

  it('hops, and comes down low and side-on with the front arm up', () => {
    const b = spinner(), air = at(b, 520), low = at(b, 632);
    expect(Math.min(air.feet[0][1], air.feet[1][1])).toBeGreaterThan(.1);
    expect(low.hip[1]).toBeLessThan(air.hip[1] - .12);
    expect(low.shoulders[0][2]).toBeLessThan(low.shoulders[1][2] - .25);
    expect(low.hands[0][1]).toBeGreaterThan(low.shoulders[0][1] + .35);
  });

  it('kicks the back leg up above his hips, the front arm up behind him', () => {
    const p = at(spinner(), LEG_SPIN.kick);
    expect(p.feet[1][1]).toBeGreaterThan(p.hip[1]);
    expect(p.hands[0][1]).toBeGreaterThan(p.shoulders[0][1]);
    expect(p.hands[0][2]).toBeGreaterThan(p.chest[2]);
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
