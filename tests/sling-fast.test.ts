import { describe, expect, it } from 'vitest';
import { Box3, Vector3 } from 'three';
import { ACTION_MS, Bowler, SLING_ACTION_V2 } from '../src/entities/Bowler';
import { ARM_REACH, BUILD, SPINE } from '../src/entities/Cricketer';
import { SLING, SLING_LEAD } from '../src/entities/slingFast';
import { GAME } from '../src/config/gameplay';

const slinger = () => { const b = new Bowler(); b.action(SLING_ACTION_V2); return b; };
const at = (b: Bowler, ms: number) => { b.animate(ms); return b.figure.inspect(); };
const v = (p: readonly number[]) => new Vector3(p[0], p[1], p[2]);

/** A time on the clip's own clock, on the match's: he is bowled 1.2 times as fast (`hurried`). */
const clock = (ms: number) => GAME.runupMs + (ms - GAME.runupMs) / 1.2;

describe('The sling bowler\'s second action', () => {
  it('lets the ball go on the game\'s clock, off a straight arm', () => {
    const b = slinger();
    expect(SLING.release).toBe(GAME.runupMs);
    const p = at(b, SLING.release);
    expect(v(p.hands[1]).distanceTo(v(p.shoulders[1]))).toBeGreaterThan(ARM_REACH - .01);
    expect(p.hands[1][1]).toBeGreaterThan(p.shoulders[1][1] + .5);
  });

  it('carries the ball low, and turns past side-on in the air with the front arm straight up', () => {
    const b = slinger();
    const run = at(b, SLING.swing);
    expect(run.hands[1][1]).toBeLessThan(run.shoulders[1][1] - .3);
    const p = at(b, clock(640));
    // The left shoulder is round past the line to the batter: his back shows.
    expect(p.shoulders[0][2]).toBeLessThan(p.shoulders[1][2] - .3);
    expect(p.shoulders[0][0]).toBeLessThan(p.shoulders[1][0]);
    expect(p.hands[0][1]).toBeGreaterThan(p.shoulders[0][1] + .55);
  });

  it('runs in from well back, the ball low by his hip, the other arm swinging', () => {
    const b = slinger();
    b.reset(); const mark = b.root.position.z, seen = [0, 0], was = [true, true], reach: number[] = [];
    for (let t = -SLING_LEAD; t <= clock(232); t += 2) {
      const p = at(b, t);
      expect(p.hands[1][1]).toBeLessThan(p.shoulders[1][1] - .4);
      if (t > -300) reach.push(p.hands[0][2] - p.shoulders[0][2]);
      for (const i of [0, 1]) { const down = p.feet[i][1] < .075; if (down && !was[i]) seen[i]++; was[i] = down; }
    }
    expect(seen).toEqual([3, 3]);
    expect(mark - b.root.position.z).toBeGreaterThan(5);
    expect(Math.max(...reach) - Math.min(...reach)).toBeGreaterThan(.3);
  });

  it('falls well away to his left, and kicks the back leg up hip high', () => {
    const b = slinger();
    const p = at(b, SLING.release);
    expect(p.chest[0] - p.hip[0]).toBeGreaterThan(.2);
    const k = at(b, SLING.kick);
    expect(k.feet[1][1]).toBeGreaterThan(k.hip[1] - .22);
    expect(k.chest[0] - k.hip[0]).toBeGreaterThan(.2);
  });

  it('never jumps, stretches or sinks a boot in the ground', () => {
    const b = slinger(), last = at(b, -SLING_LEAD);
    let gap = 0, error = 0, lowest = Infinity;
    for (let t = -SLING_LEAD; t <= ACTION_MS; t++) {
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
    expect(gap).toBeLessThan(.037);
    expect(error).toBeLessThan(1e-6);
    expect(lowest).toBeGreaterThan(.004);
  });
});
