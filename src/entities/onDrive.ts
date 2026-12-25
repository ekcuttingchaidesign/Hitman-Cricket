/**
 * The on drive, read frame by frame from a slow-motion coaching clip filmed
 * from behind the bowler's arm, the whole stroke in it.
 *
 * A short stride straight down the pitch, to leg of the ball, and he stands on
 * a nearly straight front leg with his head tipped right out over it. The bat
 * waits by the back hip, drops behind his hands and comes down dead straight,
 * and the ball is met under his eyes beside the front pad. The flat looks at
 * the bowler, a shade to leg, and goes on looking there: the hands go up in
 * front of his face first, the blade still hanging under them, and only then
 * does the toe swing up at the bowler and on over the front shoulder, the
 * flat turned up and to leg so the bowler sees the bat edge on, both elbows down.
 *
 * His weight goes with it. The back foot comes off its toe, passes the front
 * one and is set down in front of it on the off side, chest to the bowler and
 * the front heel up behind him, walked through the ball. He steps back out of
 * it, a foot at a time, on the way home.
 *
 * Handed what it needs of `Batter.ts`, as `wristFlick.ts` is.
 */
import { MathUtils, Vector3 } from 'three';
import type { Fit, Pose } from './Batter';
import { across3, crossMeeting, FULL_HEAD, ridden, strokeAt, elbowsAt, type CrossKeys, type ElbowKeys } from './pull';
import { drivenKeys } from './squareDrive';

type Point = readonly [number, number, number];
type Flowing = (keys: CrossKeys, age: number) => Pose;

/** From the swipe, in milliseconds. */
export const ON = { top: 70, plant: 85, drop: 135, impact: 165, through: 200, hands: 292, level: 385, over: 470, finish: 560, hold: 690, home: 1060 } as const;
export const ON_CONTACT_MS = ON.impact, ON_TOTAL_MS = ON.home;
/** The line it is drawn at, leg stump's, and how far in front of the crease the ball is met. */
export const ON_LINE = -.14, ON_MEETS_AT = .24;

const smooth = MathUtils.smoothstep, lerp = MathUtils.lerp;
/** The flat at the ball: the bowler, a shade to leg. */
const FACE: Point = [-.22, .05, .97];

export function onKeys(GUARD: Pose, from: Pose, home: Pose): CrossKeys {
  const drawn: Parameters<typeof drivenKeys>[3] = [], C = ON;
  const key = (time: number, hip: Point, chest: Point, yaw: number, face: number, look: number, grip: Point, toe: Point, flat?: Point) => { drawn.push({ time, hip, chest, yaw, face, look, grip, toe, flat }); };
  // The bat stood up by the back hip while he steps, his head already going out over the ball.
  key(C.top, [-.05,.915,.06], [.078,1.24,.159], 1.311, .1, .16, [.363,.991,.091], [.2,.93,-.239]);
  key(108, [-.045,.912,.11], [.111,1.232,.246], 1.242, .12, .24, [.386,.952,.17], [.26,.814,-.432]);
  // Dropped behind the hands and straight down.
  key(C.drop, [-.04,.91,.15], [.134,1.229,.313], 1.133, .14, .32, [.377,.931,.371], [.331,.07,-.882]);
  key(C.impact, [-.035,.908,.185], [.153,1.221,.345], 1.164, .14, .36, [.251,1.037,.662], [-.02,-.941,-.337]);
  // The hands up first, the blade hanging under them with its flat to the bowler.
  key(C.through, [-.025,.908,.215], [.143,1.218,.359], .864, .12, .34, [.194,1.133,.797], [-.048,-.96,.254], [-.227,.259,.995]);
  key(240, [-.01,.91,.255], [.14,1.231,.374], .68, .1, .28, [.155,1.29,.852], [-.097,-.89,.39], [-.217,.38,.957]);
  key(C.hands, [.01,.915,.32], [.13,1.26,.398], .42, .06, .18, [.064,1.482,.879], [-.149,-.77,.58], [-.222,.58,.849]);
  key(340, [.03,.92,.395], [.094,1.271,.434], .22, .05, .12, [-.077,1.659,.813], [-.071,-.609,.799], [-.157,.8,.403]);
  // The toe up at the bowler, and on over the front shoulder.
  key(C.level, [.045,.925,.455], [.074,1.273,.475], .067, .07, .1, [-.15,1.76,.796], [.14,-.291,.987], [-.111,.979,.164]);
  key(430, [.05,.93,.5], [.104,1.302,.511], -.214, .07, .08, [-.216,1.729,.791], [.56,.4,.52], [-.42,.86,-.21]);
  key(C.over, [.055,.932,.525], [.128,1.316,.526], -.269, .07, .08, [-.25,1.627,.768], [.62,.66,-.229], [-.7,.68,-.05]);
  key(515, [.055,.933,.54], [.148,1.328,.531], -.42, .07, .08, [-.25,1.498,.692], [.535,.739,-.256], [-.67,.66,-.014]);
  key(C.finish, [.055,.933,.545], [.138,1.327,.52], -.428, .07, .08, [-.25,1.421,.675], [.364,.566,-.576], [-.69,.63,-.034]);
  key(C.hold, [.055,.933,.545], [.138,1.327,.52], -.428, .07, .08, [-.25,1.421,.675], [.364,.566,-.576], [-.69,.63,-.034]);
  // Stepped back out of it, the bat stood up in front of him and let down into his guard.
  key(770, [.045,.915,.38], [.073,1.326,.424], .058, .02, .05, [-.102,1.402,.858], [.236,.945,-.02], [-.791,.338,.51]);
  key(840, [.02,.905,.19], [.052,1.303,.297], .359, 0, 0, [.109,1.295,.77], [.368,.863,-.12], [-.229,.229,.946]);
  key(910, [-.01,.91,.08], [.035,1.285,.17], .74, 0, 0, [.221,1.166,.517], [.337,.856,-.36], [.565,.121,.816]);
  key(980, [-.035,.93,.05], [.031,1.28,.08], 1.06, 0, 0, [.252,1,.279], [.38,.77,-.5], [.912,-.228,.342]);
  return drivenKeys(GUARD, from, home, drawn, C.impact, FACE, C.home);
}
/** The lowest the middle of the bat goes: lower, the blade ran through the front shoe just after the ball, and a yorker is dug out lower down the blade. */
export const ON_LOWEST = .37;
/** And the highest: past it the hands come up into the grille, and one up at the thigh is met a little higher up the blade. */
export const ON_HIGHEST = .55;
export const onMeeting = (keys: CrossKeys, ball: Vector3, flowing: Flowing) => {
  if (ball.y > ON_HIGHEST) ball = ball.clone().setY(ON_HIGHEST);
  else if (ball.y < ON_LOWEST) {
    // Up the lean of the blade from the ball, so it is on the flat of it still: a fifth of the way, as more brought the back arm into his chest.
    const { bat, batUp } = keys.find(key => key.time === ON.impact)!.pose, up = bat ? new Vector3(0, 1, 0).applyQuaternion(bat) : new Vector3(...batUp).normalize();
    const by = (ON_LOWEST - ball.y) / up.y;
    ball = new Vector3(ball.x + up.x * by * .2, ON_LOWEST, ball.z + up.z * by * .2);
  }
  // Down over a fuller one.
  const under = Math.max(0, .54 - ball.y), low: Record<number, number> = { 108: .4, [ON.drop]: .8, [ON.impact]: 1, [ON.through]: .9, 240: .5, [ON.hands]: .15 };
  const down = (p: Point, by: number): Point => [p[0], p[1] - by, p[2]];
  keys = keys.map(({ time, pose }) => ({ time, pose: low[time] ? { ...pose, hip: down(pose.hip, .30 * under * low[time]), chest: down(pose.chest, .50 * under * low[time]) } : pose }));
  return crossMeeting(keys, ball, ON.impact, { 108: .2, [ON.drop]: .6, [ON.impact]: 1, [ON.through]: .75, 240: .35 }, flowing);
};

const mixed = (from: Point, to: Point, by: number): Point => [lerp(from[0], to[0], by), lerp(from[1], to[1], by), lerp(from[2], to[2], by)];
/** The boot's ankle for a toe kept where it is, `pitch` up on it: from the toe back. */
const sole = (pitch: number) => .225 * Math.cos(2.4 * pitch) - .07 * Math.sin(2.4 * pitch);
/** Which way each elbow is out from its arm, the top hand's first, by the time from the swipe. */
const ELBOWS: ElbowKeys = [
  [0, [.26, -1.44, .97], [-.18, -.43, -1.5]],
  [95, [.41, -1.47, .55], [-.33, -.1, -1.7]],
  [130, [-.26, -1.86, 1.21], [.28, -.24, -1.36]],
  [165, [-.46, -.94, 1.45], [.97, -.65, -.84]],
  [200, [-.59, -.06, .62], [1.55, -.44, -.28]],
  [240, [-.98, .66, .28], [1.36, -.56, .04]],
  [292, [-1.29, .87, .42], [1.16, -.58, .16]],
  [340, [-1.09, .93, .59], [1.18, -.64, .13]],
  [385, [-.64, -.18, .62], [1.18, -.51, -.09]],
  [430, [-1.2, -.2, .3], [.96, -.66, .22]],
  [480, [-1.2, -.7, .2], [.74, -.57, 1.02]],
  [560, [-1, -1, .1], [.4, -.29, 1.23]],
  [690, [-1, -1, .1], [.4, -.29, 1.23]],
  [770, [-.96, -.4, .2], [.34, -.27, 1.14]],
  [850, [-.9, .2, .35], [.62, -.45, .78]],
  [980, [-.9, .75, .35], [.89, -.8, .31]],
];
/** The shot, `t` after the swipe: see `suplaPose`, whose shape this is. */
export function onPose(keys: CrossKeys, t: number, GUARD: Pose, flowing: Flowing,
  across: number, contact: number, duration: number): { pose: Pose; age: number; fit: Fit } {
  const { top, plant, impact, finish, hold, home } = ON;
  const p = strokeAt(keys, t, finish, hold, flowing);
  if (t < plant) ridden(p, keys, true, smooth(t, 0, plant));
  else if (t > 770 && t < home) ridden(p, keys, false, 1 - smooth(t, 770, home));
  // The short stride, down before the bat comes; the heel up once he has walked past it; stepped back last.
  const step = smooth(t, 0, plant), back = smooth(t, 855, 985), planted = step - back;
  p.toe = .22 * (smooth(t, 345, 480) - smooth(t, 715, 800));
  p.frontFootYaw = lerp(GUARD.yaw * .77, .30, planted);
  p.frontFoot = [lerp(-.10, -.02, planted), .08 + .06 * Math.sin(Math.PI * step) + .05 * Math.sin(Math.PI * back), lerp(.27, .50, planted)];
  // The back boot: up on its toe through the ball, then lifted past the front one and set down ahead of it, on the off side.
  const pivot = smooth(t, 60, 215), peel = smooth(t, 85, 225), walk = smooth(t, 232, 392), away = smooth(t, 712, 905);
  const pitch = .27 * peel * (1 - smooth(t, 290, 385)), yaw = lerp(lerp(1.38, .80, pivot), .12, walk);
  const from: Point = [-.13 + .225 * Math.sin(1.38) - sole(pitch) * Math.sin(yaw), 0, -.25 + .225 * Math.cos(1.38) - sole(pitch) * Math.cos(yaw)];
  const spot = mixed(from, [.26, 0, .68], walk), guard: Point = [-.13, 0, -.25];
  p.heel = pitch; p.backFootYaw = lerp(yaw, 1.38, away);
  p.backFoot = [lerp(spot[0], guard[0], away), .08 + .09 * Math.sin(Math.PI * walk) + .07 * Math.sin(Math.PI * away), lerp(spot[2], guard[2], away)];
  p.stride = planted;
  if (across) {
    const over = across * (smooth(t, 0, 115) - smooth(t, 760, 960));
    p.hip = across3(p.hip, over); p.chest = across3(p.chest, over); p.grip = across3(p.grip, over);
    p.frontFoot = across3(p.frontFoot, across * planted); // Half way over with the stride, so his back leg is never stretched and the bat comes down clear of it; the rest before it comes past the front one, so neither boot treads on the other.
    const early = .5 * step;
    p.backFoot = across3(p.backFoot, across * (early + (1 - early) * smooth(t, 226, 305) - smooth(t, 775, 900)));
  }
  const active = smooth(t, 0, top) - smooth(t, 900, 1010);
  p.slide = -.02 * active;
  return { pose: p, fit: {
    weight: smooth(t, 0, top) - smooth(t, 900, home), wristRadius: .105, leadOpening: .16, hipYaw: lerp(p.yaw, .85, .5 * (step - smooth(t, 200, 330))), headRoll: -.10 * (step - back) - .05 * (smooth(t, 385, 520) - smooth(t, 690, 800)), headLift: FULL_HEAD + .02,
    elbows: { weight: active, directions: elbowsAt(ELBOWS, t) },
  }, age: t <= impact ? contact * t / impact : MathUtils.mapLinear(t, impact, home, contact, duration) };
}
