/**
 * The hook, read frame by frame from a slowed broadcast clip shot from behind
 * the bowler's arm, the whole stroke in it.
 *
 * Back and across: the back foot goes over towards off while he sinks into a
 * crouch with the bat stood up beside his helmet. Then he stands up out of it,
 * his chest coming round to the bowler, and hits the ball off the front of his
 * chest: the top elbow up level with his shoulder, the bottom one tucked, the bat
 * hanging down and out from his hands to off with the flat to the bowler. The
 * hands go across him at the height of his shoulders, the bat swings round
 * level past the bowler and up, and he leans away to off as it goes, both arms
 * out long to leg and the blade standing up the way the ball went; at the last
 * the wrists let it fall back over the front shoulder. Hit that hard it takes him
 * with it: both feet go towards off and he turns right round after the ball, up on
 * the back toe, his eyes up after it.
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
export const HOOKED = { crouch: 62, rise: 125, behind: 158, impact: 200, level: 234, round: 284, up: 322, long: 362, finish: 445, hold: 640, home: 1090 } as const;
export const HOOKED_CONTACT_MS = HOOKED.impact, HOOKED_TOTAL_MS = HOOKED.home;
/** The line it is drawn at, outside off, and how far in front of the crease the ball is met. */
export const HOOKED_LINE = .28, HOOKED_MEETS_AT = .36;

const smooth = MathUtils.smoothstep, lerp = MathUtils.lerp;
/** How far the blow carries him to off, on both feet, after the ball. */
const CARRY = .24;
/** The flat at the ball: the bowler, a little to the sky and round to leg. */
const FACE: Point = [-.12, .16, .98];

export function hookedKeys(GUARD: Pose, from: Pose, home: Pose): CrossKeys {
  const drawn: Parameters<typeof drivenKeys>[3] = [], C = HOOKED;
  const key = (time: number, hip: Point, chest: Point, yaw: number, face: number, look: number, grip: Point, toe: Point, flat?: Point) => { drawn.push({ time, hip, chest, yaw, face, look, grip, toe, flat }); };
  // Down in a crouch, the bat stood up beside his helmet.
  key(C.crouch, [-.03,.835,-.12], [.09,1.14,.011], 1.2, .05, .06, [.45,1.07,.05], [-.05,.98,-.267]);
  key(95, [-.025,.85,-.11], [.085,1.17,.016], 1.04, .05, .06, [.47,1.13,.12], [-.1,.9,-.521]);
  // Up out of it, his chest round to the bowler, the blade falling behind his hands.
  key(C.rise, [-.01,.895,-.09], [.05,1.235,.002], .74, .05, .06, [.46,1.24,.24], [.05,.58,-.733]);
  key(C.behind, [-.005,.93,-.08], [.03,1.29,-.004], .5, .05, .08, [.38,1.33,.35], [.3,.12,-1.051]);
  key(181, [0,.945,-.07], [.025,1.3,-.009], .3, .06, .1, [.29,1.375,.44], [.72,-.28,-.697]);
  // Off the front of his chest, the bat hanging down and out from the hands.
  key(C.impact, [0,.95,-.06], [.015,1.299,-.01], .12, .05, .12, [.156,1.385,.487], [.87,-.459,.132]);
  key(217, [0,.957,-.054], [.009,1.309,-.013], -.138, -.054, .053, [-.062,1.421,.504], [.799,-.211,.563], [-.491,.243,.635]);
  // Level past the bowler, and up to leg after the ball.
  key(C.level, [0,.963,-.05], [.005,1.317,-.015], -.34, -.136, 0, [-.234,1.45,.517], [.445,.063,.692], [-.782,.308,.364]);
  key(257, [-.005,.966,-.045], [.015,1.33,-.02], -.6, -.286, -.08, [-.344,1.5,.432], [-.036,.4,.863], [-.975,.114,-.118]);
  key(C.round, [-.01,.967,-.04], [.04,1.342,-.03], -.94, -.471, -.14, [-.468,1.56,.279], [-.437,.68,.487], [-.868,-.25,-.41]);
  key(C.up, [-.015,.93,-.035], [.074,1.323,-.04], -1.287, -.69, -.2, [-.553,1.572,.053], [-.555,.85,-.166], [-.865,-.5,-.559]);
  key(C.long, [-.02,.919,-.03], [.098,1.342,-.051], -1.58, -.896, -.24, [-.516,1.682,-.131], [-.128,.84,-.64], [-.39,-.54,-.923]);
  key(405, [-.02,.919,-.03], [.11,1.366,-.067], -1.817, -1.023, -.26, [-.46,1.693,-.269], [.145,.7,-.682], [-.432,-.42,-.848]);
  key(C.finish, [-.02,.919,-.03], [.129,1.337,-.065], -1.83, -1.083, -.27, [-.385,1.69,-.322], [.821,.38,-.706], [-.255,-.2,-.946]);
  key(C.hold, [-.02,.919,-.03], [.129,1.337,-.065], -1.83, -1.083, -.27, [-.385,1.69,-.322], [.821,.38,-.706], [-.255,-.2,-.946]);
  // Back up off the shoulder, stood up in front of him and let down into his guard.
  key(740, [-.035,.925,-.03], [.07,1.327,-.04], -1.09, -.717, -.14, [-.534,1.56,.131], [.106,.97,-.296]);
  key(840, [-.07,.92,-.03], [.015,1.3,0], -.04, -.285, -.04, [-.197,1.36,.57], [.141,.98,-.093]);
  key(930, [-.06,.945,-.03], [.02,1.29,.02], .72, -.06, 0, [.2,1.17,.48], [.34,.92,-.18]);
  key(1015, [-.055,.942,-.03], [.02,1.276,.028], 1.233, 0, 0, [.27,1.024,.27], [.453,.59,-.496]);
  return drivenKeys(GUARD, from, home, drawn, C.impact, FACE, C.home);
}
export const hookedMeeting = (keys: CrossKeys, ball: Vector3, flowing: Flowing) =>
  crossMeeting(keys, ball, HOOKED.impact, { [HOOKED.rise]: .15, [HOOKED.behind]: .4, 181: .8, [HOOKED.impact]: 1, 217: .7, [HOOKED.level]: .35, 257: .12 }, flowing);

const sole = (pitch: number) => .225 * Math.cos(2.4 * pitch) - .07 * Math.sin(2.4 * pitch);
/** Which way each elbow is out from its arm, the top hand's first, by the time from the swipe. */
const ELBOWS: ElbowKeys = [
  [0, [.28, -.31, .74], [.6, -.6, -.7]],
  [90, [.04, .03, .71], [.68, -.65, -.85]],
  [130, [-.01, .66, .5], [.7, -1, -.75]],
  [170, [-.41, 1.26, .49], [1, -1.13, -.2]],
  [200, [.03, 1.56, 1.57], [1.25, -.71, .03]],
  [217, [-.21, 1.95, 1.48], [1.44, -.52, .18]],
  [234, [-1.07, 1.78, .59], [.94, -.75, .12]],
  [257, [-1.61, .9, .39], [.62, -1.45, .31]],
  [284, [-1.76, .22, -.41], [1.02, -.41, .56]],
  [322, [-.94, -.72, -.71], [.2, 1.36, .38]],
  [362, [-.41, -1.07, -.93], [-.06, .19, .69]],
  [405, [-.54, -.85, -.86], [-.18, -.19, .51]],
  [445, [-.77, -.73, -.8], [-.5, -.74, 1.7]],
  [640, [-.77, -.73, -.8], [-.5, -.74, 1.7]],
  [740, [-.84, -.74, -.46], [.12, -1.07, 2.03]],
  [840, [-.82, -.83, .16], [.65, -1.2, 1.27]],
  [970, [-.54, -1.02, .52], [.69, -1.1, .81]],
];
/** The shot, `t` after the swipe: see `suplaPose`, whose shape this is. */
export function hookedPose(keys: CrossKeys, t: number, GUARD: Pose, flowing: Flowing,
  across: number, contact: number, duration: number): { pose: Pose; age: number; fit: Fit } {
  const { crouch, impact, finish, hold, home } = HOOKED;
  const p = strokeAt(keys, t, finish, hold, flowing);
  if (t < crouch) ridden(p, keys, true, smooth(t, 0, crouch));
  else if (t > 740 && t < home) ridden(p, keys, false, 1 - smooth(t, 740, home));
  // Back and across with the back foot; it turns to the bowler and peels up on to its toe.
  const over = smooth(t, 0, 80), gone = smooth(t, 800, 970), pivot = smooth(t, 90, 215), peel = smooth(t, 115, 260);
  // Hit that hard, it takes him with it: off both feet towards off and round after the ball, turning on his toes.
  const carried = smooth(t, 196, 372), back = smooth(t, 790, 970), travel = CARRY * (carried - back), spin = smooth(t, 205, 440);
  const pitch = (.22 + .09 * carried) * peel, yaw = lerp(1.38, .30, pivot) - 1.12 * spin;
  const there: Point = [.10 + .225 * Math.sin(1.38) - sole(pitch) * Math.sin(yaw), 0, -.27 + .225 * Math.cos(1.38) - sole(pitch) * Math.cos(yaw)];
  const off = over - gone;
  p.heel = pitch * (1 - smooth(t, 780, 880)); p.backFootYaw = lerp(yaw, 1.38, gone);
  p.backFoot = [lerp(-.13, there[0] + CARRY * carried, off), .08 + .05 * Math.sin(Math.PI * over) + .03 * Math.sin(Math.PI * smooth(t, 212, 372)) + .05 * Math.sin(Math.PI * gone), lerp(-.25, there[2], off)];
  // The front foot drawn out to leg and opened, then round after the back one.
  const open = smooth(t, 55, 150), shut = smooth(t, 745, 880), out = open - shut;
  p.frontFootYaw = lerp(GUARD.yaw * .77, .10 - 1.2 * spin, out);
  p.frontFoot = [lerp(-.10, -.17 + CARRY * carried, out), .08 + .05 * Math.sin(Math.PI * open) + .05 * Math.sin(Math.PI * smooth(t, 204, 352)) + .04 * Math.sin(Math.PI * shut), lerp(.27, .20, out)];
  p.hip = across3(p.hip, travel); p.chest = across3(p.chest, travel); p.grip = across3(p.grip, travel);
  p.stride = out;
  if (across) {
    const by = across * (smooth(t, 20, 140) - smooth(t, 800, 980));
    p.hip = across3(p.hip, by); p.chest = across3(p.chest, by); p.grip = across3(p.grip, by);
    p.frontFoot = across3(p.frontFoot, across * out); p.backFoot = across3(p.backFoot, across * off);
  }
  const active = smooth(t, 0, crouch) - smooth(t, 940, 1050);
  p.slide = -.02 * active;
  return { pose: p, fit: {
    weight: smooth(t, 0, crouch) - smooth(t, 960, home), wristRadius: .105, leadOpening: .16, hipYaw: lerp(p.yaw, .25, .4 * (smooth(t, 150, 230) - smooth(t, 800, 950))), headRoll: -.04 - .10 * (smooth(t, 215, 360) - smooth(t, hold, 800)), headLift: FULL_HEAD + .025,
    elbows: { weight: active, directions: elbowsAt(ELBOWS, t) },
  }, age: t <= impact ? contact * t / impact : MathUtils.mapLinear(t, impact, home, contact, duration) };
}
