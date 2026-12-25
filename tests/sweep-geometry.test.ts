import { describe, expect, it } from 'vitest';
import { Batter, CLIP_VERSION, type SwingVersion, SLOG_CLOCK, SLOG_MEETS_AT, STROKE_DURATION_MS, SWEEP_CONTACT_MS } from '../src/entities/Batter';
import { SWEPT_MEETS_AT, SWEPT_TOTAL_MS } from '../src/entities/sweep';
import { GAME } from '../src/config/gameplay';
import { MathUtils, Vector3 } from 'three';

/**
 * The shape of the slog sweep, as distinct from whether the rig holds together.
 *
 * `batter.test.ts` asks whether any limb is inside another, whether anything
 * flips, whether the blade ever passes through him. This file asks a different
 * question: does the stroke look like the shot. Two things separate a slog
 * sweep from a man kneeling and waving:
 *
 *   The front leg folds to a right angle. Thigh flat, shin upright, knee up
 *   over the ankle — he is sitting on the shot, not reaching for it with a
 *   straight leg. A straight front leg reads as a lunge.
 *
 *   The bat works in front of that foot. The whole of it: the swing happens
 *   out where he can see it, on the far side of his own front pad. A handle
 *   that ends up behind the front foot has to be somewhere, and the only place
 *   left is inside him.
 *
 * Both are measured, not eyeballed, because both were wrong by a margin no
 * screenshot made obvious: 111-143 degrees at the knee against the 90 it wants,
 * and a bat that spent the whole stroke between 0.6m and 0.9m BEHIND the front
 * foot.
 */
const clamp = (v: number) => MathUtils.clamp(v, -1, 1);

const swept = (ballX = 0) => {
  const batter = new Batter();
  batter.prepare(1); batter.update(0);
  batter.swing('LEG', 0, ballX, .48, GAME.contactZ + SLOG_MEETS_AT, false, false, true);
  return batter;
};

/** Everything about the front leg's fold, in degrees. */
export const frontLeg = (pose: ReturnType<Batter['inspect']>) => {
  const hip = new Vector3(...pose.hip), knee = new Vector3(...pose.knees[0]), foot = new Vector3(...pose.frontFoot);
  const thigh = knee.clone().sub(hip), shin = foot.clone().sub(knee);
  return {
    // Positive means the knee is above the hip.
    thighTilt: Math.asin(clamp(thigh.y / (thigh.length() || 1))) * 180 / Math.PI,
    // Zero means the shin hangs straight down from the knee.
    shinTilt: Math.acos(clamp(-shin.y / (shin.length() || 1))) * 180 / Math.PI,
    kneeAngle: hip.clone().sub(knee).angleTo(foot.clone().sub(knee)) * 180 / Math.PI,
  };
};

/**
 * How far the furthest-back part of the bat sits in front of the front foot.
 * Negative means some of the bat is behind it. The knob is the part that gets
 * there first, which is why the handle is what ends up in his ribs.
 */
export const batAheadOfFoot = (batter: Batter) => {
  const pose = batter.inspect();
  const root = batter.root.position;
  const knob = batter.bat.localToWorld(new Vector3(0, .25, 0)).z - root.z;
  const tip = new Vector3(...pose.bladeTip).z - root.z;
  const contact = new Vector3(...pose.bladeContact).z - root.z;
  return Math.min(knob, tip, contact) - pose.frontFoot[2];
};

/** Closest the handle comes to the line of his spine. */
export const handleOffSpine = (batter: Batter) => {
  const pose = batter.inspect();
  const hip = new Vector3(...pose.hip), chest = new Vector3(...pose.chest);
  const spine = chest.clone().sub(hip); const height = spine.length(); spine.normalize();
  let worst = Infinity;
  for (let up = -.13; up <= .25; up += .02) {
    const point = batter.bat.localToWorld(new Vector3(0, up, 0)).sub(batter.root.position);
    const along = MathUtils.clamp(point.clone().sub(hip).dot(spine), 0, height);
    worst = Math.min(worst, point.distanceTo(hip.clone().addScaledVector(spine, along)));
  }
  return worst;
};

describe('the shape of the slog sweep', () => {
  it('folds the front leg to a right angle over the ankle', () => {
    for (const x of [-.30, 0, .26]) {
      const batter = swept(x);
      // Measured where the shot is made and held through the hit, not at one
      // lucky frame: the leg he lands on is the leg he swings around.
      for (const time of [SWEEP_CONTACT_MS, 300, 390]) {
        batter.update(time);
        const leg = frontLeg(batter.inspect());
        const where = `x=${x} @${time}ms ${JSON.stringify(leg)}`;
        expect(leg.kneeAngle, where).toBeGreaterThan(68);
        expect(leg.kneeAngle, where).toBeLessThan(112);
        // Thigh flat: the knee neither dropped below the hip nor climbed above it.
        expect(Math.abs(leg.thighTilt), where).toBeLessThan(26);
        // Shin upright: the ankle is under the knee, not out in front of it.
        expect(leg.shinTilt, where).toBeLessThan(26);
      }
    }
  });
  it('keeps the back knee on the turf and the two feet apart', () => {
    for (const x of [-.30, 0, .26]) {
      const batter = swept(x);
      let highest = { knee: 0, at: 0 }, closest = { gap: Infinity, at: 0 };
      // From the ball to the finish. He does not get up out of a slog sweep.
      for (let time = SWEEP_CONTACT_MS; time <= 560; time += 4) {
        batter.update(time);
        const pose = batter.inspect();
        if (pose.knees[1][1] > highest.knee) highest = { knee: pose.knees[1][1], at: time };
        const gap = pose.frontFoot[0] - pose.backFoot[0];
        if (gap < closest.gap) closest = { gap, at: time };
      }
      // The back knee came off the turf and climbed to 0.213 when the back foot
      // was pinned too far behind: the hips turn a quarter of a metre forward
      // through the follow-through, the leg ran out of length, and the IK had
      // nothing left to do but straighten it. A straight rod trailing off a
      // pelvis is what "the hip is not connected to the leg" looks like.
      expect(highest.knee, `x=${x} back knee ${JSON.stringify(highest)}`).toBeLessThan(.16);
      // And the feet keep a gap across him. With the back foot tucked in line
      // behind the front one, the front leg covers the back leg completely from
      // square — no cricketer's legs do that.
      expect(closest.gap, `x=${x} foot separation ${JSON.stringify(closest)}`).toBeGreaterThan(.25);
    }
  });
  it('swings the whole bat in front of the front foot', () => {
    for (const x of [-.30, 0, .26]) {
      const batter = swept(x);
      let hit = { gap: Infinity, at: 0 }, out = { gap: Infinity, at: 0 };
      for (let time = SWEEP_CONTACT_MS; time <= 400; time += 4) {
        batter.update(time);
        const gap = batAheadOfFoot(batter);
        if (time <= SWEEP_CONTACT_MS + 40 && gap < hit.gap) hit = { gap, at: time };
        if (gap < out.gap) out = { gap, at: time };
      }
      // Through the hit, every millimetre of it is in front of the pad — knob,
      // middle and toe — which is the thing that was wrong: the version this
      // replaces had the whole bat 0.90m the wrong side of the foot at the ball
      // itself, with the handle 0.06 from the line of his own spine.
      expect(hit.gap, `x=${x} at the ball ${JSON.stringify(hit)}`).toBeGreaterThan(0);
      // Past the hit, the knob has to give a little. The bat is a 1.05m bar
      // turning about the hands, so the moment the handle lies across the
      // ball's line the knob is 0.69 behind the middle by construction;
      // demanding the whole of it stay in front for the whole follow-through
      // would mean planting the front foot 0.39m behind the ball, which is not
      // a stance anyone takes. A few centimetres of knob, while the blade is a
      // metre in front, is the shot working.
      expect(out.gap, `x=${x} through the extension ${JSON.stringify(out)}`).toBeGreaterThan(-.10);
    }
  });
  it('lifts the blade in one arc rather than dropping it and picking it up', () => {
    for (const x of [-.30, 0, .26]) {
      const batter = swept(x);
      // From the ball until the bat stands up in front of him, which is as
      // high as the toe goes: over his head it lies back and drops behind it,
      // which is the finish and not a sag.
      const tips: { y: number; at: number }[] = [];
      for (let time = SWEEP_CONTACT_MS; time <= SLOG_CLOCK.over; time += 4) {
        batter.update(time);
        tips.push({ y: new Vector3(...batter.inspect().bladeTip).y, at: time });
      }
      const top = tips.reduce((a, b) => b.y > a.y ? b : a);
      let peak = -Infinity, sag = { drop: 0, at: 0 };
      for (const { y, at } of tips.filter(t => t.at <= top.at)) {
        if (peak - y > sag.drop) sag = { drop: peak - y, at };
        peak = Math.max(peak, y);
      }
      // One movement, not two. The version this replaces sent the toe 0.24
      // BELOW the hands just after the ball, parked it there, and then hauled
      // it a metre back up for the finish — down at 430ms, up at 590ms, which
      // reads as two separate movements because it is.
      expect(sag.drop, `x=${x} toe sagging ${JSON.stringify(sag)}`).toBeLessThan(.08);
      // And it genuinely goes high, up in front of him before it goes over.
      expect(top.y - tips[0].y, `x=${x} total lift`).toBeGreaterThan(.9);
      expect(top.at, `x=${x} standing up before it goes over`).toBeGreaterThan(SLOG_CLOCK.carry);
    }
  });
  it('keeps the follow-through from dragging back behind him', () => {
    // On through towards the bowler and up the pitch in front of him: only
    // over the top of his head does the bat go back behind him, and down behind
    // it is the finish. Measured from the ball to the climb, so the guard and
    // the backlift, where the bat is behind him because that is where a bat
    // lives before a shot, are not counted, and nor is the finish.
    for (const x of [-.30, 0, .26]) {
      const batter = swept(x);
      let worst = { gap: Infinity, at: 0 };
      for (let time = SWEEP_CONTACT_MS; time <= SLOG_CLOCK.carry; time += 4) {
        batter.update(time);
        const gap = batAheadOfFoot(batter);
        if (gap < worst.gap) worst = { gap, at: time };
      }
      expect(worst.gap, `x=${x} ${JSON.stringify(worst)}`).toBeGreaterThan(-.40);
    }
  });
  it('never puts the handle inside his own chest', () => {
    for (const x of [-.30, 0, .26]) {
      const batter = swept(x);
      let worst = { gap: Infinity, at: 0 };
      for (let time = 0; time <= STROKE_DURATION_MS; time += 4) {
        batter.update(time);
        const gap = handleOffSpine(batter);
        if (gap < worst.gap) worst = { gap, at: time };
      }
      // The trunk is about .19 across and the handle .048.
      expect(worst.gap, `x=${x} ${JSON.stringify(worst)}`).toBeGreaterThan(.16);
    }
  });
});

/**
 * The orthodox sweep, which is the slog sweep as it was before the slog was
 * rebuilt from a recording, with one thing taken away.
 *
 * The brief was exact: same body, same everything, and a blade that stays at
 * the height it met the ball at instead of climbing over the shoulder. The
 * slog has since been rebuilt with a lunge and a finish over his head; the
 * orthodox sweep keeps the kneel the two shared (`KNEELING_SWEEP`) and its
 * level blade.
 */
describe('the orthodox sweep, version one', () => {
  const sweeping = (levelled: boolean, x = 0) => {
    const batter = new Batter(); batter.prepare(1); batter.update(0);
    batter.swing('LEG', 0, x, .48, GAME.contactZ + (levelled ? 0 : SLOG_MEETS_AT), false, false, !levelled, levelled);
    return batter;
  };

  it('goes down on the back knee where he stands, rather than lunging', () => {
    const guard = new Batter().inspect();
    for (const x of [-.30, 0, .26]) {
      const flat = sweeping(true, x);
      flat.update(SWEEP_CONTACT_MS);
      const pose = flat.inspect();
      expect(pose.knees[1][1], `back knee, ball ${x}`).toBeLessThan(.12);
      expect(guard.hip[1] - pose.hip[1], `hips down, ball ${x}`).toBeGreaterThan(.30);
      // Across the line, not down the pitch: that is the slog's lunge.
      expect(pose.frontFoot[2] - guard.frontFoot[2], `no lunge, ball ${x}`).toBeLessThan(.05);
    }
  });

  it('keeps the blade level where the slog sweep climbs over his head', () => {
    for (const x of [-.30, 0, .26]) {
      const slog = sweeping(false, x), flat = sweeping(true, x);
      const tip = (b: Batter) => new Vector3(...b.inspect().bladeTip).sub(b.root.position).y;
      slog.update(SWEEP_CONTACT_MS); flat.update(SWEEP_CONTACT_MS);
      const met = tip(flat), slogMet = tip(slog);
      let highFlat = -Infinity, highSlog = -Infinity;
      // Contact to the end of the follow-through.
      for (let time = SWEEP_CONTACT_MS; time <= 620; time += 4) {
        slog.update(time); flat.update(time);
        highFlat = Math.max(highFlat, tip(flat));
        highSlog = Math.max(highSlog, tip(slog));
        // Never below the ball either. Level means level, not digging.
        expect(tip(flat), `dug in at ${time}ms, ball ${x}`).toBeGreaterThan(met - .16);
      }
      // The slog climbs more than a metre out of the shot; this one stays
      // within a bat's width of the height it struck the ball at.
      expect(highSlog - slogMet, `slog climb, ball ${x}`).toBeGreaterThan(.90);
      expect(highFlat - met, `flat climb, ball ${x}`).toBeLessThan(.25);
    }
  });

  it('holds the handle level too, rather than standing the bat up', () => {
    // A blade that stays low while the handle rears up is not a level swing,
    // it is a bat pointing at the sky from a low grip. The shaft itself has to
    // stay near the horizontal.
    const flat = sweeping(true);
    for (let time = SWEEP_CONTACT_MS; time <= 620; time += 4) {
      flat.update(time);
      const pose = flat.inspect();
      const shaft = new Vector3(...pose.bladeTip).sub(new Vector3(...pose.grip)).normalize();
      expect(MathUtils.radToDeg(Math.asin(Math.abs(shaft.y))), `shaft tilt at ${time}ms`).toBeLessThan(42);
    }
  });
});
// Version two is a stroke of its own: tests/clip-strokes.test.ts.

/**
 * Getting up again, which is where the kneeling strokes went wrong.
 *
 * Which way the knees bend was decided by a flag, `kneeling`, that is set at
 * the swipe and cleared only when the next ball resets him — and for the
 * reverse scoop not even then, because it was read off the shot. So a man
 * stood back in his guard still had his knees solved as if one shin were on
 * the turf. The back leg twisted as he rose, stayed twisted through the whole
 * wait for the next ball, and then flipped straight in a single frame: sixteen
 * centimetres of knee in a sixtieth of a second, which is the glitch a player
 * saw and nothing measured, because every check here looked at the stroke and
 * none at what came after it.
 *
 * And the last of his height came up in three frames, the hips rising from .78
 * to .94 in fifty milliseconds: a hop into the guard rather than a stand.
 */
describe('getting up off the knee', () => {
  const kneelers = [
    ['slog sweep', 'LEG', 0, true, false, 2],
    ['flat sweep, version one', 'LEG', 0, false, true, 2],
    ['flat sweep, version two', 'LEG', 0, false, true, CLIP_VERSION],
    ['reverse scoop', 'REVERSE_SCOOP', .28, false, false, 2],
  ] as const;
  const played = (shot: 'LEG' | 'REVERSE_SCOOP', ballX: number, sweeping: boolean, levelled: boolean, version: SwingVersion) => {
    const batter = new Batter();
    batter.prepare(1); batter.update(0);
    batter.swing(shot, 0, ballX, .54, GAME.contactZ + (sweeping ? SLOG_MEETS_AT : version === CLIP_VERSION ? SWEPT_MEETS_AT : 0), false, false, sweeping, levelled, version);
    return batter;
  };
  const farthest = (a: number[][], b: number[][]) =>
    Math.max(...a.map((p, i) => new Vector3(...p).distanceTo(new Vector3(...b[i]))));

  for (const [name, shot, ballX, sweeping, levelled, version] of kneelers) {
    it(`${name}: stands in the guard the next ball resets him to`, () => {
      const batter = played(shot, ballX, sweeping, levelled, version);
      // Long after the stroke, waiting: nothing about it should be left.
      batter.update(STROKE_DURATION_MS + 2000);
      const waiting = batter.inspect().knees;
      // Against a man who never played it, as well as against himself: after
      // a reverse scoop the reset did not clear the bend either, so the two
      // agreed with each other and were both wrong.
      const fresh = new Batter(); fresh.update(0);
      expect(farthest(waiting, fresh.inspect().knees), 'knees against a fresh guard').toBeLessThan(.005);
      batter.reset();
      expect(farthest(waiting, batter.inspect().knees), 'knee jump at the next ball').toBeLessThan(.005);
      batter.update(0);
      expect(farthest(batter.inspect().knees, fresh.inspect().knees), 'knees in the next guard').toBeLessThan(.005);
    });

    // The reverse scoop's last stage is still fifty-five milliseconds: its arms
    // are coming round over his head as he rises, and a faster rise under them
    // breaks the rig's own limits on the arms. So only the sweeps are held to it.
    if (shot === 'REVERSE_SCOOP') continue;
    it(`${name}: stands up rather than hopping up`, () => {
      const batter = played(shot, ballX, sweeping, levelled, version);
      let previous: number[][] | null = null;
      // From the moment his hips are back above .80 to his full height. Eight
      // centimetres a frame is a brisk stand; the hop this is here for was 9.5.
      for (let time = 600; time <= (version === CLIP_VERSION ? SWEPT_TOTAL_MS : STROKE_DURATION_MS) + 32; time += 1000 / 60) {
        batter.update(time);
        const pose = batter.inspect();
        if (previous && pose.hip[1] > .80) {
          expect(farthest(pose.knees, previous), `knee travel in the frame to ${Math.round(time)}ms`).toBeLessThan(.08);
        }
        previous = pose.knees;
      }
    });
  }
});
