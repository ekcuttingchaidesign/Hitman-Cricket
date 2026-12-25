/**
 * The back-foot punch's version two, read frame by frame from a slow motion net
 * clip that has it several times, from the bowler's end and from behind the
 * stumps.
 *
 * The back foot goes back and across as the bat is stood straight up by his back
 * shoulder, the front foot left wide of him to leg. The bat drops behind his
 * hands and comes down straight on to the ball in front of his back hip, the
 * hands ahead; then he drives up tall off the back foot, the toe swinging out
 * towards cover as the hands go up past his face to stop just over the helmet,
 * the top elbow highest of all and the blade hanging out to off from them. The
 * front foot is drawn back towards the other, up on its toe, and he holds it.
 *
 * Handed what it needs of `Batter.ts`, as `pull.ts` is.
 */
import { MathUtils, Vector3 } from 'three';
import type { Fit, Pose } from './Batter';
import { across3, crossMeeting, FULL_HEAD, ridden, strokeAt, elbowsAt, type CrossKeys, type ElbowKeys } from './pull';
import { drivenKeys } from './squareDrive';

type Point = readonly [number, number, number];
type Flowing = (keys: CrossKeys, age: number) => Pose;

/** From the swipe, in milliseconds. */
export const PUNCHED = { load: 62, top: 96, level: 138, down: 158, impact: 175, through: 208, high: 262, finish: 345, hold: 590, home: 1040 } as const;
export const PUNCHED_CONTACT_MS = PUNCHED.impact, PUNCHED_TOTAL_MS = PUNCHED.home;
/** The line it is drawn at, off stump's, and how far in front of the crease the ball is met: a little behind where version one meets it, close under him. */
export const PUNCHED_LINE = .14, PUNCHED_MEETS_AT = -.13;

const smooth = MathUtils.smoothstep, lerp = MathUtils.lerp;
/** The flat at the ball: between the bowler and cover, and down a little. */
const FACE: Point = [.42, -.20, .88];

export function punchedKeys(GUARD: Pose, from: Pose, home: Pose, y = .81): CrossKeys {
  const drawn: Parameters<typeof drivenKeys>[3] = [], C = PUNCHED;
  const key = (time: number, hip: Point, chest: Point, yaw: number, face: number, look: number, grip: Point, toe: Point, flat?: Point) => { drawn.push({ time, hip, chest, yaw, face, look, grip, toe, flat }); };
  // Down on the back foot, the bat stood straight up by his back shoulder.
  key(C.load, [.07,.88,-.10], [.17,1.205,-.07], 1.24, .05, .1, [.46,1.06,.02], [.14,.95,-.27]);
  key(C.top, [.12,.885,-.115], [.215,1.204,-.075], 1.17, .05, .16, [.55,1.07,.059], [.089,.826,-.46]);
  key(118, [.14,.895,-.12], [.215,1.212,-.07], 1.13, .05, .2, [.61,1.07,.159], [.128,.452,-.617]);
  // The blade behind his hands, and down straight.
  key(C.level, [.155,.91,-.125], [.215,1.225,-.07], 1.09, .05, .24, [.67,1.125,.255], [.19,-.13,-.66]);
  key(C.down, [.165,.925,-.13], [.24,1.248,-.08], 1.02, .05, .27, [.61,1.18,.312], [.148,-.728,-.497]);
  key(C.impact, [.17,.94,-.135], [.261,1.278,-.09], .98, .05, .3, [.58,1.26,.306], [.14,-.958,-.265]);
  // Driven: the toe out towards cover, the hands up past his face.
  key(C.through, [.175,.955,-.145], [.263,1.299,-.095], .975, .05, .3, [.575,1.38,.363], [.35,-.963,.1]);
  key(232, [.175,.965,-.155], [.265,1.305,-.10], .95, .05, .3, [.575,1.5,.39], [.458,-.876,.256]);
  key(C.high, [.175,.975,-.175], [.265,1.32,-.11], .92, .05, .3, [.57,1.62,.385], [.54,-.77,.32]);
  key(300, [.175,.978,-.19], [.265,1.33,-.125], .90, .05, .3, [.53,1.735,.33], [.61,-.70,.36]);
  // Tall, the hands just over the helmet, the blade hanging out to off.
  key(C.finish, [.175,.98,-.2], [.265,1.325,-.135], .89, .05, .3, [.491,1.79,.29], [.64,-.714,.37]);
  key(C.hold, [.175,.98,-.2], [.265,1.325,-.135], .89, .05, .3, [.491,1.79,.29], [.64,-.714,.37]);
  // The toe goes on out and up as the hands come down, and the bat is stood up beside him into his guard.
  key(690, [.14,.965,-.15], [.235,1.295,-.08], .97, .03, .22, [.562,1.57,.36], [.8,-.306,.25]);
  key(790, [.07,.95,-.11], [.132,1.28,-.04], 1.08, .02, .14, [.519,1.299,.29], [.95,.236,-.054]);
  key(890, [-.015,.94,-.07], [.034,1.275,-.001], 1.19, .01, .06, [.435,1.07,.22], [.74,.527,-.377]);
  key(970, [-.04,.94,-.04], [.022,1.28,.02], 1.26, 0, .02, [.337,.949,.16], [.53,.65,-.544]);
  // At a ball up at his chest the handle goes further out over it, and he leans back and inside its line.
  const high = smooth(y, .81, 1.13);
  if (high) for (const k of drawn) {
    const by = high * (smooth(k.time, 60, C.level) - smooth(k.time, C.impact, C.high));
    k.toe = [k.toe[0], k.toe[1], k.toe[2] - .30 * by]; k.chest = [k.chest[0] - .05 * by, k.chest[1], k.chest[2] - .06 * by];
  }
  return drivenKeys(GUARD, from, home, drawn, C.impact, FACE, C.home);
}
/** Taken below the middle off a length, nearer it at a bouncer, so the hands stay under his chin. */
const punchedBlade = (y: number) => lerp(.46, .30, smooth(y, .81, 1.13));
export const punchedMeeting = (keys: CrossKeys, ball: Vector3, flowing: Flowing) =>
  crossMeeting(keys, ball, PUNCHED.impact, { [PUNCHED.top]: .1, 118: .3, [PUNCHED.level]: .6, [PUNCHED.down]: .9, [PUNCHED.impact]: 1, [PUNCHED.through]: .7, 232: .35, [PUNCHED.high]: .1 }, flowing, punchedBlade(ball.y));

const sole = (pitch: number) => .225 * Math.cos(2.4 * pitch) - .07 * Math.sin(2.4 * pitch);
/** Which way each elbow is out from its arm, the top hand's first, by the time from the swipe. */
const ELBOWS: ElbowKeys = [
  [0, [.37, -.91, .87], [-.26, -.6, -1.42]],
  [62, [.5, -.7, .9], [.1, -1, -1.4]],
  [96, [.55, -.2, 1.1], [.4, -1.2, -1.1]],
  [118, [.55, .1, 1.1], [.75, -1.1, -.6]],
  [138, [.55, .5, 1.1], [1.12, -.75, -.25]],
  [154, [.46, .82, 1], [1.15, -.72, -.25]],
  [168, [.35, 1.15, .86], [1.02, -.92, -.15]],
  [208, [.2, 1.6, .6], [.92, -1, -.1]],
  [262, [0, 1.7, .4], [.85, -.95, .15]],
  [345, [-.04, 2.05, -.25], [.81, -.92, .36]],
  [590, [-.04, 2.05, -.25], [.81, -.92, .36]],
  [650, [-.16, 2.13, -.91], [.76, -.92, .28]],
  [700, [-.47, 2.65, -.54], [.71, -.92, .06]],
  [728, [-1.85, 2.35, -.24], [.65, -.91, -.17]],
  [765, [-.45, 1.32, .47], [.6, -.9, -.5]],
  [810, [-.37, .55, 1.08], [.5, -.8, -.9]],
  [890, [.12, -.33, 1.39], [.4, -.6, -1.2]],
  [970, [.37, -.85, .9], [.1, -.6, -1.3]],
];
/** How far out the bottom elbow is let go at a bouncer, his hands up at his chin and no room for it at his ribs. */
const OPEN: Point = [1.2, -.35, -.55];
/** The shot, `t` after the swipe: see `suplaPose`, whose shape this is. */
export function punchedPose(keys: CrossKeys, t: number, GUARD: Pose, flowing: Flowing,
  across: number, contact: number, duration: number): { pose: Pose; age: number; fit: Fit } {
  const { load, impact, finish, hold, home } = PUNCHED;
  const p = strokeAt(keys, t, finish, hold, flowing);
  if (t < load) ridden(p, keys, true, smooth(t, 0, load));
  else if (t > 690 && t < home) ridden(p, keys, false, 1 - smooth(t, 690, home));
  // Back and across with the back foot, down before the bat is; and home with him.
  const over = smooth(t, 0, 80), gone = smooth(t, 700, 890), off = over - gone;
  p.backFootYaw = lerp(1.38, 1.28, off); p.heel = 0;
  p.backFoot = [lerp(-.13, .27, off), .08 + .05 * Math.sin(Math.PI * over) + .04 * Math.sin(Math.PI * gone), lerp(-.25, -.45, off)];
  // The front foot left wide out to leg, then drawn back towards the other as he comes up, on to its toe.
  const wide = smooth(t, 10, 90), drawn = smooth(t, 165, 330), out = smooth(t, 660, 850);
  p.toe = .13 * (drawn - out);
  p.frontFootYaw = lerp(lerp(GUARD.yaw * .77, .55, drawn), GUARD.yaw * .77, out);
  const tread = sole(p.toe) - .225, x = lerp(lerp(lerp(-.10, -.08, wide), .06, drawn), -.10, out), z = lerp(lerp(lerp(.27, .22, wide), -.09, drawn), .27, out);
  p.frontFoot = [x - tread * Math.sin(p.frontFootYaw), .08 + .03 * Math.sin(Math.PI * wide) + .025 * Math.sin(Math.PI * drawn) + .05 * Math.sin(Math.PI * out), z - tread * Math.cos(p.frontFootYaw)];
  p.stride = off;
  if (across) {
    const by = across * (smooth(t, 0, 130) - smooth(t, 680, 920));
    p.hip = across3(p.hip, by); p.chest = across3(p.chest, by); p.grip = across3(p.grip, by);
    p.backFoot = across3(p.backFoot, across * off); p.frontFoot = across3(p.frontFoot, across * (lerp(.9 * wide, 1, drawn) * (1 - out)));
  }
  const up = smooth(flowing(keys, impact).grip[1], 1.30, 1.45) * (smooth(t, 90, 118) - smooth(t, 220, 270)), [lead, low] = elbowsAt(ELBOWS, t);
  const active = smooth(t, 0, load) - smooth(t, 880, 1010);
  p.slide = -.02 * active;
  return { pose: p, fit: {
    weight: smooth(t, 0, load) - smooth(t, 900, home), wristRadius: .105, leadOpening: .16, hipYaw: lerp(p.yaw, .92, .4 * (smooth(t, 60, 175) - smooth(t, 680, 890))), headRoll: 0, headLift: FULL_HEAD + .01,
    elbows: { weight: active, directions: [lead, up ? [lerp(low[0], OPEN[0], up), lerp(low[1], OPEN[1], up), lerp(low[2], OPEN[2], up)] : low] },
  }, age: t <= impact ? contact * t / impact : MathUtils.mapLinear(t, impact, home, contact, duration) };
}
