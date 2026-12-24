import { describe, expect, it } from 'vitest';
import { Quaternion, Vector3 } from 'three';
import { Batter, FLICK_ODDS, flickVersionOf } from '../src/entities/Batter';
import { WRIST as W, WRIST_CONTACT_MS, WRIST_MEETS_AT, WRIST_TOTAL_MS } from '../src/entities/wristFlick';
import { BALL, BLADE } from '../src/entities/pull';
import { GAME } from '../src/config/gameplay';
import { practiceSwitches } from '../src/game/practice';

const v = (p: readonly number[]) => new Vector3(p[0], p[1], p[2]);
const played = (x: number, y: number) => {
  const batter = new Batter(); batter.prepare(1); batter.update(0);
  batter.swing('LEG', 0, x, y, GAME.contactZ + WRIST_MEETS_AT, false, false, false, false, 4);
  return batter;
};
const each = (check: (batter: Batter, where: string, ball: Vector3) => void) => {
  for (const x of [-.42, -.14, 0]) for (const y of [.54, .37]) check(played(x, y), `x=${x} y=${y}`, new Vector3(x, y, GAME.contactZ + WRIST_MEETS_AT));
};
const flat = (batter: Batter) => new Vector3(0, 0, 1).applyQuaternion(batter.bat.quaternion);
const toe = (batter: Batter) => new Vector3(0, -1, 0).applyQuaternion(batter.bat.quaternion);

describe('the flick, version four', () => {
  it('is only played when it is asked for, and that is practice', () => {
    expect(Object.keys(FLICK_ODDS)).toEqual(['1', '2']);
    for (let seed = 1; seed < 40; seed++) for (let ball = 0; ball < 30; ball++) expect(flickVersionOf(seed * 7919, ball)).toBeLessThan(3);
    expect(practiceSwitches('?flickv=4')).toEqual(['flickv']);
    expect(played(-.14, .54)['contactTime']).toBe(WRIST_CONTACT_MS);
  });
  it('meets it out in front of the pad in the middle of the flat, the blade nearly upright and his head over it', () => each((batter, where, ball) => {
    batter.update(W.impact); batter.root.updateMatrixWorld(true); const p = batter.inspect();
    expect(batter.bat.worldToLocal(ball.clone()).distanceTo(new Vector3(0, -BLADE, BALL)), where).toBeLessThan(2e-3);
    expect(flat(batter).z, where).toBeGreaterThan(.8);
    expect(toe(batter).y, where).toBeLessThan(-.85); expect(toe(batter).z, where).toBeLessThan(0);
    expect(p.hands[0][2] - GAME.stanceZ, where).toBeGreaterThan(p.frontFoot[2] + .1);
    // Down over it, his back well on the way to level.
    expect(p.chest[2] - p.hip[2], where).toBeGreaterThan(.15);
  }));
  it('rolls the face round to leg after the ball, and ends with the bat across him, its face to the bowler', () => each((batter, where) => {
    batter.update(W.out); expect(flat(batter).x, where).toBeLessThan(-.6);
    batter.update(W.level); expect(toe(batter).z, where).toBeGreaterThan(.6);
    batter.update(W.finish); const p = batter.inspect();
    expect(flat(batter).z, where).toBeGreaterThan(.9); expect(toe(batter).x, where).toBeGreaterThan(.75);
    // The hands out in front of his face, no higher than his chin.
    for (const h of p.hands) { expect(h[2] - GAME.stanceZ, where).toBeGreaterThan(p.chest[2] + .35); expect(h[1], where).toBeLessThan(p.chest[1] + .25); }
  }));
  it('strides once and stands on it, the back foot dragged after him on its toe', () => each((batter, where) => {
    const before = batter.inspect(); batter.update(W.plant + 5); const down = batter.inspect();
    expect(down.frontFoot[2], where).toBeGreaterThan(before.frontFoot[2] + .2);
    for (let t = W.plant + 5; t < W.hold; t += 5) { batter.update(t); expect(v(batter.inspect().frontFoot).distanceTo(v(down.frontFoot)), `${where} @${t}`).toBeLessThan(.02); }
    batter.update(W.finish); const end = batter.inspect();
    expect(end.backFoot[2], where).toBeGreaterThan(before.backFoot[2] + .05);
  }));
  it('never breaks a wrist: the cuffs stay in line with the gloves as the bat goes over', () => each((batter, where) => {
    // Read by the owner as a stretched, broken wrist at 78 degrees, on a wrist held 15cm off the handle.
    for (let t = W.plant; t < 760; t += 5) {
      batter.update(t); const [top, bottom] = batter.inspect().cuffAim;
      expect(top.flex, `${where} top @${t}`).toBeLessThan(.80);
      expect(bottom.flex, `${where} bottom @${t}`).toBeLessThan(t < W.impact ? 1.36 : .80);
    }
  }));
  it('keeps every limb its own length and the bat steady in his hands, without a jerk, and comes home to his guard', () => {
    const still = new Batter(); still.update(0); const guard = still.inspect();
    each((batter, where) => {
      let last = batter.inspect(), was = batter.bat.quaternion.clone();
      const up = (q: Quaternion) => new Vector3(0, 1, 0).applyQuaternion(q);
      for (let t = 2; t <= WRIST_TOTAL_MS + 20; t += 2) {
        batter.update(t); const p = batter.inspect(), q = batter.bat.quaternion.clone();
        for (const i of [0, 1]) {
          expect(p.armLengths[i][1], `${where} arm @${t}`).toBeLessThan(.345); expect(p.legLengths[i][1], `${where} leg @${t}`).toBeLessThan(.445);
          for (const part of ['wrists', 'elbows', 'knees'] as const) expect(v(p[part][i]).distanceTo(v(last[part][i])) / 2, `${where} ${part}${i} @${t}`).toBeLessThan(.018);
        }
        const kept = new Quaternion().setFromUnitVectors(up(was), up(q)).multiply(was);
        expect(kept.angleTo(q) / 2, `${where} roll @${t}`).toBeLessThan(.035);
        expect(p.bladeTip[1], `${where} toe @${t}`).toBeGreaterThan(.03);
        last = p; was = q;
      }
      expect(v(last.bladeTip).distanceTo(v(guard.bladeTip)), where).toBeLessThan(2e-3);
    });
  }, 30_000);
});
