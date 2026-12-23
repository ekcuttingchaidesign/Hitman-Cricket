import { describe, expect, it } from 'vitest';
import { Vector3 } from 'three';
import { Batter, pullSwing, slogSwing } from '../src/entities/Batter';
import { BALL, BLADE, PULL_CLOCK, PULL_STUDY, PULL_V3_MEETS_AT } from '../src/entities/pull';
import { SLOG_STUDY, SLOG_V2_CLOCK, SLOG_V2_LINE, SLOG_V2_MEETS_AT } from '../src/entities/slog';
import { studyFinish, studyTime, studyTotal } from '../src/entities/studyClock';
import { GAME } from '../src/config/gameplay';

type P = readonly number[];
const v = (p: P) => new Vector3(p[0], p[1], p[2]);
/** Each study at the balls the game plays it to: the bouncer is one height, the spinner's ball a centimetre either side of one. */
const STUDIES = {
  pull: { clock: PULL_CLOCK, study: PULL_STUDY, z: GAME.contactZ + PULL_V3_MEETS_AT, y: [1.177], x: [-.42, -.14, 0, .14] },
  slog: { clock: SLOG_V2_CLOCK, study: SLOG_STUDY, z: GAME.contactZ + SLOG_V2_MEETS_AT, y: [.567, .578], x: [-.42, -.14, 0, .14, .42] },
};
type Name = keyof typeof STUDIES;
const played = (name: Name, x: number, y: number) => {
  const batter = new Batter(); batter.prepare(1); batter.update(0);
  batter.swing('LEG', 0, x, y, STUDIES[name].z, false, false, name === 'slog', false, 4);
  return batter;
};
const at = (batter: Batter, name: Name, ms: number) => {
  const { clock } = STUDIES[name]; let a = 0, b = studyTotal(clock);
  for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (studyTime(clock, m) < ms) a = m; else b = m; }
  batter.update(b); return batter.inspect();
};
const each = (check: (name: Name, x: number, y: number, where: string) => void) => {
  for (const name of ['pull', 'slog'] as const) for (const x of STUDIES[name].x) for (const y of STUDIES[name].y) check(name, x, y, `${name} x=${x} y=${y}`);
};

describe('Astra\'s pull and slog sweep', () => {
  it('are asked of the swing as version four, and take no longer than the strokes they are played beside', () => {
    expect([1, 2, 3].map(n => pullSwing(n as 1 | 2 | 3))).toEqual([1, 2, 4]); expect([1, 2].map(n => slogSwing(n as 1 | 2))).toEqual([1, 4]);
    expect(PULL_CLOCK.contactMs).toBe(200); expect(studyTotal(PULL_CLOCK)).toBeLessThanOrEqual(1360);
    expect(SLOG_V2_CLOCK.contactMs).toBe(240); expect(studyTotal(SLOG_V2_CLOCK)).toBeLessThanOrEqual(1340);
  });
  it('run their clocks in order, without a jolt, at the studies\' own speed from the ball to the finish', () => {
    for (const { clock } of Object.values(STUDIES)) {
      expect([0, clock.contactMs, studyFinish(clock), studyFinish(clock) + clock.holdMs, studyTotal(clock)].map(t => Math.round(studyTime(clock, t) * 1e6) / 1e6)).toEqual([clock.swipe, clock.meet, clock.finish, clock.hold, clock.home]);
      for (let t = 0; t < studyFinish(clock); t++) { const step = studyTime(clock, t + 1) - studyTime(clock, t); expect(step).toBeGreaterThan(1 - 1e-9); expect(step).toBeLessThan(1.6); }
    }
  });
  it('meet every ball in the middle of the blade, through it without a stop, the toe off the turf throughout', () => {
    each((name, x, y, where) => {
      const { clock, z } = STUDIES[name], batter = played(name, x, y);
      batter.update(clock.contactMs); batter.inspect();
      expect(batter.bat.worldToLocal(new Vector3(x, y, z)).distanceTo(new Vector3(0, -BLADE, BALL)), where).toBeLessThan(1e-3);
      for (let t = clock.contactMs - 8; t < clock.contactMs + 8; t++) {
        batter.update(t); const before = v(batter.inspect().bladeTip); batter.update(t + 1);
        expect(v(batter.inspect().bladeTip).distanceTo(before), `${where} @${t}`).toBeGreaterThan(.01);
      }
      for (let t = 0; t <= studyTotal(clock); t += 2) { batter.update(t); expect(batter.inspect().bladeTip[1], `${where} @${t}`).toBeGreaterThan(.05); }
    });
  });
  it('are the studies\' own poses, from Astra\'s rigs at the ball they meet there', () => {
    // Read off PullShot.ts and SlogSweep.ts as they were handed over: hips and chest, in tenths of a millimetre.
    const tenths = (p: P) => p.map(n => Math.round(1e4 * n) + 0);
    const pull = played('pull', 0, 1.177), slog = played('slog', SLOG_V2_LINE, .567);
    for (const [ms, hip, chest] of [[568, [-270, 8880, -620], [980, 12140, -1040]], [720, [-140, 9290, -490], [780, 12630, -1550]], [1080, [-100, 9270, -320], [510, 12690, -960]]] as const) {
      const p = at(pull, 'pull', ms); expect(tenths(p.hip), `pull ${ms}`).toEqual(hip); expect(tenths(p.chest), `pull ${ms}`).toEqual(chest);
    }
    const knee = v([.073, .109, -.074]);
    for (let ms = SLOG_STUDY.down; ms <= 1550; ms += 6) expect(v(at(slog, 'slog', ms).knees[1]).distanceTo(knee), `knee @${ms}`).toBeLessThan(1e-6);
  });
  it('stand on planted feet through the ball, wrap the bat behind the helmet and hold it there', () => {
    each((name, x, y, where) => {
      const { study } = STUDIES[name], batter = played(name, x, y), down = at(batter, name, 560), finish = at(batter, name, study.finish);
      const head = batter['head'].getWorldPosition(new Vector3());
      expect(finish.bladeTip[2], where).toBeLessThan(head.z - .2);
      expect(Math.min(...finish.hands.map(h => h[1])), where).toBeGreaterThan(finish.shoulders[0][1]);
      for (let ms = 560; ms <= 1500; ms += 5) {
        const p = at(batter, name, ms);
        expect(v(p.backToe).distanceTo(v(down.backToe)), `${where} @${ms}`).toBeLessThan(1e-6);
        if (ms > study.finish && ms < study.hold) expect(v(p.bladeTip).distanceTo(v(finish.bladeTip)), `${where} @${ms}`).toBeLessThan(1e-6);
      }
    });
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
          expect(p.cuffAim[i].socketError, where).toBeLessThan(1e-6); expect(p.cuffAim[i].flex, where).toBeLessThan(Math.PI / 2);
          for (const part of ['wrists', 'elbows', 'knees'] as const) expect(v(p[part][i]).distanceTo(v(last[part][i])), `${part}${i} ${where}`).toBeLessThan(.02);
        }
        last = p;
      }
      expect(v(last.bladeTip).distanceTo(v(guard.bladeTip)), spot).toBeLessThan(2e-3);
      expect(last.frontFoot, spot).toEqual(guard.frontFoot);
    });
  }, 30_000);
});
