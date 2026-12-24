/**
 * The flick off the pads, read frame by frame from a slowed coaching clip shot
 * from the bowler's end, from in front of him and square on from leg.
 *
 * A short stride down the pitch, the front leg all but straight as he lands on
 * it, and his chest goes on over it until his back is nearly level and his
 * eyes are above the ball. The bat falls behind his hands and comes through
 * under them, and he meets it well out in front of the pad with the blade all
 * but upright. Then it is all wrists: the bottom hand rolls over the top one, the
 * face goes round with the ball to leg, the hands go on out in front of him and up,
 * and the blade swings on up off them, out in front, until it lies across him
 * at the height of his chin, its face to the bowler. The back leg is dragged
 * after him on its toe, and he stays down over it.
 *
 * Handed what it needs of `Batter.ts`, as `squareDrive.ts` is.
 */
import { MathUtils, Vector3 } from 'three';
import type { Fit, Pose } from './Batter';
import { across3, crossMeeting, FULL_HEAD, ridden, strokeAt, type CrossKeys } from './pull';
import { drivenKeys } from './squareDrive';

type Point = readonly [number, number, number];
type Flowing = (keys: CrossKeys, age: number) => Pose;

/** From the swipe, in milliseconds. */
export const WRIST = { top: 60, plant: 95, drop: 124, impact: 155, down: 176, out: 236, level: 300, finish: 440, hold: 600, home: 960 } as const;
export const WRIST_CONTACT_MS = WRIST.impact, WRIST_TOTAL_MS = WRIST.home;
/** The line it is drawn at, leg stump's, and how far in front of the crease the ball is met. */
export const WRIST_LINE = -.14, WRIST_MEETS_AT = 0.34;

const smooth = MathUtils.smoothstep, lerp = MathUtils.lerp;
/** The face at the ball: to the bowler, already a little to leg. */
const FACE: Point = [-.28, .02, .95];

export function wristKeys(GUARD: Pose, from: Pose, home: Pose): CrossKeys {
  const drawn: Parameters<typeof drivenKeys>[3] = [], C = WRIST;
  const key = (time: number, hip: Point, chest: Point, yaw: number, face: number, look: number, grip: Point, toe: Point, flat?: Point) => { drawn.push({ time, hip, chest, yaw, face, look, grip, toe, flat }); };
  // The hands wait by the back hip, the bat stood up behind him, while he steps.
  key(C.top, [-.05,.905,.03], [.05,1.21,.14], 1.28, .12, .16, [.33,1.0,.12], [.10,.94,-.33]);
  key(C.plant, [-.045,.90,.09], [.06,1.18,.25], 1.24, .16, .24, [.32,.97,.22], [.14,.72,-.68]);
  key(C.drop, [-.04,.89,.15], [.06,1.15,.335], 1.18, .20, .32, [.355,.935,.44], [.20,-.10,-.97]);
  key(C.impact, [-.035,.888,.185], [.055,1.14,.385], 0.87, .24, .36, [.14,1.04,.69], [.18,-.92,-.34]);
  // The blade through under his hands and the wrists going over after the ball.
  key(C.down, [-.033,.888,.20], [.045,1.137,.405], 0.72, .26, .35, [0.12,1.028,0.855], [.11,-.99,.08], [-.68,.0,.73]);
  key(203, [-.03,.888,.21], [.035,1.14,.415], 0.61, .28, .32, [0.095,1.048,0.918], [.12,-.87,.48], [-.84,.18,.50]);
  key(C.out, [-.03,.89,.215], [.025,1.145,.415], 0.56, .30, .27, [0.055,1.070,0.959], [.22,-.58,.79], [-.86,.26,.44]);
  key(266, [-.03,.892,.215], [.015,1.152,.41], 0.53, .31, .22, [0.01,1.124,0.959], [.40,-.24,.88], [-.82,.16,.55]);
  // Out in front of him, and swung on up across him off the hands.
  key(C.level, [-.03,.895,.213], [.005,1.162,.40], 0.51, .32, .17, [-0.035,1.191,0.935], [.60,.05,.80], [-.74,.08,.67]);
  key(345, [-.03,.90,.208], [-.005,1.175,.388], .53, .32, .12, [-.08,1.265,.92], [.78,.25,.57], [-.52,.02,.85]);
  key(392, [-.03,.905,.203], [-.01,1.187,.376], .49, .32, .09, [-.115,1.315,.905], [.87,.37,.32], [-.30,-.04,.95]);
  key(C.finish, [-.03,.908,.20], [-.013,1.193,.37], .47, .32, .08, [-.135,1.34,.895], [.90,.42,.14], [-.14,-.03,.99]);
  key(C.hold, [-.03,.908,.20], [-.013,1.193,.37], .47, .32, .08, [-.135,1.34,.895], [.90,.42,.14], [-.14,-.03,.99]);
  // Up off it, the bat stood up in front of him and let down into his guard.
  key(675, [-.035,.916,.155], [0,1.23,.26], .60, .26, .04, [-.02,1.31,.80], [.62,.78,.06], [.12,-.03,.99]);
  key(750, [-.045,.925,.08], [.012,1.265,.13], .86, .15, 0, [.15,1.24,.58], [.38,.92,-.12], [.50,-.08,.86]);
  key(830, [-.05,.933,.01], [.018,1.277,.055], 1.08, .06, 0, [.26,1.05,.35], [.38,.81,-.44], [.78,-.30,.45]);
  return drivenKeys(GUARD, from, home, drawn, C.impact, FACE, C.home);
}
export const wristMeeting = (keys: CrossKeys, ball: Vector3, flowing: Flowing) =>
  crossMeeting(keys, ball, WRIST.impact, { [WRIST.plant]: .2, [WRIST.drop]: .6, [WRIST.impact]: 1, [WRIST.down]: .7, 203: .4, [WRIST.out]: .15 }, flowing);

const mixed = (from: Point, to: Point, by: number): Point => [lerp(from[0], to[0], by), lerp(from[1], to[1], by), lerp(from[2], to[2], by)];
/** The shot, `t` after the swipe: see `suplaPose`, whose shape this is. */
export function wristPose(keys: CrossKeys, t: number, GUARD: Pose, flowing: Flowing,
  across: number, contact: number, duration: number): { pose: Pose; age: number; fit: Fit } {
  const { top, plant, impact, finish, hold, home } = WRIST;
  const p = strokeAt(keys, t, finish, hold, flowing);
  if (t < plant) ridden(p, keys, true, smooth(t, 0, plant));
  else if (t > 830 && t < home) ridden(p, keys, false, 1 - smooth(t, 830, home));
  // The front foot down the pitch, on its heel and then flat, pointing nearly at the bowler.
  const step = smooth(t, 0, plant), back = smooth(t, 660, 810), planted = step - back;
  p.frontFootYaw = lerp(GUARD.yaw * .77, .42, planted);
  p.frontFoot = [lerp(-.10, -.055, planted), .08 + .07 * Math.sin(Math.PI * step) + .05 * Math.sin(Math.PI * back), lerp(.27, .53, planted)];
  // The back boot up on its toe behind him and dragged after him, then stepped back.
  const gone = smooth(t, 745, 890), pivot = smooth(t, 60, 260) - gone, peel = smooth(t, 60, 210) - smooth(t, 735, 885), drag = smooth(t, 95, 300) - gone;
  p.heel = .27 * peel; p.backFootYaw = lerp(1.38, .95, pivot);
  const sole = (pitch: number) => .225 * Math.cos(2.4 * pitch) - .07 * Math.sin(2.4 * pitch);
  p.backFoot = [-.13 + .03 * drag + .225 * Math.sin(1.38) - sole(p.heel) * Math.sin(p.backFootYaw), .08 + .04 * Math.sin(Math.PI * gone),
    -.25 + .10 * drag + .225 * Math.cos(1.38) - sole(p.heel) * Math.cos(p.backFootYaw)];
  p.stride = planted;
  if (across) {
    // To the line of it with the front foot, and all of him after it.
    const over = across * (smooth(t, 0, 115) - smooth(t, 680, 880));
    p.hip = across3(p.hip, over); p.chest = across3(p.chest, over); p.grip = across3(p.grip, over);
    p.frontFoot = across3(p.frontFoot, across * planted); p.backFoot = across3(p.backFoot, across * .9 * (smooth(t, 40, 135) - gone));
  }
  const active = smooth(t, 0, top) - smooth(t, 820, 930), lead = smooth(t, 85, 155), roll = smooth(t, 165, 260), high = smooth(t, 270, 400) - smooth(t, hold, 760);
  p.slide = -.02 * active;
  return { pose: p, fit: {
    weight: smooth(t, 0, top) - smooth(t, 830, home), wristRadius: .105 + .045 * (smooth(t, 185, 260) - smooth(t, 640, 740)), leadOpening: .16, hipYaw: lerp(p.yaw, .85, .6 * planted), headRoll: -.05, headLift: FULL_HEAD + .02,
    frontToeLift: .30 * (smooth(t, 10, 50) - smooth(t, plant - 15, plant + 20)),
    elbows: { weight: active, directions: [
      // The top elbow is high all the way, over the hands; the bottom one stays under them.
      mixed(mixed(mixed([.1, -.8, .7], [-.35, 0, .9], lead), [-.9, .35, .5], roll), [-1, .15, .35], high),
      mixed(mixed(mixed([.3, -.7, -.8], [1.12, -.88, -.27], lead), [1.4, -.55, .3], roll), [1.2, -.8, .2], high),
    ] },
  }, age: t <= impact ? contact * t / impact : MathUtils.mapLinear(t, impact, home, contact, duration) };
}
