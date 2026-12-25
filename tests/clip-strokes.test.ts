import { describe, expect, it } from 'vitest';
import { Quaternion, Vector3 } from 'three';
import { Batter, CLIP_VERSION } from '../src/entities/Batter';
import { HOOKED as H, HOOKED_CONTACT_MS, HOOKED_MEETS_AT, HOOKED_TOTAL_MS } from '../src/entities/hook';
import { ON as O, ON_CONTACT_MS, ON_HIGHEST, ON_LOWEST, ON_MEETS_AT, ON_TOTAL_MS } from '../src/entities/onDrive';
import { SWEPT as S, SWEPT_CONTACT_MS, SWEPT_MEETS_AT, SWEPT_TOTAL_MS } from '../src/entities/sweep';
import { BALL, BLADE } from '../src/entities/pull';
import { GAME } from '../src/config/gameplay';
import type { ShotType } from '../src/game/types';

/** The on drive, the sweep and the hook off their slow-motion clips (`CLIP_STROKES`). */
const PLAYED = {
  on: { shot: 'LONG_ON', at: ON_MEETS_AT, contact: ON_CONTACT_MS, total: ON_TOTAL_MS, hold: O.hold, xs: [-.42, -.14, .08], ys: [.62, .54, .37, .19, .14] },
  sweep: { shot: 'LEG', at: SWEPT_MEETS_AT, contact: SWEPT_CONTACT_MS, total: SWEPT_TOTAL_MS, hold: S.hold, xs: [-.41, 0, .26], ys: [.58, .567, .48] },
  hook: { shot: 'HOOK', at: HOOKED_MEETS_AT, contact: HOOKED_CONTACT_MS, total: HOOKED_TOTAL_MS, hold: H.hold, xs: [.14, .28, .42], ys: [1.134, 1.16, 1.19] },
} as const;
type Kind = keyof typeof PLAYED;
const KINDS = Object.keys(PLAYED) as Kind[];

const v = (p: readonly number[]) => new Vector3(p[0], p[1], p[2]);
const each = (kind: Kind, check: (batter: Batter, where: string, ball: Vector3) => void) => {
  const { shot, at, xs, ys } = PLAYED[kind];
  for (const x of xs) for (const y of ys) {
    const batter = new Batter(); batter.prepare(1); batter.update(0);
    batter.swing(shot as ShotType, 0, x, y, GAME.contactZ + at, false, false, false, kind === 'sweep', kind === 'hook' ? CLIP_VERSION : 2);
    check(batter, `${kind} x=${x} y=${y}`, new Vector3(x, y, GAME.contactZ + at));
  }
};
const flat = (batter: Batter) => new Vector3(0, 0, 1).applyQuaternion(batter.bat.quaternion);
const toe = (batter: Batter) => new Vector3(0, -1, 0).applyQuaternion(batter.bat.quaternion);

describe.each(KINDS)('the %s off its clip', kind => {
  const { contact, total, hold } = PLAYED[kind];
  it('meets the ball in the middle of the flat face, the bat going into it flat first', () => each(kind, (batter, where, ball) => {
    expect(batter['contactTime'], where).toBe(contact);
    const middle = (t: number) => { batter.update(t); batter.root.updateMatrixWorld(true); return batter.bat.localToWorld(new Vector3(0, -BLADE, 0)); };
    const before = middle(contact - 4), at = middle(contact);
    // A yorker is dug out lower down the on drive's blade, the toe kept out of the turf, and still on the flat of it.
    const dug = kind === 'on' && ball.y < ON_LOWEST, on = batter.bat.worldToLocal(ball.clone());
    if (dug) { expect(on.y, where).toBeLessThan(-BLADE); expect(on.y, where).toBeGreaterThan(-BLADE - .25); expect(Math.abs(on.x), where).toBeLessThan(.04); expect(Math.abs(on.z - BALL), where).toBeLessThan(.065); }
    else if (kind === 'on' && ball.y > ON_HIGHEST) { expect(on.y, where).toBeGreaterThan(-BLADE); expect(on.y, where).toBeLessThan(-BLADE + .08); expect(Math.abs(on.x), where).toBeLessThan(.02); expect(Math.abs(on.z - BALL), where).toBeLessThan(.03); }
    else expect(on.distanceTo(new Vector3(0, -BLADE, BALL)), where).toBeLessThan(2e-3);
    expect(at.sub(before).normalize().dot(flat(batter)), where).toBeGreaterThan(.6);
  }));
  it('never breaks a wrist after the ball', () => each(kind, (batter, where) => {
    // A cross bat runs on in line with the arms, as the pull's and the slog sweep's do.
    for (let t = 0; t < hold + 60; t += 5) {
      batter.update(t);
      for (const { flex, socketError } of batter.inspect().cuffAim) { expect(flex, `${where} @${t}`).toBeLessThan(t < contact || kind !== 'on' ? 1.36 : .80); expect(socketError, where).toBeLessThan(1e-6); }
    }
  }));
  it('keeps every limb its own length and the bat steady in his hands, without a jerk, and comes home to his guard', () => {
    const still = new Batter(); still.update(0); const guard = still.inspect();
    each(kind, (batter, where) => {
      let last = batter.inspect(), was = batter.bat.quaternion.clone();
      const up = (q: Quaternion) => new Vector3(0, 1, 0).applyQuaternion(q);
      for (let t = 2; t <= total + 20; t += 2) {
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

describe('what each clip shows', () => {
  it('on drive: a straight bat with its flat to the bowler until the hands are up, then the back foot walks past the front one', () => each('on', (batter, where) => {
    for (const t of [O.impact, O.through, 240]) { batter.update(t); expect(flat(batter).z, `${where} @${t}`).toBeGreaterThan(.85); expect(toe(batter).y, `${where} @${t}`).toBeLessThan(-.8); }
    batter.update(O.impact); const hit = batter.inspect(); expect(hit.backFoot[2], where).toBeLessThan(hit.frontFoot[2] - .6);
    batter.update(O.finish); const end = batter.inspect();
    expect(end.backFoot[2], where).toBeGreaterThan(end.frontFoot[2] + .1); expect(end.backFoot[0] - end.frontFoot[0], where).toBeGreaterThan(.2);
    // The bat back over the front shoulder, the hands come down to it.
    expect(toe(batter).y, where).toBeGreaterThan(.55); expect(toe(batter).z, where).toBeLessThan(-.5); expect(end.hands[0][1], where).toBeLessThan(1.55);
    // The flat up and to leg: from the bowler's end the bat is edge on, and both elbows are under the hands.
    expect(flat(batter).x, where).toBeLessThan(-.6); expect(flat(batter).y, where).toBeGreaterThan(.4); expect(Math.abs(flat(batter).z), where).toBeLessThan(.3);
    for (const i of [0, 1]) expect(end.elbows[i][1], `${where} elbow ${i}`).toBeLessThan(end.hands[i][1]);
  }));
  it('sweep: down on the back knee before the bat comes, the flat to leg at the ball and rolled over after it', () => each('sweep', (batter, where) => {
    for (const t of [S.level, S.impact, S.leg, S.finish]) { batter.update(t); expect(batter.inspect().knees[1][1], `${where} @${t}`).toBeLessThan(.16); }
    batter.update(S.impact); const p = batter.inspect(); expect(flat(batter).x, where).toBeLessThan(-.7);
    expect(p.hands[0][2], where).toBeGreaterThan(p.knees[0][2]);
    batter.update(S.leg); expect(flat(batter).y, where).toBeLessThan(-.2); expect(toe(batter).x, where).toBeLessThan(-.6);
    // Laid back over the front shoulder past the helmet, never left standing upright.
    for (const t of [S.finish, 790]) { batter.update(t); expect(toe(batter).y, `${where} @${t}`).toBeLessThan(.75); expect(toe(batter).z, `${where} @${t}`).toBeLessThan(-.6); }
  }));
  it('hook: the top elbow up level with his shoulder, the flat to the bowler, then the blow carries him to off and turns him after the ball', () => each('hook', (batter, where) => {
    batter.update(H.impact); const p = batter.inspect();
    expect(flat(batter).z, where).toBeGreaterThan(.9); expect(toe(batter).x, where).toBeGreaterThan(.7); expect(toe(batter).y, where).toBeLessThan(-.2);
    expect(p.elbows[0][1], where).toBeGreaterThan(p.hands[0][1]); expect(p.elbows[1][1], where).toBeLessThan(p.hands[1][1]);
    // Struck hard: the bat is at its fastest at the ball and does not hang after it.
    const middle = (t: number) => { batter.update(t); batter.root.updateMatrixWorld(true); return batter.bat.localToWorld(new Vector3(0, -BLADE, 0)); };
    const speed = (t: number) => middle(t - 2).distanceTo(middle(t + 2)) / 4;
    const struck = speed(H.impact); expect(struck, where).toBeGreaterThan(speed(H.impact - 30) * 1.3); expect(speed(H.impact + 15), where).toBeGreaterThan(struck * .6);
    batter.update(H.long); const end = batter.inspect(); expect(end.hands[0][0], where).toBeLessThan(end.chest[0] - .35);
    expect(toe(batter).y, where).toBeGreaterThan(.6); 
    for (const foot of ['frontFoot', 'backFoot'] as const) expect(end[foot][0] - p[foot][0], `${where} ${foot}`).toBeGreaterThan(.12);
    expect(end.chest[0] - p.chest[0], where).toBeGreaterThan(.2);
  }));
});
