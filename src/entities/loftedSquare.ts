/**
 * The lofted square drive: the square drive's other way of going for six
 * (`SQUARE_SIX_ODDS`), read frame by frame from a phone clip shot from the
 * stand on the off side, the whole stroke in it.
 *
 * It is stood up in rather than lunged into. A short step, landing on the heel,
 * and the front leg braced straight on it while the hands wait by the back hip,
 * the bat up behind him. Then the hips go through first. The bat drops behind
 * his hands and swings through under them, hanging straight down at the ball
 * beside the front knee; the back foot is dragged after him on its toe, a
 * foot's length up the pitch, the knee falling in. His head and chest stay
 * back behind it all, so he leans away as the bat goes up: hands past his face
 * with the blade level at the bowler, and on over his head, both arms up, the
 * bat still pointing up and out the way the ball went, held there.
 *
 * Hit with the flat, looking out over cover; from there on the flat looks at
 * the sky and the curved back at the ground, all the way up. The clip's own
 * time from the plant on, the step hurried to the game's.
 */
import { MathUtils, Vector3 } from 'three';
import type { Fit, Pose } from './Batter';
import { across3, BLADE, crossMeeting, FULL_HEAD, ridden, strokeAt, type CrossKeys } from './pull';
import { drivenKeys } from './squareDrive';

type Point = readonly [number, number, number];
type Flowing = (keys: CrossKeys, age: number) => Pose;

/** From the swipe, in milliseconds. */
export const LOFT_SQUARE = { top: 70, plant: 100, drop: 134, impact: 165, through: 188, level: 238, over: 310, finish: 420, hold: 640, home: 1000 } as const;
export const LOFT_SQUARE_CONTACT_MS = LOFT_SQUARE.impact, LOFT_SQUARE_TOTAL_MS = LOFT_SQUARE.home;
/** The line it is drawn at, and how far in front of the crease the ball is met. */
export const LOFT_SQUARE_LINE = .42, LOFT_SQUARE_MEETS_AT = .06;

const smooth = MathUtils.smoothstep, lerp = MathUtils.lerp;
/** The face at the ball: out over cover, a little to the sky. */
const FACE: Point = [.56, .23, .80];

export function loftSquareKeys(GUARD: Pose, from: Pose, home: Pose): CrossKeys {
  const drawn: Parameters<typeof drivenKeys>[3] = [], C = LOFT_SQUARE;
  const key = (time: number, hip: Point, chest: Point, yaw: number, face: number, look: number, grip: Point, toe: Point, flat?: Point) => { drawn.push({ time, hip, chest, yaw, face, look, grip, toe, flat }); };
  // The hands wait by the back hip, the bat up behind him, while he steps.
  key(C.top, [-.02,.87,.06], [.12,1.185,.06], 1.38, .08, .10, [.46,1.03,.0], [.05,.90,-.42]);
  key(C.plant, [0,.855,.14], [.155,1.17,.10], 1.38, .14, .18, [.50,.95,.06], [.10,.76,-.64]);
  // Dropped behind the hands, and through under them.
  key(C.drop, [.01,.86,.20], [.155,1.19,.12], 1.32, .22, .28, [.53,.88,.20], [.22,-.10,-.97]);
  key(C.impact, [.01,.885,.26], [.11,1.22,.12], 1.16, .30, .34, [.53,1.03,.32], [.36,-.93,0]);
  key(C.through, [.01,.90,.29], [.085,1.25,.125], .98, .36, .30, [.50,1.17,.47], [.48,-.70,.53], [.40,.72,.58]);
  key(212, [.01,.91,.31], [.08,1.265,.125], .84, .42, .22, [.51,1.33,.50], [.46,-.30,.84], [.12,.94,.30]);
  // The blade level at the bowler past his face, and on up over his head.
  key(C.level, [.015,.917,.325], [.08,1.28,.125], .72, .46, .12, [.51,1.50,.46], [.38,.04,.92], [-.08,1,0]);
  key(268, [.02,.922,.335], [.08,1.29,.125], .66, .48, .04, [.49,1.65,.38], [.34,.25,.91], [-.10,.96,-.24]);
  key(C.over, [.02,.927,.34], [.08,1.30,.125], .62, .50, -.02, [.40,1.765,.37], [.31,.44,.84], [-.12,.88,-.42]);
  key(360, [.02,.93,.345], [.085,1.31,.125], .61, .50, -.06, [.335,1.825,.36], [.29,.57,.77], [-.14,.80,-.55]);
  key(C.finish, [.02,.932,.345], [.085,1.315,.125], .60, .50, -.07, [.30,1.845,.365], [.28,.64,.71], [-.15,.74,-.62]);
  key(C.hold, [.02,.932,.345], [.085,1.315,.125], .60, .50, -.07, [.30,1.845,.365], [.28,.64,.71], [-.15,.74,-.62]);
  // Back on to both feet, the bat stood up in front of him and let down into his guard.
  key(680, [.015,.932,.32], [.08,1.315,.12], .62, .45, -.07, [.326,1.777,.438], [.26,.845,.467], [-.03,.52,-.855]);
  key(720, [.005,.93,.24], [.07,1.30,.10], .70, .36, -.02, [.36,1.64,.50], [.24,.92,.30], [.25,.24,-.93]);
  key(785, [-.02,.915,.14], [.05,1.275,.06], .92, .22, 0, [.40,1.36,.45], [.20,.98,-.04], [.72,-.12,-.60]);
  key(850, [-.045,.93,.05], [.03,1.28,.045], 1.08, .10, 0, [.39,1.13,.36], [.28,.90,-.32], [.93,-.30,-.05]);
  key(915, [-.055,.937,0], [.015,1.28,.035], 1.20, .04, 0, [.335,.985,.23], [.37,.79,-.48], [.90,-.43,.05]);
  return drivenKeys(GUARD, from, home, drawn, C.impact, FACE, C.home);
}
/** How much further down the blade a yorker is met. */
const TOWARDS_TOE = .15;
/** To the game's own ball: the hands down for a full one, and he a little lower with them. A yorker is dug out from nearer the toe, the bat clear of the turf. */
export function loftSquareMeeting(keys: CrossKeys, ball: Vector3, flowing: Flowing): CrossKeys {
  const C = LOFT_SQUARE, under = Math.max(0, .54 - ball.y), low: Record<number, number> = { [C.plant]: .4, [C.drop]: .8, [C.impact]: 1, [C.through]: .8, 212: .5, [C.level]: .25 };
  const down = (p: Point, by: number): Point => [p[0], p[1] - by, p[2]];
  keys = keys.map(({ time, pose }) => ({ time, pose: low[time] ? { ...pose, hip: down(pose.hip, .28 * under * low[time]), chest: down(pose.chest, .50 * under * low[time]) } : pose }));
  return crossMeeting(keys, ball, C.impact, { [C.plant]: .15, [C.drop]: .5, [C.impact]: 1, [C.through]: .74, 212: .42, [C.level]: .14 }, flowing, BLADE + TOWARDS_TOE * MathUtils.clamp((.37 - ball.y) / .18, 0, 1));
}

const mixed = (from: Point, to: Point, by: number): Point => [lerp(from[0], to[0], by), lerp(from[1], to[1], by), lerp(from[2], to[2], by)];
/** The shot, `t` after the swipe: see `suplaPose`, whose shape this is. */
export function loftSquarePose(keys: CrossKeys, t: number, GUARD: Pose, flowing: Flowing,
  across: number, contact: number, duration: number): { pose: Pose; age: number; fit: Fit } {
  const { top, plant, impact, level, finish, hold, home } = LOFT_SQUARE;
  const p = strokeAt(keys, t, finish, hold, flowing);
  if (t < plant) ridden(p, keys, true, smooth(t, 0, plant));
  else if (t > 850 && t < home) ridden(p, keys, false, 1 - smooth(t, 850, home));
  // A short step, down on the heel, and the foot stays there; stepped back with him at the end.
  const step = smooth(t, 0, plant), back = smooth(t, 700, 850), planted = step - back;
  p.frontFootYaw = lerp(GUARD.yaw * .77, .70, planted);
  p.frontFoot = [lerp(-.10, .08, planted), .08 + .07 * Math.sin(Math.PI * step) + .05 * Math.sin(Math.PI * back), lerp(.27, .56, planted)];
  // The back boot turns on its toe as the hips go through and is dragged after them, then stepped back.
  const pivot = smooth(t, 85, 200) - smooth(t, 790, 930), peel = smooth(t, 90, 235) - smooth(t, 780, 930), drag = smooth(t, 105, 235) - smooth(t, 790, 930);
  p.heel = .08 * pivot + .24 * peel;
  p.backFootYaw = lerp(1.38, .80, pivot);
  const sole = (pitch: number) => .225 * Math.cos(2.4 * pitch) - .07 * Math.sin(2.4 * pitch);
  p.backFoot = [-.13 + .05 * drag + .225 * Math.sin(1.38) - sole(p.heel) * Math.sin(p.backFootYaw), .08 + .05 * Math.sin(Math.PI * smooth(t, 790, 930)),
    -.25 + .30 * drag + .225 * Math.cos(1.38) - sole(p.heel) * Math.cos(p.backFootYaw)];
  p.stride = planted;
  if (across) {
    const over = smooth(t, 0, plant) - smooth(t, 700, 900);
    p.hip = across3(p.hip, across * over); p.chest = across3(p.chest, across * over); p.grip = across3(p.grip, across * over);
    p.frontFoot = across3(p.frontFoot, across * planted); p.backFoot = across3(p.backFoot, across * drag);
  }
  const active = smooth(t, 0, top) - smooth(t, 850, 970), lead = smooth(t, 112, 160), through = smooth(t, 175, level), high = smooth(t, 225, 330) - smooth(t, hold + 20, 800);
  p.slide = -.02 * active;
  return { pose: p, fit: {
    weight: smooth(t, 0, top) - smooth(t, 850, home), wristRadius: .105 + .045 * (smooth(t, 645, 675) - smooth(t, 695, 740)), leadOpening: .16, hipYaw: lerp(p.yaw, .72, smooth(t, 95, 190) - back), headRoll: -.06, headLift: FULL_HEAD + .02,
    frontToeLift: .34 * (smooth(t, 15, 55) - smooth(t, plant - 15, plant + 25)) + .10 * (smooth(t, 260, finish) - smooth(t, hold, 720)),
    elbows: { weight: active, directions: [
      // The top elbow leads up over the hands, and both arms go up either side of his face.
      mixed(mixed(mixed([.1, -.8, .7], [0, .3, .95], lead), [-.9, .5, .6], through), [-1, .1, .6], high),
      mixed(mixed(mixed([.3, -.7, -.8], [.6, -1, -.4], lead), [1.3, -.8, .1], through), [1.3, -.6, .5], high),
    ] },
  }, age: t <= impact ? contact * t / impact : MathUtils.mapLinear(t, impact, home, contact, duration) };
}
