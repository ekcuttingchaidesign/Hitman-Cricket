import { describe, expect, it } from 'vitest';
import { Vector3 } from 'three';
import { Batter, CLIP_VERSION, DEFENCE_BACK_HEIGHT, DEFENCE_ODDS, defenceSwing, defenceVersionOf } from '../src/entities/Batter';
import { BLOCKED as F, BLOCKED_MEETS_AT, BLOCKED_TOTAL_MS } from '../src/entities/frontDefence';
import { STOOD as B, STOOD_MEETS_AT, STOOD_TOTAL_MS } from '../src/entities/backDefence';
import { BALL } from '../src/entities/pull';
import { GAME } from '../src/config/gameplay';
import { CLASSIC_PLAN, DeliveryGenerator, MARATHON_PLAN, SUPER10_PLAN, SURVIVE_PLAN } from '../src/game/DeliveryGenerator';
import { ballPosition } from '../src/game/DeliveryTrajectory';
import { SeededRandom } from '../src/game/SeededRandom';

const at = (batter: Batter, t: number) => { batter.update(t); batter.root.updateMatrixWorld(true); return batter.inspect(); };
describe('the two versions of the defence', () => {
  it('plays the new one seven times in ten, the same ball the same way every time', () => {
    expect(DEFENCE_ODDS).toEqual({ 1: .3, 2: .7 });
    let n = 0, second = 0;
    for (let seed = 1; seed < 200; seed++) for (let ball = 0; ball < 60; ball++) {
      const version = defenceVersionOf(seed * 7919, ball); n++; if (version === 2) second++;
      expect(defenceVersionOf(seed * 7919, ball)).toBe(version);
    }
    expect(second / n).toBeCloseTo(.7, 1);
    expect(defenceSwing(1)).toBe(2); expect(defenceSwing(2)).toBe(CLIP_VERSION);
  });
  it('picks front foot or back the same where the ball is met as at the crease', () => {
    // `Game.shoot` picks where it is met by the height at the crease, the swing picks the stroke by the height where it is met.
    for (const plan of [CLASSIC_PLAN, MARATHON_PLAN, SUPER10_PLAN, SURVIVE_PLAN]) for (let seed = 1; seed <= 20; seed++) {
      const generator = new DeliveryGenerator(new SeededRandom(seed), plan);
      for (let i = 0; i < 120; i++) {
        const ball = generator.next(i * 4000), back = ballPosition(ball, 1).y > DEFENCE_BACK_HEIGHT;
        const met = ballPosition(ball, 1 - (back ? STOOD_MEETS_AT : BLOCKED_MEETS_AT) / (GAME.releaseZ - GAME.contactZ)).y;
        expect(met > DEFENCE_BACK_HEIGHT, `${ball.style} ${met}`).toBe(back);
      }
    }
  });
});
for (const [name, clock, meets, total, heights] of [
  ['front-foot', F, BLOCKED_MEETS_AT, BLOCKED_TOTAL_MS, [.10, .35, .54]], ['back-foot', B, STOOD_MEETS_AT, STOOD_TOTAL_MS, [.81, 1.13]],
] as const) describe(`the ${name} defence off its slow-motion clip`, () => {
  const each = (check: (batter: Batter, where: string, ball: Vector3) => void) => {
    for (const x of [-.30, 0, .30]) for (const y of heights) {
      const batter = new Batter(); batter.prepare(1); batter.update(0);
      batter.swing('DEFEND', 0, x, y, GAME.contactZ + meets, false, false, false, false, CLIP_VERSION);
      check(batter, `x=${x} y=${y}`, new Vector3(x, y, GAME.contactZ + meets));
    }
  };
  it('meets the ball on the flat of a straight bat, looking down the pitch and at the turf', () => each((batter, where, ball) => {
    expect(batter['contactTime'], where).toBe(clock.impact);
    at(batter, clock.impact); const on = batter.bat.worldToLocal(ball.clone()), flat = new Vector3(0, 0, 1).applyQuaternion(batter.bat.quaternion), up = new Vector3(0, 1, 0).applyQuaternion(batter.bat.quaternion);
    expect(Math.abs(on.x), where).toBeLessThan(.05); expect(Math.abs(on.z - BALL), where).toBeLessThan(.03); expect(on.y, where).toBeLessThan(-.25); expect(on.y, where).toBeGreaterThan(-.80);
    expect(flat.z, where).toBeGreaterThan(.8); expect(flat.y, where).toBeLessThan(-.1); expect(Math.abs(up.x), where).toBeLessThan(.1);
  }));
  it('keeps the toe out of the turf, every limb its own length, and nothing jerks', () => each((batter, where) => {
    let last = batter.inspect();
    for (let t = 2; t <= total + 20; t += 2) {
      batter.update(t); const p = batter.inspect();
      expect(p.bladeTip[1], `${where} toe @${t}`).toBeGreaterThan(.02);
      for (const i of [0, 1]) {
        expect(p.armLengths[i][1], `${where} arm @${t}`).toBeLessThan(.345); expect(p.legLengths[i][1], `${where} leg @${t}`).toBeLessThan(.445);
        for (const part of ['wrists', 'elbows', 'knees'] as const) expect(new Vector3(...p[part][i]).distanceTo(new Vector3(...last[part][i])), `${where} ${part}${i} @${t}`).toBeLessThan(.04);
      }
      last = p;
    }
  }));
  it('holds it still, the top elbow above both gloves', () => each((batter, where) => {
    const a = at(batter, clock.finish + 5), b = at(batter, clock.hold - 5);
    expect(new Vector3(...a.bladeTip).distanceTo(new Vector3(...b.bladeTip)), where).toBeLessThan(.002);
    expect(b.elbows[0][1], where).toBeGreaterThan(Math.max(b.wrists[0][1], b.wrists[1][1]));
  }));
});
