/**
 * The orthodox sweep, read frame by frame from a slow-motion net clip that
 * shows it from in front on the off side, and again from behind square leg.
 *
 * The bat goes up behind the back shoulder as the front foot goes a long way
 * down the pitch, landing on its heel with the toe up. He rolls down on to the
 * flat of it and the back knee folds on to the turf behind, the shin along the
 * ground, before the bat comes. The hands go first, round past his chest with
 * the blade level behind them, and the arms reach out in front of the front pad to
 * meet the ball there with the bat sloping down to it, the flat face square to
 * leg. Then the wrists roll over it: the flat turns down and back, the blade
 * goes round low to leg at the height it was hit at, and is stood up in front
 * of the knee and laid back over the front shoulder beside his helmet. He
 * never gets off the knee until it is held.
 *
 * Handed what it needs of `Batter.ts`, as `slog.ts` is.
 */
import { MathUtils, Vector3 } from 'three';
import type { Fit, Pose } from './Batter';
import { across3, crossMeeting, FULL_HEAD, ridden, strokeAt, elbowsAt, type CrossKeys, type ElbowKeys } from './pull';
import { drivenKeys } from './squareDrive';

type Point = readonly [number, number, number];
type Flowing = (keys: CrossKeys, age: number) => Pose;

/** From the swipe, in milliseconds. */
export const SWEPT = { top: 70, heel: 85, flat: 130, level: 185, impact: 240, low: 305, leg: 345, up: 425, finish: 610, hold: 810, home: 1220 } as const;
export const SWEPT_CONTACT_MS = SWEPT.impact, SWEPT_TOTAL_MS = SWEPT.home;
/** The line it is drawn at, middle stump's, and how far in front of the crease the ball is met: past the front pad. */
export const SWEPT_LINE = 0, SWEPT_MEETS_AT = .95;

const smooth = MathUtils.smoothstep, lerp = MathUtils.lerp;
/** The flat at the ball: square to leg, and a little at the bowler. */
const FACE: Point = [-.80, .04, .55];
/** Where the back knee is put down, and how the boot lies behind it: as the slog sweep's (`slog.ts`). */
const KNEE: Point = [.06, .109, -.06], HEEL = 1.4;
const sole = (pitch: number) => .225 * Math.cos(pitch) - .07 * Math.sin(pitch);
const ANKLE_Y = .08 + .225 * Math.sin(HEEL) + .07 * (Math.cos(HEEL) - 1), ANKLE_Z = KNEE[2] - Math.sqrt(.44 ** 2 - (ANKLE_Y - KNEE[1]) ** 2);

export function sweptKeys(GUARD: Pose, from: Pose, home: Pose): CrossKeys {
  const drawn: Parameters<typeof drivenKeys>[3] = [], C = SWEPT;
  const key = (time: number, hip: Point, chest: Point, yaw: number, face: number, look: number, grip: Point, toe: Point, flat?: Point) => { drawn.push({ time, hip, chest, yaw, face, look, grip, toe, flat }); };
  // The bat up behind the back shoulder as the foot goes out.
  key(C.top, [-.03,.8,.07], [.04,1.132,.08], 1.3, .1, .1, [.402,1.13,.05], [.06,.97,-.24]);
  key(C.flat, [-.02,.66,.09], [.07,1.014,.14], 1.24, .14, .18, [.464,1.09,.05], [.12,.72,-.68]);
  // Down on the knee, and the hands go first.
  key(158, [-.015,.61,.095], [.08,.972,.17], 1.16, .16, .22, [.466,1.005,.19], [.18,.427,-.9]);
  key(C.level, [-.01,.59,.1], [.074,.926,.239], 1.03, .18, .25, [.433,.908,.41], [.351,.075,-.959]);
  key(212, [-.01,.588,.105], [.062,.902,.282], .924, .16, .27, [.286,.841,.644], [.749,-.308,-.637]);
  key(226, [-.01,.587,.11], [.037,.898,.298], .747, .12, .27, [.207,.814,.744], [.999,-.536,.192]);
  // Both arms out in front of the pad, the bat sloping down to the ball.
  key(C.impact, [-.01,.587,.11], [.066,.883,.313], .543, .08, .26, [.091,.762,.769], [.487,-.374,.866]);
  // The wrists over it, the blade round low to leg.
  key(270, [-.012,.587,.112], [.027,.872,.306], .227, 0, .22, [-.036,.795,.911], [.103,-.213,1.202], [-.96,-.016,.026]);
  key(C.low, [-.015,.587,.112], [.067,.87,.319], -.051, -.12, .16, [-.113,.729,.894], [-.303,.005,.934], [-.783,-.622,-.345]);
  key(C.leg, [-.018,.587,.11], [-.05,.879,.344], -.094, -.24, .12, [-.104,.722,.788], [-.685,.215,.475], [-.408,-.529,-1.285]);
  // Stood up in front of the knee, and laid back over the front shoulder.
  key(385, [-.02,.587,.108], [-.002,.902,.315], -.301, -.34, .08, [-.084,.8,.79], [-.674,.635,.35], [-.514,-.024,-.868]);
  key(C.up, [-.022,.587,.105], [.004,.919,.296], -.401, -.42, .05, [-.125,.843,.792], [-.399,.972,.152], [-.531,-.123,-.84]);
  key(470, [-.024,.587,.102], [.008,.921,.263], -.481, -.48, .03, [-.191,.93,.739], [-.2,1.003,-.188], [-.627,-.381,-.72]);
  key(525, [-.026,.587,.1], [.009,.921,.239], -.54, -.52, .02, [-.24,.98,.68], [-.06,.80,-.60], [-.80,-.28,-.42]);
  key(C.finish, [-.028,.587,.098], [.012,.921,.218], -.58, -.56, .02, [-.27,1.03,.61], [.05,.64,-.77], [-.88,-.25,-.35]);
  key(C.hold, [-.028,.587,.098], [.012,.921,.218], -.58, -.56, .02, [-.27,1.03,.61], [.05,.64,-.77], [-.88,-.25,-.35]);
  // Unwrapped out in front before he pushes up off the front foot, and down into his guard.
  key(890,  [-.028,.60,.09], [.025,.94,.205], -.42, -.44, .02, [-.23,1.05,.65], [.04,.74,-.67]);
  key(975, [-.03,.755,.06], [.05,1.10,.13], .28, -.14, 0, [.12,1.10,.70], [.16,.98,-.10]);
  key(1055,  [-.035,.85,.03], [.045,1.20,.085], .80, -.04, 0, [.29,1.07,.44], [.36,.90,-.24]);
  key(1135,  [-.045,.925,-.01], [.03,1.265,.045], 1.16, 0, 0, [.29,.95,.21], [.39,.75,-.53]);
  return drivenKeys(GUARD, from, home, drawn, C.impact, FACE, C.home);
}
export const sweptMeeting = (keys: CrossKeys, ball: Vector3, flowing: Flowing) =>
  crossMeeting(keys, ball, SWEPT.impact, { [SWEPT.level]: .15, 212: .55, 226: .85, [SWEPT.impact]: 1, 270: .85, [SWEPT.low]: .6, [SWEPT.leg]: .3 }, flowing);

/** Which way each elbow is out from its arm, the top hand's first, by the time from the swipe. */
const ELBOWS: ElbowKeys = [
  [0, [-.19, -.19, 1.75], [.7, -.7, -.6]],
  [130, [-.43, -.3, 1.71], [.68, -.64, -.57]],
  [170, [-.84, .38, 1.42], [.97, -1.07, -.25]],
  [205, [-1.26, -.28, 1.21], [1.24, -1.46, -.01]],
  [226, [-1.06, -.96, .83], [1.09, -.67, -.13]],
  [240, [-1.24, -1.17, -.02], [1.01, -.04, -.31]],
  [270, [-.47, -.14, .46], [1.09, .47, .14]],
  [305, [-.64, .02, .29], [1.13, 1.32, .83]],
  [345, [-.78, -.09, .25], [.62, 1.32, .3]],
  [385, [-1.09, -.32, -.09], [1.03, .48, .61]],
  [425, [-1.23, -.48, -.48], [1.27, .17, -.17]],
  [470, [-1.19, -.83, -1.17], [1.17, -.21, 0]],
  [560, [-1.09, -.67, -.43], [1, -.7, .2]],
  [810, [-1.09, -.67, -.43], [1, -.7, .2]],
  [890, [-.49, -.44, -.4], [1.1, -.45, .25]],
  [960, [-.31, -.64, .39], [1.2, -.2, .3]],
  [1060, [-.56, -.44, .38], [1.2, -.2, .3]],
];
/** The shot, `t` after the swipe: see `suplaPose`, whose shape this is. */
export function sweptPose(keys: CrossKeys, t: number, GUARD: Pose, flowing: Flowing,
  across: number, contact: number, duration: number): { pose: Pose; age: number; fit: Fit } {
  const { top, heel, flat, level, impact, finish, hold, home } = SWEPT;
  const p = strokeAt(keys, t, finish, hold, flowing);
  if (t < top) ridden(p, keys, true, smooth(t, 0, top));
  else if (t > 890 && t < home) ridden(p, keys, false, 1 - smooth(t, 890, home));
  // The long stride, on to the heel and then the flat of the foot.
  const step = smooth(t, 0, heel), back = smooth(t, 900, 1080), planted = step - back;
  p.frontFootYaw = lerp(GUARD.yaw * .77, .22, planted);
  p.frontFoot = [lerp(-.10, -.06, planted), .08 + .08 * Math.sin(Math.PI * step) + .06 * Math.sin(Math.PI * back), lerp(.27, .72, planted)];
  p.stride = planted;
  // The back knee down on the turf, the boot up on its toe behind it, which stays where it is put.
  const kneel = smooth(t, 55, level - 10) - smooth(t, 850, 990), rear = smooth(t, 20, level) - smooth(t, 930, 1110);
  const pitch = HEEL * (smooth(t, 20, level) - smooth(t, 860, 1060)), roll = sole(HEEL) - sole(pitch);
  p.heel = pitch / 2.4; p.backFootYaw = lerp(1.38, .16, rear);
  p.backFoot = [lerp(-.13, KNEE[0] + roll * Math.sin(.16), rear), .08 + .04 * Math.sin(Math.PI * rear), lerp(-.25, ANKLE_Z + roll * Math.cos(.16), rear)];
  const hipYaw = lerp(p.yaw, 1.10 - .55 * (smooth(t, 200, 420) - smooth(t, 800, 980)), planted);
  // His hips a thigh's length from the knee on the turf.
  const dx = p.hip[0] + .135 * Math.cos(hipYaw) - KNEE[0], dz = p.hip[2] - .135 * Math.sin(hipYaw) - KNEE[2];
  const rise = kneel * (KNEE[1] + .045 + Math.sqrt(Math.max(0, .43 ** 2 - dx * dx - dz * dz)) - p.hip[1]);
  p.hip = [p.hip[0], p.hip[1] + rise, p.hip[2]]; p.chest = [p.chest[0], p.chest[1] + rise, p.chest[2]];
  if (across) {
    const over = across * (smooth(t, 0, flat) - smooth(t, 900, 1100));
    p.hip = across3(p.hip, over); p.chest = across3(p.chest, over); p.grip = across3(p.grip, over);
    p.frontFoot = across3(p.frontFoot, across * planted); p.backFoot = across3(p.backFoot, across * rear);
  }
  const active = smooth(t, 0, top) - smooth(t, 1030, 1150);
  p.slide = -.02 * active;
  return { pose: p, fit: {
    weight: smooth(t, 0, top) - smooth(t, 1050, home), wristRadius: .105, leadOpening: .16, hipYaw, headRoll: -.05, headLift: FULL_HEAD + .03,
    frontToeLift: .42 * (smooth(t, 25, heel - 10) - smooth(t, heel + 5, flat)),
    backKnee: { target: across3(KNEE, across * rear), weight: kneel },
    elbows: { weight: active, directions: elbowsAt(ELBOWS, t) },
  }, age: t <= impact ? contact * t / impact : MathUtils.mapLinear(t, impact, home, contact, duration) };
}
