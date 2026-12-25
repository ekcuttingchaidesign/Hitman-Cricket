/**
 * The back-foot defence, read frame by frame from a slow motion net clip that
 * has it twice, from the bowler's end and from behind the stumps.
 *
 * The back foot goes back and across to off and he sinks wide on it, the bat
 * stood straight up by his back shoulder. Then he stands up out of it, tall over
 * the back leg, the bat dropping behind his hands and down straight in front of
 * his chest, and meets the ball late, under his eyes: the top hand up by his
 * chin with its elbow as high as his helmet, the bottom hand soft. The front foot
 * is drawn back beside the other as the ball goes, and he holds it, up tall.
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
export const STOOD = { load: 62, back: 91, level: 121, down: 151, impact: 175, give: 240, finish: 300, hold: 560, home: 960 } as const;
export const STOOD_CONTACT_MS = STOOD.impact, STOOD_TOTAL_MS = STOOD.home;
/** The line it is drawn at, middle stump's, and how far in front of the crease the ball is met: behind it, let come on. */
export const STOOD_LINE = 0, STOOD_MEETS_AT = -.12;

const smooth = MathUtils.smoothstep, lerp = MathUtils.lerp;
/** The flat at the ball: the bowler, and down a little. */
const FACE: Point = [0, -.22, .975];

export function stoodKeys(GUARD: Pose, from: Pose, home: Pose, y = .81): CrossKeys {
  const drawn: Parameters<typeof drivenKeys>[3] = [], C = STOOD;
  const key = (time: number, hip: Point, chest: Point, yaw: number, face: number, look: number, grip: Point, toe: Point, flat?: Point) => { drawn.push({ time, hip, chest, yaw, face, look, grip, toe, flat }); };
  // Down wide on the back foot, the bat stood up by his back shoulder.
  key(C.load, [-.04,.87,-.1], [.06,1.209,-.079], 1.21, .05, .08, [.367,1.094,.037], [.225,.925,-.287]);
  key(C.back, [-.035,.885,-.115], [.05,1.207,-.074], 1.163, .05, .12, [.419,1.099,.117], [.24,.823,-.447]);
  key(106, [-.03,.9,-.125], [.057,1.205,-.041], 1.179, .05, .16, [.463,1.12,.246], [.2,.563,-.647]);
  // Up tall, the blade falling behind his hands and down in front of him.
  key(C.level, [-.03,.915,-.135], [.039,1.198,-.025], 1.085, .05, .2, [.487,1.148,.374], [.251,0,-.747]);
  key(136, [-.025,.93,-.145], [.057,1.232,-.041], 1.142, .05, .24, [.488,1.235,.38], [.107,-.58,-.624]);
  key(C.down, [-.02,.94,-.15], [.078,1.268,-.061], 1.119, .05, .27, [.356,1.262,.433], [.006,-.84,-.462]);
  key(C.impact, [-.02,.95,-.16], [.103,1.307,-.117], .977, .05, .3, [.374,1.296,.359], [-.013,-.978,-.232]);
  // Soft hands, and up on to both feet.
  key(200, [-.015,.957,-.17], [.119,1.287,-.111], .92, .05, .31, [.346,1.315,.421], [-.024,-.983,-.249]);
  key(C.give, [-.01,.965,-.185], [.136,1.301,-.125], .885, .05, .32, [.348,1.315,.408], [-.03,-.98,-.26]);
  key(C.finish, [-.01,.97,-.19], [.136,1.323,-.139], .954, .05, .32, [.328,1.321,.407], [-.045,-1,-.28]);
  key(C.hold, [-.01,.97,-.19], [.136,1.323,-.139], .954, .05, .32, [.328,1.321,.407], [-.045,-1,-.28]);
  // The blade lifted back past him and let down into his guard.
  key(680, [-.02,.96,-.15], [.099,1.311,-.11], 1.087, .03, .2, [.384,1.22,.323], [.301,-.728,-.754]);
  key(780, [-.035,.95,-.09], [.061,1.305,-.061], 1.231, .01, .08, [.37,1.07,.288], [.56,-.117,-.85]);
  key(880, [-.045,.942,-.045], [.029,1.289,.006], 1.105, 0, .02, [.304,.95,.203], [.57,.219,-.609]);
  // Off a ball up at his chest the handle goes further out over it, and he leans back and inside its line, his hands clear of his face.
  const high = smooth(y, .81, 1.13);
  if (high) for (const k of drawn) {
    const by = high * (smooth(k.time, 60, C.level) - smooth(k.time, C.hold, 800));
    k.toe = [k.toe[0], k.toe[1], k.toe[2] - .34 * by]; k.chest = [k.chest[0] - .05 * by, k.chest[1], k.chest[2] - .06 * by]; k.grip = [k.grip[0], k.grip[1], k.grip[2] + .05 * by];
  }
  return drivenKeys(GUARD, from, home, drawn, C.impact, FACE, C.home);
}
/** Taken low on the blade off a length; nearer the middle at a bouncer, so the hands stay under his chin. */
const stoodBlade = (y: number) => lerp(.47, .30, smooth(y, .81, 1.13));
export const stoodMeeting = (keys: CrossKeys, ball: Vector3, flowing: Flowing) =>
  crossMeeting(keys, ball, STOOD.impact, { [STOOD.back]: .1, 106: .25, [STOOD.level]: .5, 136: .75, [STOOD.down]: .95, [STOOD.impact]: 1, 200: 1, [STOOD.give]: .95, [STOOD.finish]: .9, [STOOD.hold]: .9, 680: .5, 780: .15 }, flowing, stoodBlade(ball.y));

/** Which way each elbow is out from its arm, the top hand's first, by the time from the swipe. */
const ELBOWS: ElbowKeys = [
  [0, [.37, -.91, .87], [-.32, -.6, -1.56]],
  [62, [.5, -.7, .9], [.15, -1.13, -1.67]],
  [91, [.55, -.27, 1.09], [.93, -1.58, -1.22]],
  [121, [.55, .5, 1.2], [1.35, -.77, .42]],
  [151, [.22, 1.01, 1.49], [1.25, -.69, -.1]],
  [175, [-.26, 2.04, 1.34], [1.31, -1, .48]],
  [240, [-.67, 2.11, 1.55], [1.4, -.83, .42]],
  [300, [-.11, 1.87, .82], [1.6, -.85, .2]],
  [560, [-.11, 1.87, .82], [1.6, -.85, .2]],
  [680, [-.04, .53, 1.2], [1.6, -.6, .3]],
  [780, [-.18, -.54, 1.41], [1.29, -.64, -.8]],
  [890, [-.38, -1, 1.51], [.29, -.26, -1.56]],
];
/** The shot, `t` after the swipe: see `suplaPose`, whose shape this is. */
export function stoodPose(keys: CrossKeys, t: number, GUARD: Pose, flowing: Flowing,
  across: number, contact: number, duration: number): { pose: Pose; age: number; fit: Fit } {
  const { load, impact, finish, hold, home } = STOOD;
  const p = strokeAt(keys, t, finish, hold, flowing);
  if (t < load) ridden(p, keys, true, smooth(t, 0, load));
  else if (t > 680 && t < home) ridden(p, keys, false, 1 - smooth(t, 680, home));
  // Back and across with the back foot; and home with him.
  const over = smooth(t, 0, 78), gone = smooth(t, 720, 890), off = over - gone;
  p.backFootYaw = lerp(1.38, 1.30, off); p.heel = 0;
  p.backFoot = [lerp(-.13, .11, off), .08 + .05 * Math.sin(Math.PI * over) + .04 * Math.sin(Math.PI * gone), lerp(-.25, -.44, off)];
  // The front foot left wide out to leg, then drawn back beside the other as the ball goes.
  const wide = smooth(t, 10, 85), drawn = smooth(t, 118, 285), out = smooth(t, 600, 780);
  p.frontFootYaw = lerp(lerp(GUARD.yaw * .77, .80, drawn), GUARD.yaw * .77, out);
  p.frontFoot = [lerp(lerp(lerp(-.10, -.20, wide), -.045, drawn), -.10, out), .08 + .03 * Math.sin(Math.PI * wide) + .035 * Math.sin(Math.PI * drawn) + .05 * Math.sin(Math.PI * out), lerp(lerp(.27, -.12, drawn), .27, out)];
  p.stride = off;
  if (across) {
    const by = across * (smooth(t, 0, 130) - smooth(t, 640, 860));
    p.hip = across3(p.hip, by); p.chest = across3(p.chest, by); p.grip = across3(p.grip, by);
    p.backFoot = across3(p.backFoot, across * off); p.frontFoot = across3(p.frontFoot, across * (lerp(.7 * wide, 1, drawn) * (1 - out)));
  }
  const active = smooth(t, 0, load) - smooth(t, 800, 930);
  p.slide = -.02 * active;
  return { pose: p, fit: {
    weight: smooth(t, 0, load) - smooth(t, 830, home), wristRadius: .105, leadOpening: .16, hipYaw: lerp(p.yaw, .95, .4 * (smooth(t, 60, 175) - smooth(t, 640, 830))), headRoll: 0, headLift: FULL_HEAD + .01,
    elbows: { weight: active, directions: elbowsAt(ELBOWS, t) },
  }, age: t <= impact ? contact * t / impact : MathUtils.mapLinear(t, impact, home, contact, duration) };
}
