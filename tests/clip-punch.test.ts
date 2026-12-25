import { describe, expect, it } from 'vitest';
import { Vector3 } from 'three';
import { Batter, CLIP_VERSION } from '../src/entities/Batter';
import { PUNCHED as C, PUNCHED_MEETS_AT, PUNCHED_TOTAL_MS } from '../src/entities/punch';
import { BALL } from '../src/entities/pull';
import { GAME } from '../src/config/gameplay';

const at = (batter: Batter, t: number) => { batter.update(t); batter.root.updateMatrixWorld(true); return batter.inspect(); };
describe('the back-foot punch off its slow-motion clip', () => {
  const each = (check: (batter: Batter, where: string, ball: Vector3) => void) => {
    for (const x of [-.08, .14, .42]) for (const y of [.81, 1.13]) {
      const batter = new Batter(); batter.prepare(1); batter.update(0);
      batter.swing('COVER_LONG_OFF', 0, x, y, GAME.contactZ + PUNCHED_MEETS_AT, false, false, false, false, CLIP_VERSION);
      check(batter, `x=${x} y=${y}`, new Vector3(x, y, GAME.contactZ + PUNCHED_MEETS_AT));
    }
  };
  it('meets the ball on the flat, the face to cover and down', () => each((batter, where, ball) => {
    expect(batter['contactTime'], where).toBe(C.impact);
    at(batter, C.impact); const on = batter.bat.worldToLocal(ball.clone()), flat = new Vector3(0, 0, 1).applyQuaternion(batter.bat.quaternion);
    expect(Math.abs(on.x), where).toBeLessThan(.05); expect(Math.abs(on.z - BALL), where).toBeLessThan(.03); expect(on.y, where).toBeLessThan(-.25); expect(on.y, where).toBeGreaterThan(-.80);
    expect(flat.z, where).toBeGreaterThan(.7); expect(flat.x, where).toBeGreaterThan(.2); expect(flat.y, where).toBeLessThan(0);
  }));
  it('brings the bat down straight from behind his hands, not round from off', () => each((batter, where) => {
    for (let t = 118; t <= C.impact; t += 2) { const p = at(batter, t), hands = (p.wrists[0][0] + p.wrists[1][0]) / 2; expect(p.bladeTip[0] - hands, `${where} @${t}`).toBeLessThan(.25); }
  }));
  it('plays it close to him, the bottom elbow down by his ribs off a length', () => each((batter, where, ball) => {
    const p = at(batter, C.impact), { grip, chest } = batter['pose'];
    expect(Math.hypot(grip[0] - chest[0], grip[2] - chest[2]), where).toBeLessThan(ball.y < 1 ? .40 : .50);
    if (ball.y < 1) expect(p.elbows[1][1], where).toBeLessThan(p.wrists[1][1]);
  }));
  it('goes back and across, then draws the front foot in to it', () => each((batter, where) => {
    const feet = (t: number) => { at(batter, t); const { frontFoot, backFoot } = batter['pose']; return [[...frontFoot], [...backFoot]]; }, guard = feet(0), hit = feet(C.impact), end = feet(C.finish);
    expect(hit[1][2], where).toBeLessThan(guard[1][2] - .15); expect(hit[1][0], where).toBeGreaterThan(guard[1][0]);
    expect(Math.hypot(end[0][0] - end[1][0], end[0][2] - end[1][2]), where).toBeLessThan(Math.hypot(hit[0][0] - hit[1][0], hit[0][2] - hit[1][2]) - .15);
  }));
  it('keeps the toe out of the turf, every limb its own length, and nothing jerks', () => each((batter, where) => {
    let last = batter.inspect();
    for (let t = 2; t <= PUNCHED_TOTAL_MS + 20; t += 2) {
      batter.update(t); const p = batter.inspect();
      expect(p.bladeTip[1], `${where} toe @${t}`).toBeGreaterThan(.02);
      for (const i of [0, 1]) {
        expect(p.armLengths[i][1], `${where} arm @${t}`).toBeLessThan(.345); expect(p.legLengths[i][1], `${where} leg @${t}`).toBeLessThan(.445);
        for (const part of ['wrists', 'elbows', 'knees'] as const) expect(new Vector3(...p[part][i]).distanceTo(new Vector3(...last[part][i])), `${where} ${part}${i} @${t}`).toBeLessThan(.04);
      }
      last = p;
    }
  }));
  it('holds it still, both gloves over his face and the top elbow above the bottom one', () => each((batter, where) => {
    const a = at(batter, C.finish + 5), b = at(batter, C.hold - 5);
    expect(new Vector3(...a.bladeTip).distanceTo(new Vector3(...b.bladeTip)), where).toBeLessThan(.002);
    expect(Math.min(b.wrists[0][1], b.wrists[1][1]), where).toBeGreaterThan(1.5); expect(b.elbows[0][1], where).toBeGreaterThan(b.elbows[1][1]);
  }));
});
