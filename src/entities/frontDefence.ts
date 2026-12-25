/**
 * The front-foot defence, read frame by frame from a slow motion net clip that
 * has it twice, from the bowler's end and square on the off side.
 *
 * Bent low with the bat stood up behind his hands, he steps to the pitch of the
 * ball, the front knee bent over the boot and his head out over it to off, his
 * hips to leg of it and the back leg trailing on its toe. The hands go out ahead
 * of the front pad with the blade behind them, so the flat looks down at the
 * ball; the top elbow comes up level with his helmet, the bottom hand is soft.
 * After the ball the hands go on out a little and the blade lies back under
 * them, and he holds it there.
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
export const BLOCKED = { up: 51, back: 90, level: 129, down: 149, impact: 165, give: 227, finish: 305, hold: 560, home: 960 } as const;
export const BLOCKED_CONTACT_MS = BLOCKED.impact, BLOCKED_TOTAL_MS = BLOCKED.home;
/** The line it is drawn at, middle stump's, and how far in front of the crease the ball is met: beside the front pad. */
export const BLOCKED_LINE = 0, BLOCKED_MEETS_AT = .30;

const smooth = MathUtils.smoothstep, lerp = MathUtils.lerp;
/** The flat at the ball: the bowler and the turf, the handle being ahead of the blade. */
const FACE: Point = [0, -.49, .87];

export function blockedKeys(GUARD: Pose, from: Pose, home: Pose): CrossKeys {
  const drawn: Parameters<typeof drivenKeys>[3] = [], C = BLOCKED;
  const key = (time: number, hip: Point, chest: Point, yaw: number, face: number, look: number, grip: Point, toe: Point, flat?: Point) => { drawn.push({ time, hip, chest, yaw, face, look, grip, toe, flat }); };
  // Bent low, the bat stood up behind his hands.
  key(C.up, [-.1,.862,.03], [.03,1.178,.08], 1.261, .05, .2, [.295,.938,.043], [.2,.91,-.36]);
  key(C.back, [-.11,.86,.11], [.03,1.172,.197], 1.274, .05, .26, [.343,.951,.17], [.141,.7,-.648]);
  key(110, [-.12,.85,.18], [.012,1.149,.297], 1.278, .05, .32, [.365,.968,.393], [.159,.34,-.82]);
  // The step landing, the hands going out past the front pad.
  key(C.level, [-.125,.844,.25], [-.004,1.147,.386], 1.246, .05, .38, [.387,.969,.639], [.175,-.11,-.9]);
  key(C.down, [-.13,.834,.3], [.015,1.139,.444], 1.213, .05, .42, [.33,1.05,.815], [.11,-.693,-.7]);
  key(C.impact, [-.13,.824,.33], [.056,1.112,.47], 1.18, .05, .45, [.339,1.03,.904], [.012,-.87,-.484]);
  // Soft hands: out a little further, the blade lying back under them.
  key(188, [-.13,.824,.335], [.03,1.111,.475], 1.17, .05, .46, [.35,1.02,.91], [-.03,-.83,-.55]);
  key(C.give, [-.13,.824,.34], [.03,1.111,.48], 1.16, .05, .46, [.345,1.028,.973], [-.043,-.714,-.71]);
  key(C.finish, [-.13,.824,.345], [.039,1.114,.504], 1.231, .05, .46, [.348,1.011,1], [-.02,-.64,-.819]);
  key(C.hold, [-.13,.824,.345], [.039,1.114,.504], 1.231, .05, .46, [.348,1.011,1], [-.02,-.64,-.819]);
  // Back up off the front foot, the blade lifted back past him into his guard.
  key(690, [-.105,.845,.22], [.042,1.157,.35], 1.188, .03, .3, [.377,.992,.708], [.28,-.3,-.977]);
  key(800, [-.075,.9,.08], [.052,1.235,.182], 1.232, .01, .12, [.345,.925,.378], [.507,.195,-.853]);
  key(890, [-.055,.93,0], [.033,1.277,.091], 1.076, 0, .03, [.29,.899,.203], [.513,.432,-.598]);
  return drivenKeys(GUARD, from, home, drawn, C.impact, FACE, C.home);
}
/** How far down from his hands the ball is met, below the middle: a block is taken low on the blade. */
const BLOCKED_BLADE = .51;
/** The lowest that part of the bat goes, the toe just clear of the turf: a lower ball is met nearer the toe. */
export const BLOCKED_LOWEST = .325;
/** How far the blade leans back for every metre down it at the ball, so a low one is still met on the flat. */
const LEAN = .49 / .87;
const SHARE: Record<number, number> = { 110: .15, [BLOCKED.level]: .4, [BLOCKED.down]: .8, [BLOCKED.impact]: 1, 188: 1, [BLOCKED.give]: .9, [BLOCKED.finish]: .85, [BLOCKED.hold]: .85, 690: .5, 800: .15 };
export const blockedMeeting = (keys: CrossKeys, ball: Vector3, flowing: Flowing) => {
  const low = Math.max(0, BLOCKED_LOWEST - ball.y), on = low * LEAN;
  // Out over a yorker with his hands.
  const over = low ? keys.map(({ time, pose }) => { const by = on * (SHARE[time] ?? 0); return { time, pose: { ...pose, hip: [pose.hip[0], pose.hip[1], pose.hip[2] + .35 * by] as Point, chest: [pose.chest[0], pose.chest[1], pose.chest[2] + .75 * by] as Point } }; }) : keys;
  return crossMeeting(over, ball.clone().add(new Vector3(0, low, on)), BLOCKED.impact, SHARE, flowing, BLOCKED_BLADE);
};

const sole = (pitch: number) => .225 * Math.cos(2.4 * pitch) - .07 * Math.sin(2.4 * pitch);
/** Which way each elbow is out from its arm, the top hand's first, by the time from the swipe. */
const ELBOWS: ElbowKeys = [
  [0, [.37, -.91, .87], [-.26, -.6, -1.42]],
  [51, [.26, -.87, 1], [0, -.9, -1.2]],
  [90, [-.02, -.07, 1.33], [.74, -2.06, -1.08]],
  [129, [-.43, .5, 1.51], [1.1, -1.39, -.03]],
  [165, [-.38, 1.46, 1.11], [2.27, -.73, -.74]],
  [227, [-.14, 1.53, .9], [1.88, -.54, -.29]],
  [305, [.1, 1.6, .7], [1.87, -.48, .18]],
  [560, [.1, 1.6, .7], [1.87, -.48, .18]],
  [690, [.2, .6, .9], [1.66, -.01, .18]],
  [800, [.3, -.4, 1], [.73, -.57, -1.13]],
  [900, [.35, -.8, .9], [.02, -.75, -1.35]],
];
/** The shot, `t` after the swipe: see `suplaPose`, whose shape this is. */
export function blockedPose(keys: CrossKeys, t: number, GUARD: Pose, flowing: Flowing,
  across: number, contact: number, duration: number): { pose: Pose; age: number; fit: Fit } {
  const { up, impact, finish, hold, home } = BLOCKED;
  const p = strokeAt(keys, t, finish, hold, flowing);
  if (t < up) ridden(p, keys, true, smooth(t, 0, up));
  else if (t > 690 && t < home) ridden(p, keys, false, 1 - smooth(t, 690, home));
  // The step to the pitch of the ball, down before the bat is; and back with him.
  const step = smooth(t, 30, 146), back = smooth(t, 600, 830), out = step - back;
  p.frontFootYaw = lerp(GUARD.yaw * .77, .72, out);
  p.frontFoot = [lerp(-.10, .08, out), .08 + .06 * Math.sin(Math.PI * step) + .06 * Math.sin(Math.PI * back), lerp(.27, .64, out)];
  // The back boot turns in and peels up on to its toe, which stays where it is.
  const peel = smooth(t, 55, 190) - smooth(t, 600, 800), pitch = .36 * peel, yaw = 1.38 - .42 * peel;
  p.heel = pitch; p.backFootYaw = yaw;
  p.backFoot = [-.13 + .225 * Math.sin(1.38) - sole(pitch) * Math.sin(yaw), .08, -.25 + .225 * Math.cos(1.38) - sole(pitch) * Math.cos(yaw)];
  p.stride = out;
  if (across) {
    const by = across * (smooth(t, 0, 140) - smooth(t, 620, 860));
    p.hip = across3(p.hip, by); p.chest = across3(p.chest, by); p.grip = across3(p.grip, by);
    p.frontFoot = across3(p.frontFoot, across * out);
  }
  const active = smooth(t, 0, up) - smooth(t, 810, 930);
  p.slide = -.02 * active;
  return { pose: p, fit: {
    weight: smooth(t, 0, up) - smooth(t, 830, home), wristRadius: .105, leadOpening: .16, hipYaw: lerp(p.yaw, .95, .4 * (smooth(t, 60, 165) - smooth(t, 620, 830))), headRoll: 0, headLift: FULL_HEAD + .01,
    elbows: { weight: active, directions: elbowsAt(ELBOWS, t) },
  }, age: t <= impact ? contact * t / impact : MathUtils.mapLinear(t, impact, home, contact, duration) };
}
