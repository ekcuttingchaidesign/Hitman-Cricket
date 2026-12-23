import { describe, expect, it } from 'vitest';
import { Vector3 } from 'three';
import { Batter } from '../src/entities/Batter';
import { REVERSE_BLADE, REVERSE_CLOCK, REVERSE_LINE, REVERSE_MEETS_AT, REVERSE_STUDY, SCOOP_CLOCK, SCOOP_LINE, SCOOP_MEETS_AT, SCOOP_STUDY, scoopClock } from '../src/entities/scoops';
import { studyFinish, studyTime, studyTotal } from '../src/entities/studyClock';
import { GAME } from '../src/config/gameplay';

type P = readonly number[];
const v = (p: P) => new Vector3(p[0], p[1], p[2]);
/** Both at every line they are played to, off a stock ball, a fuller one and a yorker. */
const STUDIES = {
  scoop: { shot: 'SCOOP', clock: SCOOP_CLOCK, z: GAME.contactZ + SCOOP_MEETS_AT, x: [-.30, -.07, .17] },
  reverse: { shot: 'REVERSE_SCOOP', clock: REVERSE_CLOCK, z: GAME.contactZ + REVERSE_MEETS_AT, x: [.05, .28, .62] },
} as const;
const HEIGHTS = [.565, .37, .18];
type Name = keyof typeof STUDIES;
const played = (name: Name, x: number, y: number) => {
  const batter = new Batter(); batter.prepare(1); batter.update(0);
  batter.swing(STUDIES[name].shot, 0, x, y, STUDIES[name].z); return batter;
};
const at = (batter: Batter, name: Name, ms: number) => {
  const { clock } = STUDIES[name]; let a = 0, b = studyTotal(clock);
  for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (studyTime(clock, m) < ms) a = m; else b = m; }
  batter.update(b); return batter.inspect();
};
const each = (check: (name: Name, x: number, y: number, where: string) => void) => {
  for (const name of ['scoop', 'reverse'] as const) for (const x of STUDIES[name].x) for (const y of HEIGHTS) check(name, x, y, `${name} x=${x} y=${y}`);
};

describe('Astra\'s scoop and reverse scoop', () => {
  it('take the ball as long after the swipe as the strokes they replaced, and are quicker over it than the drives', () => {
    expect(SCOOP_CLOCK.contactMs).toBe(150); expect(REVERSE_CLOCK.contactMs).toBe(240);
    expect(studyTotal(SCOOP_CLOCK)).toBeLessThan(1260); expect(studyTotal(REVERSE_CLOCK)).toBeLessThan(1260);
  });
  it('run their clocks in order, at the studies\' own speed from the ball to the finish, and a lower ball takes no longer', () => {
    for (const clock of [SCOOP_CLOCK, scoopClock(.37), scoopClock(.18), REVERSE_CLOCK]) {
      expect([0, clock.contactMs, studyFinish(clock), studyFinish(clock) + clock.holdMs, studyTotal(clock)].map(t => Math.round(studyTime(clock, t) * 1e6) / 1e6)).toEqual([clock.swipe, clock.meet, clock.finish, clock.hold, clock.home]);
      for (let t = 0; t < studyTotal(clock); t++) expect(studyTime(clock, t + 1)).toBeGreaterThan(studyTime(clock, t));
      for (let t = clock.contactMs; t < studyFinish(clock) - 1; t++) expect(studyTime(clock, t + 1) - studyTime(clock, t)).toBeCloseTo(1, 6);
    }
    for (const y of HEIGHTS) expect(studyTotal(scoopClock(y))).toBeCloseTo(studyTotal(SCOOP_CLOCK), 6);
  });
  it('meet every ball on the face of the blade, and keep the toe off the turf', () => {
    each((name, x, y, where) => {
      const batter = played(name, x, y), { clock, z } = STUDIES[name];
      batter.update(clock.contactMs); batter.inspect();
      const ball = batter.bat.worldToLocal(new Vector3(x, y, z));
      expect(Math.hypot(ball.x, ball.z - .059), where).toBeLessThan(3e-3);
      expect(-ball.y, where).toBeGreaterThan(REVERSE_BLADE - .01); expect(-ball.y, where).toBeLessThan(.72);
      for (let t = 0; t <= studyTotal(clock); t += 2) { batter.update(t); expect(batter.inspect().bladeTip[1], `${where} @${t}`).toBeGreaterThan(0); }
    });
  });
  it('are the studies\' own poses, from Astra\'s rigs', () => {
    // Read off ScoopShot.ts and ReverseScoop.ts as they were handed over: hips and chest.
    const scoop = played('scoop', SCOOP_LINE, .565), reverse = played('reverse', REVERSE_LINE, .565), across = v([REVERSE_LINE - .05, 0, 0]);
    { const p = at(scoop, 'scoop', 780); expect(v(p.hip).distanceTo(v([0.6090, 0.7550, -0.0180])), 'scoop 780').toBeLessThan(1e-3); expect(v(p.chest).distanceTo(v([0.5650, 1.0760, 0.1360])), 'scoop 780').toBeLessThan(1e-3); }
    { const p = at(scoop, 'scoop', 860); expect(v(p.hip).distanceTo(v([0.6628, 0.7668, -0.0265])), 'scoop 860').toBeLessThan(1e-3); expect(v(p.chest).distanceTo(v([0.6259, 1.1058, 0.0607])), 'scoop 860').toBeLessThan(1e-3); }
    { const p = at(scoop, 'scoop', 1000); expect(v(p.hip).distanceTo(v([0.7184, 0.8002, -0.0438])), 'scoop 1000').toBeLessThan(1e-3); expect(v(p.chest).distanceTo(v([0.6922, 1.1463, -0.0673])), 'scoop 1000').toBeLessThan(1e-3); }
    { const p = at(scoop, 'scoop', 1114); expect(v(p.hip).distanceTo(v([0.7280, 0.7891, -0.0600])), 'scoop 1114').toBeLessThan(1e-3); expect(v(p.chest).distanceTo(v([0.7230, 1.1311, -0.0820])), 'scoop 1114').toBeLessThan(1e-3); }
    { const p = at(reverse, 'reverse', 700); expect(v(p.hip).distanceTo(v([-0.1049, 0.5302, -0.0119]).sub(across)), 'reverse 700').toBeLessThan(1e-3); expect(v(p.chest).distanceTo(v([-0.1728, 0.8493, 0.0893]).sub(across)), 'reverse 700').toBeLessThan(1e-3); }
    { const p = at(reverse, 'reverse', 780); expect(v(p.hip).distanceTo(v([-0.1149, 0.4901, -0.0273]).sub(across)), 'reverse 780').toBeLessThan(1e-3); expect(v(p.chest).distanceTo(v([-0.1212, 0.8177, 0.0866]).sub(across)), 'reverse 780').toBeLessThan(1e-3); }
    { const p = at(reverse, 'reverse', 900); expect(v(p.hip).distanceTo(v([-0.1310, 0.5092, -0.0309]).sub(across)), 'reverse 900').toBeLessThan(1e-3); expect(v(p.chest).distanceTo(v([-0.2040, 0.8335, 0.0116]).sub(across)), 'reverse 900').toBeLessThan(1e-3); }
    { const p = at(reverse, 'reverse', 1100); expect(v(p.hip).distanceTo(v([-0.1200, 0.5152, -0.0190]).sub(across)), 'reverse 1100').toBeLessThan(1e-3); expect(v(p.chest).distanceTo(v([-0.1740, 0.8552, 0.0470]).sub(across)), 'reverse 1100').toBeLessThan(1e-3); }
  });
  it('go down on the front knee for the reverse and stay on it, both feet planted through the ball', () => {
    for (const x of STUDIES.reverse.x) for (const y of HEIGHTS) {
      const batter = played('reverse', x, y), knee = v(at(batter, 'reverse', 780).knees[0]), feet = at(batter, 'reverse', 780);
      expect(knee.y, `x=${x}`).toBeLessThan(.09);
      for (let ms = 780; ms <= 1600; ms += 5) {
        const p = at(batter, 'reverse', ms);
        expect(v(p.knees[0]).distanceTo(knee), `x=${x} y=${y} @${ms}`).toBeLessThan(.002);
        expect(v(p.backFoot).distanceTo(v(feet.backFoot)), `x=${x} y=${y} @${ms}`).toBeLessThan(1e-6);
      }
    }
  });
  it('finish as the studies do: the scoop\'s bat upright in front of him, the reverse\'s folded over, both held', () => {
    for (const [name, study] of [['scoop', SCOOP_STUDY], ['reverse', REVERSE_STUDY]] as const) for (const x of STUDIES[name].x) {
      const batter = played(name, x, .565), finish = at(batter, name, study.finish);
      expect(finish.bladeTip[1], `${name} x=${x}`).toBeGreaterThan(finish.grip[1]);
      for (let ms = study.finish + 5; ms < study.hold; ms += 10) expect(v(at(batter, name, ms).grip).distanceTo(v(finish.grip)), `${name} x=${x} @${ms}`).toBeLessThan(.09);
    }
  });
  it('keep both hands on the handle and every limb its own length, without a jump, and come home to his guard', () => {
    const still = new Batter(); still.prepare(1); still.update(0);
    still.swing('STRAIGHT', 0, 0, .54, GAME.contactZ, false, false, false, false, 1); still.update(1500); const guard = still.inspect();
    each((name, x, y, spot) => {
      const batter = played(name, x, y), end = studyTotal(STUDIES[name].clock) + 60; let last = batter.inspect();
      for (let t = 1; t <= end; t++) {
        batter.update(t); const p = batter.inspect(), where = `${spot} @${t}`;
        for (const i of [0, 1]) {
          expect(p.armLengths[i][1], where).toBeLessThan(.345); expect(p.legLengths[i][1], where).toBeLessThan(.445);
          expect(p.cuffAim[i].socketError, where).toBeLessThan(1e-6);
          for (const part of ['wrists', 'elbows', 'knees'] as const) expect(v(p[part][i]).distanceTo(v(last[part][i])), `${part}${i} ${where}`).toBeLessThan(.031);
        }
        last = p;
      }
      expect(v(last.bladeTip).distanceTo(v(guard.bladeTip)), spot).toBeLessThan(2e-3);
      expect(last.frontFoot, spot).toEqual(guard.frontFoot);
    });
  }, 30_000);
});
