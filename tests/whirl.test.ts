import { describe, expect, it } from 'vitest';
import { Vector3 } from 'three';
import { Batter, CLIP_VERSION } from '../src/entities/Batter';
import { WHIRL as W, WHIRL_CONTACT_MS, WHIRL_MEETS_AT, WHIRL_TOTAL_MS } from '../src/entities/whirl';
import { BALL } from '../src/entities/pull';
import { GAME } from '../src/config/gameplay';

const Z = GAME.contactZ + WHIRL_MEETS_AT;
const each = (check: (batter: Batter, where: string, ball: Vector3) => void) => {
  for (const x of [-.30, -.14, 0, .17]) for (const y of [.10, .19, .35]) {
    const batter = new Batter(); batter.prepare(1); batter.update(0);
    batter.swing('STRAIGHT', 0, x, y, Z, false, false, false, false, CLIP_VERSION, false, false, true);
    check(batter, `x=${x} y=${y}`, new Vector3(x, y, Z));
  }
};
const at = (batter: Batter, t: number) => { batter.update(t); batter.root.updateMatrixWorld(true); return batter.inspect(); };

describe('the helicopter off its slow-motion clip', () => {
  it('meets the ball on the flat of the face, the bat going into it flat first', () => each((batter, where, ball) => {
    expect(batter['contactTime'], where).toBe(WHIRL_CONTACT_MS);
    at(batter, WHIRL_CONTACT_MS - 4); const before = batter.bat.localToWorld(new Vector3(0, -.6, 0));
    at(batter, WHIRL_CONTACT_MS); const now = batter.bat.localToWorld(new Vector3(0, -.6, 0)), on = batter.bat.worldToLocal(ball.clone());
    expect(Math.abs(on.x), where).toBeLessThan(.05); expect(Math.abs(on.z - BALL), where).toBeLessThan(.03);
    expect(on.y, where).toBeLessThan(-.4); expect(on.y, where).toBeGreaterThan(-.80);
    expect(now.sub(before).normalize().dot(new Vector3(0, 0, 1).applyQuaternion(batter.bat.quaternion)), where).toBeGreaterThan(.6);
  }));
  it('keeps the toe out of the turf, every limb its own length, and nothing jerks', () => each((batter, where) => {
    let last = batter.inspect();
    for (let t = 2; t <= WHIRL_TOTAL_MS + 20; t += 2) {
      batter.update(t); const p = batter.inspect();
      expect(p.bladeTip[1], `${where} toe @${t}`).toBeGreaterThan(.02);
      for (const i of [0, 1]) {
        expect(p.armLengths[i][1], `${where} arm @${t}`).toBeLessThan(.345); expect(p.legLengths[i][1], `${where} leg @${t}`).toBeLessThan(.445);
        for (const part of ['wrists', 'elbows', 'knees'] as const) expect(new Vector3(...p[part][i]).distanceTo(new Vector3(...last[part][i])), `${where} ${part}${i} @${t}`).toBeLessThan(.035);
      }
      last = p;
    }
  }));
  it('stands wide, and wider after the ball', () => each((batter, where) => {
    const gap = (t: number) => { const { knees } = at(batter, t); return new Vector3(...knees[0]).distanceTo(new Vector3(...knees[1])); };
    const guard = gap(0), hit = gap(W.impact), over = gap(W.over);
    expect(hit, where).toBeGreaterThan(guard + .1); expect(over, where).toBeGreaterThan(hit);
  }));
  it('does not stop the bat between the backlift and the end of the turn', () => each((batter, where) => {
    let last = at(batter, 100).bladeTip;
    for (let t = 105; t <= 470; t += 5) { const tip = at(batter, t).bladeTip; expect(new Vector3(...tip).distanceTo(new Vector3(...last)) / 5, `${where} @${t}`).toBeGreaterThan(.006); last = tip; }
  }));
});
