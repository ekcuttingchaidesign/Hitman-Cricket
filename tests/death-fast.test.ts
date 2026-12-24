import { describe, expect, it } from 'vitest';
import { Box3, Vector3 } from 'three';
import { ACTION_MS, Bowler, DEATH_ACTION, DEATH_ACTION_V2, SEAM_ACTION } from '../src/entities/Bowler';
import { ARM_REACH, BUILD, SPINE } from '../src/entities/Cricketer';
import { DEATH, DEATH_LEAD } from '../src/entities/deathFast';
import { GAME } from '../src/config/gameplay';

const bowler = () => { const b = new Bowler(); b.action(DEATH_ACTION_V2); return b; };
const at = (b: Bowler, ms: number) => { b.animate(ms); return b.figure.inspect(); };
const v = (p: readonly number[]) => new Vector3(p[0], p[1], p[2]);

/** A time on the clip's own clock, on the match's: he is bowled 1.25 times as fast (`hurried`). */
const clock = (ms: number) => GAME.runupMs + (ms - GAME.runupMs) / 1.25;

describe('The death bowler, read off two clips', () => {
  it('lets the ball go on the game\'s clock, off a straight arm', () => {
    const p = at(bowler(), DEATH.release);
    expect(DEATH.release).toBe(GAME.runupMs);
    expect(v(p.hands[1]).distanceTo(v(p.shoulders[1]))).toBeGreaterThan(ARM_REACH - .01);
    expect(p.hands[1][1]).toBeGreaterThan(p.shoulders[1][1] + .5);
    expect(p.chest[0] - p.hip[0]).toBeGreaterThan(.2);
  });

  it('brings the bowling arm out and down after the ball without a jerk', () => {
    const b = bowler();
    const arm = (ms: number) => { const p = at(b, ms); return v(p.hands[1]).sub(v(p.shoulders[1])); };
    for (let ms = clock(1240); ms <= 1690; ms += 5) {
      const now = arm(ms), change = arm(ms + 10).add(arm(ms - 10)).addScaledVector(now, -2);
      expect(change.length(), `${ms} ms`).toBeLessThan(.014 * 1.25 * 1.25);
    }
    // Held out at the side, not folded up behind him.
    for (const ms of [1400, 1450, 1500].map(clock)) expect(arm(ms).length()).toBeGreaterThan(ARM_REACH * .85);
  });

  it('sets off before the run-up clock, running with the ball in both hands, and the fast bowler does not', () => {
    const b = bowler();
    expect(b.lead).toBe(DEATH_LEAD);
    b.reset(); const mark = b.root.position.z, seen = [0, 0], was = [true, true];
    for (let t = -DEATH_LEAD; t <= clock(0); t += 4) {
      const p = at(b, t);
      expect(v(p.hands[0]).distanceTo(v(p.hands[1]))).toBeLessThan(.26);
      for (const i of [0, 1]) { const down = p.feet[i][1] < .075; if (down && !was[i]) seen[i]++; was[i] = down; }
    }
    expect(seen).toEqual([2, 2]);
    expect(mark - b.root.position.z).toBeGreaterThan(1.4);
    for (const style of [SEAM_ACTION, DEATH_ACTION]) { b.action(style); expect(b.lead).toBe(0); }
  });

  it('swings the ball out wide and up over his head before the leap, straight, the other arm straight at the batter', () => {
    const b = bowler(), out = at(b, DEATH.swing), up = at(b, DEATH.high);
    expect(out.hands[1][0]).toBeLessThan(out.shoulders[1][0] - .45);
    expect(Math.abs(out.hands[1][1] - out.shoulders[1][1])).toBeLessThan(.2);
    expect(up.hands[1][1]).toBeGreaterThan(up.shoulders[1][1] + .4);
    for (const p of [out, up]) expect(v(p.hands[1]).distanceTo(v(p.shoulders[1]))).toBeGreaterThan(ARM_REACH * .95);
    // The other arm out straight at the batter, and held there through the leap.
    for (const ms of [clock(300), DEATH.high, DEATH.hop, clock(500)]) {
      const p = at(b, ms), arm = v(p.hands[0]).sub(v(p.shoulders[0]));
      expect(arm.length()).toBeGreaterThan(ARM_REACH * .95);
      expect(arm.normalize().z).toBeLessThan(-.95);
    }
  });

  it('takes the ball once right round, always forward, from over his head to the release', () => {
    const b = bowler();
    let last = 0, turned = 0, back = 0;
    for (let t = DEATH.back; t <= DEATH.release; t++) {
      const p = at(b, t), a = Math.atan2(-(p.hands[1][2] - p.shoulders[1][2]), p.hands[1][1] - p.shoulders[1][1]);
      if (t > DEATH.back) { const d = Math.atan2(Math.sin(a - last), Math.cos(a - last)); turned += d; back = Math.min(back, d); }
      last = a;
    }
    expect(turned).toBeGreaterThan(2 * Math.PI * .95);
    expect(back).toBeGreaterThan(-.01);
  });

  it('leaps, stays open to the batter at the back foot, and lifts the front leg high in front', () => {
    const b = bowler(), air = at(b, clock(470)), land = at(b, DEATH.back), kick = at(b, DEATH.kick);
    expect(Math.min(air.feet[0][1], air.feet[1][1])).toBeGreaterThan(.1);
    expect(Math.abs(land.shoulders[0][2] - land.shoulders[1][2])).toBeLessThan(.2);
    expect(kick.feet[0][1]).toBeGreaterThan(.5);
    expect(kick.feet[0][2]).toBeLessThan(kick.hip[2] - .4);
    expect(kick.hands[0][1]).toBeGreaterThan(kick.shoulders[0][1] + .45);
  });

  it('folds right over, the back leg and the front arm up behind him', () => {
    const p = at(bowler(), DEATH.arm);
    expect(p.chest[1] - p.hip[1]).toBeLessThan(.35);
    expect(p.feet[1][1]).toBeGreaterThan(.6);
    expect(p.hands[0][1]).toBeGreaterThan(p.shoulders[0][1] + .35);
  });

  it('never jumps, stretches or sinks a boot in the ground', () => {
    const b = bowler(), last = at(b, -DEATH_LEAD);
    let gap = 0, error = 0, lowest = Infinity;
    for (let t = -DEATH_LEAD; t <= ACTION_MS; t++) {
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
