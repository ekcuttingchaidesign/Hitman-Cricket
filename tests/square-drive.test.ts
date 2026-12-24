import { describe, expect, it } from 'vitest';
import { Vector3 } from 'three';
import { Batter } from '../src/entities/Batter';
import { SQUARE, SQUARE_DRIVE_CONTACT_MS, SQUARE_DRIVE_TOTAL_MS, SQUARE_MEETS_AT } from '../src/entities/squareDrive';
import { BALL, BLADE } from '../src/entities/pull';
import { GAME, SQUARE_DRIVE } from '../src/config/gameplay';

const played = (x: number, y: number) => { const batter = new Batter(); batter.prepare(1); batter.update(0);
  batter.swing('COVER_LONG_OFF', 0, x, y, GAME.contactZ + SQUARE_MEETS_AT); return batter; };
/** From the edge of its width to as wide as he reaches, a length ball down to a yorker. */
const each = (check: (batter: Batter, where: string, ball: Vector3) => void) => { for (const x of [SQUARE_DRIVE.minWidth, .42, .60]) for (const y of [.54, .37, .19])
  check(played(x, y), `x=${x} y=${y}`, new Vector3(x, y, GAME.contactZ + SQUARE_MEETS_AT)); };
const down = (batter: Batter) => new Vector3(0, -1, 0).applyQuaternion(batter.bat.quaternion);

describe('the square drive off the clip', () => {
  it('takes no longer than the cover drive it shares its swipe with', () => {
    expect(SQUARE_DRIVE_TOTAL_MS).toBeLessThanOrEqual(1065);
    expect(played(.42, .54)['contactTime']).toBe(SQUARE_DRIVE_CONTACT_MS);
  });
  it('meets the ball in the middle of the blade, the toe behind the hands and off the turf', () => each((batter, where, ball) => {
    batter.update(SQUARE.impact); batter.root.updateMatrixWorld(true);
    const middle = batter.bat.localToWorld(new Vector3(0, -BLADE, BALL));
    expect(middle.distanceTo(ball), where).toBeLessThan(.03);
    expect(down(batter).z, where).toBeLessThan(-.4);
    for (let t = 0; t <= SQUARE.home; t += 4) { batter.update(t); expect(batter.inspect().bladeTip[1], `${where} @${t}`).toBeGreaterThan(-.005); }
  }));
  it('keeps his arms and legs their own length and moves without a jerk', () => each((batter, where) => {
    let last: ReturnType<Batter['inspect']> | null = null;
    for (let t = 0; t <= SQUARE.home; t += 2) {
      batter.update(t); const pose = batter.inspect();
      for (const l of pose.legLengths) expect(l[1], `${where} leg @${t}`).toBeLessThan(.4451);
      for (const l of pose.armLengths) expect(l[1], `${where} arm @${t}`).toBeLessThan(.345);
      const apart = new Vector3(...pose.hands[0]).distanceTo(new Vector3(...pose.hands[1]));
      if (t >= SQUARE.top && t <= 850) expect(apart, `${where} hands @${t}`).toBeCloseTo(.13, 4);
      if (last) for (const part of ['hands', 'elbows', 'knees'] as const) pose[part].forEach((p, i) =>
        expect(new Vector3(...p as [number, number, number]).distanceTo(new Vector3(...last![part][i] as [number, number, number])) / 2, `${where} ${part}${i} @${t}`).toBeLessThan(.018));
      last = pose;
    }
  }));
  it('never turns the bat in his hands from the ball to the hold', () => { const batter = played(.42, .54);
    let up: Vector3 | null = null, face = new Vector3();
    for (let t = SQUARE.impact; t <= SQUARE.hold; t += 5) { batter.update(t);
      const now = down(batter), looks = new Vector3(0, 0, 1).applyQuaternion(batter.bat.quaternion);
      if (up) { const spun = face.clone().applyAxisAngle(new Vector3().crossVectors(up, now).normalize(), up.angleTo(now)); expect(spun.angleTo(looks), `@${t}`).toBeLessThan(.12); }
      up = now; face = looks; } });
  it('is home in his guard at the end of it', () => { const batter = played(.42, .54), guard = new Batter(); guard.update(0);
    batter.update(SQUARE.home + 5);
    expect(new Vector3(...batter.inspect().grip).distanceTo(new Vector3(...guard.inspect().grip))).toBeLessThan(.01); });
});
