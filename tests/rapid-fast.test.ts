import { describe, expect, it } from 'vitest';
import { Box3, Quaternion, Vector3 } from 'three';
import { ACTION_MS, Bowler, EXPRESS_ACTION_V3 } from '../src/entities/Bowler';
import { ARM_REACH, BUILD, SPINE } from '../src/entities/Cricketer';
import { RAPID, RAPID_LEAD } from '../src/entities/rapidFast';
import { GAME } from '../src/config/gameplay';
import { DeliveryGenerator, MARATHON_PLAN, SUPER10_PLAN, knockoutPlan, type BowlingPlan } from '../src/game/DeliveryGenerator';
import { SeededRandom } from '../src/game/SeededRandom';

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

  it('leaps high off a driven knee, his hands together by his chin', () => {
    const b = rapid(), off = at(b, RAPID.leap - 20);
    expect(off.knees[1][1]).toBeGreaterThan(off.hip[1] - .2);
    expect(v(off.hands[0]).distanceTo(v(off.hands[1]))).toBeLessThan(.4);
    const p = at(b, (RAPID.leap + RAPID.back) / 2 - 20);
    expect(p.hip[1]).toBeGreaterThan(1.15);
    for (const f of p.feet) expect(f[1]).toBeGreaterThan(.5);
    let air = 0;
    for (let t: number = RAPID.leap - 40; t < RAPID.back; t++) if (at(b, t).feet.every(f => f[1] > .2)) air++;
    expect(air).toBeGreaterThan(150);
  });

  it('comes down with the front arm near straight, and never rolls it about itself', () => {
    const b = rapid();
    let dir: Vector3 | undefined, side: Vector3 | undefined, roll = 0;
    for (let t: number = RAPID.leap; t <= 1500; t += 10) {
      const p = at(b, t), s = v(p.shoulders[0]), u = v(p.elbows[0]).sub(s), d = v(p.hands[0]).sub(s);
      if (t > 650 && t < 850) expect(d.length()).toBeGreaterThan(ARM_REACH * .9);
      d.normalize();
      const n = u.addScaledVector(d, -u.dot(d));
      if (n.length() < .03) { dir = side = undefined; continue; }
      n.normalize();
      if (dir && side) roll = Math.max(roll, side.applyQuaternion(new Quaternion().setFromUnitVectors(dir, d)).angleTo(n));
      dir = d; side = n;
    }
    expect(roll * 57.3).toBeLessThan(4);
  });

  it('throws the front arm straight up, and then the front leg out ahead', () => {
    const b = rapid(), p = at(b, RAPID.point);
    expect(p.hands[0][1]).toBeGreaterThan(p.shoulders[0][1] + .55);
    const k = at(b, 690);
    expect(k.feet[0][1]).toBeGreaterThan(.55);
    expect(k.hip[2] - k.feet[0][2]).toBeGreaterThan(.55);
  });

  it('keeps the front knee on top of that leg, never fallen out sideways', () => {
    const b = rapid();
    for (let t: number = RAPID.back; t <= RAPID.release; t += 2) {
      const p = at(b, t), [hip, knee, foot] = [p.hip, p.knees[0], p.feet[0]];
      expect(Math.abs(knee[0] - (hip[0] + foot[0]) / 2 - .05)).toBeLessThan(.1);
      const along = (hip[2] - knee[2]) / (hip[2] - foot[2]);
      if (t > 655 && t < 740) expect(knee[1]).toBeGreaterThan(hip[1] + (foot[1] - hip[1]) * along);
    }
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

describe('The sling bowler\'s overs, between his two actions', () => {
  const shared = (seed: number, plan: BowlingPlan, overs: number) => {
    const balls = new DeliveryGenerator(new SeededRandom(seed), plan);
    return Array.from({ length: overs }, (_, over) => over).filter(over => balls.overKind(over) === 'EXPRESS').map(over => balls.slingVersion(over, seed));
  };
  it('gives one of Super10\'s two to each', () => {
    for (let seed = 1; seed <= 40; seed++) expect(shared(seed, SUPER10_PLAN, 10)).toEqual([1, 2]);
  });
  it('goes turn about in a Marathon', () => {
    for (let seed = 1; seed <= 40; seed++) {
      const all = shared(seed, MARATHON_PLAN, MARATHON_PLAN.blocks!.ofOvers);
      expect(all.length).toBeGreaterThan(3);
      all.forEach((v, i) => expect(v).toBe(i % 2 ? 2 : 1));
    }
  });
  it('tosses for Super Knockout\'s one, about half each', () => {
    const drawn = Array.from({ length: 400 }, (_, i) => shared(i * 7919 + 3, knockoutPlan(false, i), 5));
    expect(drawn.every(d => d.length === 1)).toBe(true);
    const second = drawn.filter(d => d[0] === 2).length;
    expect(second).toBeGreaterThan(150); expect(second).toBeLessThan(250);
  });
});
