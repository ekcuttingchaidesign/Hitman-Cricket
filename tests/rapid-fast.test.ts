import { describe, expect, it } from 'vitest';
import { Box3, Vector3 } from 'three';
import { ACTION_MS, Bowler, EXPRESS_ACTION_V3 } from '../src/entities/Bowler';
import { ARM_REACH, BUILD, SPINE } from '../src/entities/Cricketer';
import { RAPID, RAPID_LEAD } from '../src/entities/rapidFast';
import { GAME } from '../src/config/gameplay';

const rapid = () => { const b = new Bowler(); b.action(EXPRESS_ACTION_V3); return b; };
const at = (b: Bowler, ms: number) => { b.animate(ms); return b.figure.inspect(); };
const v = (p: readonly number[]) => new Vector3(p[0], p[1], p[2]);

describe('The express bowler\'s other action', () => {
  it('lets the ball go on the game\'s clock, high, off a straight arm', () => {
    const p = at(rapid(), RAPID.release);
    expect(RAPID.release).toBe(GAME.runupMs);
    expect(v(p.hands[1]).distanceTo(v(p.shoulders[1]))).toBeGreaterThan(ARM_REACH - .01);
    expect(p.hands[1][1]).toBeGreaterThan(p.shoulders[1][1] + .5);
  });

  it('sprints in from well back, three steps on each foot, both arms pumping', () => {
    const b = rapid(), seen = [0, 0], was = [true, true], reach: number[][] = [[], []];
    b.reset(); const mark = b.root.position.z;
    for (let t = -RAPID_LEAD; t <= RAPID.leap; t += 2) {
      const p = at(b, t);
      for (const i of [0, 1]) {
        if (t > -200 && t < 260) reach[i].push(p.hands[i][2] - p.shoulders[i][2]);
        const down = p.feet[i][1] < .075; if (down && !was[i]) seen[i]++; was[i] = down;
      }
    }
    expect(seen[0]).toBeGreaterThanOrEqual(3); expect(seen[1]).toBeGreaterThanOrEqual(3);
    expect(mark - b.root.position.z).toBeGreaterThan(5);
    for (const r of reach) expect(Math.max(...r) - Math.min(...r)).toBeGreaterThan(.4);
  });

  it('takes the ball up beside his head before the leap', () => {
    const p = at(rapid(), RAPID.lift);
    expect(p.hands[1][1]).toBeGreaterThan(p.shoulders[1][1] + .3);
  });

  it('throws the front arm straight up, and then the front leg out ahead', () => {
    const b = rapid(), p = at(b, RAPID.point);
    expect(p.hands[0][1]).toBeGreaterThan(p.shoulders[0][1] + .55);
    const k = at(b, 690);
    expect(k.feet[0][1]).toBeGreaterThan(.55);
    expect(k.hip[2] - k.feet[0][2]).toBeGreaterThan(.55);
  });

  it('folds until his back is level, the front arm up behind him', () => {
    const b = rapid(), p = at(b, RAPID.fold);
    expect(p.chest[1] - p.hip[1]).toBeLessThan(.15);
    const q = at(b, RAPID.arm + 30);
    expect(q.hands[0][1]).toBeGreaterThan(q.shoulders[0][1] + .4);
  });

  it('never jumps, stretches or sinks a boot in the ground', () => {
    const b = rapid(), last = at(b, -RAPID_LEAD);
    let gap = 0, error = 0, lowest = Infinity;
    for (let t = -RAPID_LEAD; t <= ACTION_MS; t++) {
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
