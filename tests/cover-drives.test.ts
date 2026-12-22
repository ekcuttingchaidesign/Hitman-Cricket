import { describe, expect, it } from 'vitest';
import { Vector3 } from 'three';
import { Batter, COVER_DRIVE_MEETS_AT, COVER_ODDS } from '../src/entities/Batter';
import { COVER, COVER_BALL, COVER_CONTACT_MS, COVER_FINISH_MS, COVER_HOLD_MS, COVER_MEETS_AT, COVER_TOTAL_MS, coverTime } from '../src/entities/cover';
import { GAME } from '../src/config/gameplay';

type P = readonly number[];
const v = (p: P) => new Vector3(p[0], p[1], p[2]);
/** The heights the game's balls are at where he meets them, from the fuller one to a leg-spinner's, and the study's own; and the lines it is driven from. */
const HEIGHTS = [.368, COVER_BALL.y, .553, .568], LINES = [-.14, 0, .14, .29];
const VERSIONS = [2, 4] as const;
const played = (version: 2 | 4, x = .14, y = .553) => {
  const batter = new Batter(); batter.prepare(1); batter.update(0);
  batter.swing('COVER_LONG_OFF', 0, x, y, GAME.contactZ + COVER_MEETS_AT, false, false, false, false, version);
  return batter;
};
/** When a moment of the studies' own clock comes after the swipe, to a hair. */
const real = (ms: number) => { let a = 0, b = COVER_TOTAL_MS; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (coverTime(m) < ms) a = m; else b = m; } return b; };
/** The pose at a moment of the studies' own clock. */
const at = (batter: Batter, ms: number) => { batter.update(real(ms)); return batter.inspect(); };
const each = (check: (version: 2 | 4, x: number, y: number, where: string) => void) => {
  for (const version of VERSIONS) for (const x of LINES) for (const y of HEIGHTS) check(version, x, y, `v${version} x=${x} y=${y}`);
};

describe('the cover drive, versions two and four', () => {
  it('are three in ten and one in four, met where the other versions are not', () => {
    expect(COVER_ODDS).toEqual({ 1: .4, 2: .3, 3: .05, 4: .25 });
    for (const version of VERSIONS) expect(COVER_DRIVE_MEETS_AT[version]).toBe(COVER_MEETS_AT);
  });
  it('run the studies\' clock quicker, in order and without a jolt, at their own speed from the ball to the finish', () => {
    expect([0, COVER_CONTACT_MS, COVER_FINISH_MS, COVER_FINISH_MS + COVER_HOLD_MS, COVER_TOTAL_MS].map(coverTime)).toEqual([COVER.swipe, COVER.impact, COVER.finish, COVER.hold, COVER.home]);
    for (let t = 0; t < COVER_FINISH_MS; t++) {
      const step = coverTime(t + 1) - coverTime(t);
      expect(step, `@${t}`).toBeGreaterThan(1 - 1e-9); expect(step, `@${t}`).toBeLessThan(2);
    }
    expect(coverTime(COVER_CONTACT_MS) - coverTime(COVER_CONTACT_MS - 1)).toBeCloseTo(1, 1);
  });
  it('meet every ball on the blade, with the toe off the turf from end to end', () => {
    each((version, x, y, where) => {
      const batter = played(version, x, y); batter.update(COVER_CONTACT_MS); const hit = batter.inspect();
      const grip = v(hit.grip).add(batter.root.position), blade = v(hit.bladeTip).sub(grip).normalize();
      // The ball's middle, its own radius and half the blade in front of the blade's.
      const ball = new Vector3(x, y, GAME.contactZ + COVER_MEETS_AT).sub(grip), along = ball.dot(blade);
      expect(ball.addScaledVector(blade, -along).length(), where).toBeCloseTo(.058, 6);
      expect(along, where).toBeGreaterThan(.40); expect(along, where).toBeLessThan(.80);
      for (let t = 0; t <= COVER_TOTAL_MS; t += 2) { batter.update(t); expect(batter.inspect().bladeTip[1], `${where} @${t}`).toBeGreaterThan(.01); }
    });
  });
  it('drive off planted feet, through the ball without a stop, and hold the finish', () => {
    each((version, x, y, where) => {
      const batter = played(version, x, y), planted = at(batter, COVER.plant), finish = at(batter, COVER.finish);
      for (let ms = COVER.plant; ms <= COVER.hold; ms += 4) {
        const p = at(batter, ms);
        expect(v(p.frontFoot).distanceTo(v(planted.frontFoot)), `${where} @${ms}`).toBeLessThan(1e-6);
        expect(v(p.backToe).distanceTo(v(planted.backToe)), `${where} @${ms}`).toBeLessThan(1e-6);
        if (ms > COVER.finish) for (const part of ['bladeTip', 'grip', 'hip', 'chest'] as const) expect(v(p[part]).distanceTo(v(finish[part])), `${part} ${where} @${ms}`).toBeLessThan(1e-6);
      }
      for (let ms = COVER.impact - 8; ms <= COVER.impact + 8; ms++) expect(at(batter, ms + 1).bladeTip[2] - at(batter, ms).bladeTip[2], `${where} @${ms}`).toBeGreaterThan(.006);
    });
  });
  it('finish as they were filmed: two high above the helmet, four lower over a longer stride, the blade hanging under the elbow', () => {
    for (const x of LINES) {
      const two = played(2, x), four = played(4, x), high = at(two, COVER.finish), low = at(four, COVER.finish);
      expect(high.grip[1]).toBeGreaterThan(two['head'].position.y);
      expect(high.grip[1] - low.grip[1]).toBeGreaterThan(.2);
      expect(low.frontFoot[2] - high.frontFoot[2]).toBeGreaterThan(.1);
      expect(high.knees[1][1] - low.knees[1][1]).toBeGreaterThan(.04);
      expect(Math.abs(low.batUp[0])).toBeLessThan(.05); expect(low.batUp[1]).toBeGreaterThan(.7);
      expect(low.elbows[0][1]).toBeGreaterThan(Math.max(...low.hands.map(h => h[1])) + .02);
    }
  });
  it('are the studies\' own poses from the plant on, at the ball they were drawn at', () => {
    // Version four as Astra's own test locks it: the hands in millimetres and the handle in thousandths.
    const batter = played(4, COVER_BALL.x, COVER_BALL.y), mm = (p: P) => p.map(n => Math.round(1000 * n) + 0);
    expect([339, 402, 450, 487, 535, 615, 725, 1225].map(ms => { const p = at(batter, ms); return mm([...p.grip, ...v(p.batUp).normalize().toArray()]); })).toEqual([
      [494, 905, 219, -278, -17, 960], [519, 878, 322, -50, 571, 819], [574, 919, 640, -125, 963, 238], [609, 1006, 703, -194, 981, 4],
      [626, 1150, 819, -218, 953, -212], [659, 1289, 783, -298, 865, -403], [652, 1360, 695, -30, 714, -700], [652, 1360, 695, -30, 714, -700],
    ]);
    expect(at(batter, COVER.finish).elbows.map(mm)).toEqual([[232, 1438, 481], [505, 961, 533]]);
  });
  it('keep both hands on the handle and every limb its own length, without a jump, and come home to his guard', () => {
    const still = new Batter(); still.prepare(1); still.update(0);
    still.swing('STRAIGHT', 0, 0, .54, GAME.contactZ, false, false, false, false, 1); still.update(COVER_TOTAL_MS + 60); const guard = still.inspect();
    each((version, x, y, spot) => {
      const batter = played(version, x, y); let last = batter.inspect();
      for (let t = 1; t <= COVER_TOTAL_MS + 60; t++) {
        batter.update(t); const p = batter.inspect(), where = `${spot} @${t}`;
        for (const i of [0, 1]) {
          expect(p.armLengths[i][1], where).toBeLessThan(.345); expect(p.legLengths[i][1], where).toBeLessThan(.445);
          expect(p.cuffAim[i].socketError, where).toBeLessThan(1e-6); expect(p.cuffAim[i].flex, where).toBeLessThan(Math.PI / 2);
          for (const part of ['wrists', 'elbows', 'knees'] as const) expect(v(p[part][i]).distanceTo(v(last[part][i])), `${part}${i} ${where}`).toBeLessThan(.024);
        }
        last = p;
      }
      expect(v(last.bladeTip).distanceTo(v(guard.bladeTip)), spot).toBeLessThan(2e-3);
      expect(last.frontFoot, spot).toEqual(guard.frontFoot);
    });
  }, 30_000);
});
