/**
 * The pick-up six: the other way version one of the flick is hit for six,
 * beside the Supla shot (`supla.ts`), read frame by frame from a clip of Rohit
 * Sharma's off Willey at Bristol in 2018, which shows the one ball three times:
 * from the bowler's end at full speed, square on the leg side in slow motion,
 * and from the stumps behind him. The bowler's end gives the time, the leg side
 * how far down the pitch everything is, and the two ends how far across, so
 * nothing here had to be guessed off a single view. A frame of the slow motion
 * is eight milliseconds of the stroke.
 *
 * A long stride straight down the pitch, the bat high behind the back shoulder;
 * the bat brought down level behind him and then upright, met out in front of
 * the front pad with his head over to the off side; and picked up off the pads
 * with the wrists, both arms long down the pitch, the chest coming round to the
 * bowler. The back leg comes off the ground and kicks up behind him until the
 * shin is level, all of him on the front foot, and the hands stop in front of
 * his face with the blade across the front of the helmet, its toe up and out to
 * off. It is never wrapped. Then the back leg swings through and lands in front
 * of him, and he steps back into his crease.
 *
 * Handed what it needs of `Batter.ts`, as `supla.ts` is.
 */
import { MathUtils, Vector3 } from 'three';
import type { Fit, Pose } from './Batter';

type Point = readonly [number, number, number];
export type PickupKeys = { time: number; pose: Pose }[];

/** From the swipe to the ball: the Supla shot's wait, and all but the clip's own from the start of the stride. */
export const PICKUP_CONTACT_MS = 240;
/** The clip's moments, in milliseconds from the ball. The way home after `land` is authored: the clip has him run on. */
export const PICKUP = {
  plant: -128, top: -112, level: -48, drop: -16, ball: 0, long: 80, flat: 136, kick: 248, finish: 352, land: 528, home: 1260,
} as const;
/** From the swipe to home in his guard. */
export const PICKUP_TOTAL_MS = PICKUP_CONTACT_MS + PICKUP.home;
/** How far down the pitch from the crease it meets the ball: past the front toe, as the clip has it. */
export const PICKUP_MEETS_AT = .62;

/** Where the front foot is planted; and the back foot, once it has swung through. */
const PLANT: Point = [.10, .08, .585], LANDED: Point = [.45, .08, 1.12];

/** A bat with its toe out along `toe` from the hands and its flat face as near `face` as that allows. */
function bat(toe: Point, face: Point) {
  const up = new Vector3(...toe).normalize().negate(), look = new Vector3(...face);
  look.addScaledVector(up, -look.dot(up)).normalize();
  return { batUp: up.toArray() as Point, batFace: look.toArray() as Point };
}

/** The keys, between the pose he swings from and the guard he comes home to: the frame of the slow motion each is read from beside it. */
export function pickupKeys(GUARD: Pose, from: Pose, home: Pose): PickupKeys {
  const keys: PickupKeys = [{ time: -PICKUP_CONTACT_MS, pose: from }];
  const key = (time: number, hip: Point, chest: Point, yaw: number, face: number, look: number, grip: Point, toe: Point, flat: Point, leadElbow = 0) => {
    keys.push({ time, pose: { ...GUARD, hip, chest, yaw, face, look, grip, ...bat(toe, flat), leadElbow } });
  };
  // f228: the front foot flat, the weight going on to it, the bat at its highest behind the back shoulder.
  key(PICKUP.top, [-.05,.875,.20], [.10,1.155,.34], 1.17, .02, .14, [.36,.98,.18], [.445,.84,-.32], [.35,-.35,-.85], -.12);
  // f236: the hands gone through to the front knee, the bat level behind them.
  key(PICKUP.level, [-.03,.885,.31], [.145,1.165,.44], .92, .04, .24, [.44,.89,.54], [.27,.02,-.96], [0,-1,0], .10);
  // f240: down past the off side of the pad.
  key(PICKUP.drop, [-.02,.895,.37], [.16,1.17,.505], .70, .04, .27, [.34,.90,.83], [.20,-.86,-.48], [-.25,-.45,.85], .20);
  // f242: upright, out in front of the pad, the face closing to midwicket, the head over to off.
  key(PICKUP.ball, [-.015,.90,.41], [.165,1.175,.545], .55, .02, .28, [.22,.90,.94], [0,-1,.02], [-.62,0,.78], .24);
  // f246, f252: picked up with the wrists, the arms going out long and the front leg straightening under him.
  key(32, [0,.92,.455], [.17,1.19,.605], .38, -.02, .25, [.17,.98,1.08], [-.05,-.83,.55], [-.80,.30,.52], .24);
  key(PICKUP.long, [.025,.94,.52], [.175,1.205,.72], .18, -.08, .18, [.12,1.10,1.26], [-.08,-.45,.89], [-.92,.32,.24], .20);
  // f259: flat, straight at the bowler, both arms out, the back foot in the air behind him.
  key(PICKUP.flat, [.05,.955,.575], [.175,1.225,.785], .02, -.16, .10, [.10,1.24,1.36], [.05,.03,1], [-.97,.20,.05], .14);
  // f267, f273: the toe comes up and across the front of him; the back shin level, the front leg straight.
  key(200, [.06,.96,.62], [.175,1.235,.825], -.08, -.24, .02, [.07,1.335,1.40], [.38,.40,.84], [-.60,.75,-.12], .10);
  key(PICKUP.kick, [.075,.96,.655], [.175,1.24,.855], -.12, -.32, -.05, [.045,1.385,1.42], [.60,.60,.53], [-.40,.75,.40], .08);
  // f286: held there, the hands in front of the front shoulder, the toe up and out to off across the front of the helmet.
  key(PICKUP.finish, [.11,.945,.78], [.19,1.235,.965], -.14, -.44, -.12, [.05,1.41,1.53], [.76,.64,-.05], [-.28,.50,.82], .08);
  // f308: down on the back foot in front of him, still leaning after it, the bat up.
  key(PICKUP.land, [.21,.92,.96], [.27,1.22,1.12], -.05, -.46, -.10, [.14,1.375,1.68], [.72,.68,-.10], [-.28,.40,.87], .04);
  // Home: the bat let down in front of his chest as he steps back.
  key(740, [.16,.925,.72], [.21,1.255,.79], .28, -.30, .0, [.36,1.14,1.24], [.62,.76,-.18], [-.10,.30,.95], -.06);
  key(960, [.04,.93,.34], [.10,1.265,.38], .74, -.10, .02, [.36,1.00,.62], [.52,.74,-.42], [.30,.25,.92], -.20);
  keys.push({ time: PICKUP.home, pose: home });
  return keys;
}

/** How far down the blade from the hands the ball is met; the blade's toe from the hands; and how far that is kept off the turf. */
const BLADE = .47, TOE = .834, TOE_CLEAR = .03;
/** How much of the way to the ball each key round it goes. */
const REACH: Record<number, number> = { [PICKUP.level]: .35, [PICKUP.drop]: .85, [PICKUP.ball]: 1, 32: .85, [PICKUP.long]: .25 };
/**
 * The keys taken to the game's own ball, at `ball` in the rig's space: the
 * clip's was a full one at the shin, and a stock ball comes through higher, so
 * round the ball the hands go up or down to it, the bat staying upright, and
 * the body gives or rises a little with them.
 */
export function pickupMeeting(keys: PickupKeys, ball: Vector3): PickupKeys {
  const at = keys.find(k => k.time === PICKUP.ball)!.pose, up = new Vector3(...at.batUp).normalize();
  const grip = ball.clone().addScaledVector(up, Math.max(BLADE, (TOE_CLEAR + TOE * up.y - ball.y) / up.y));
  const by = grip.sub(new Vector3(...at.grip)), give = by.y * .18;
  return keys.map(({ time, pose }) => {
    const share = REACH[time];
    if (!share) return { time, pose };
    return { time, pose: { ...pose,
      grip: [pose.grip[0] + by.x * share, pose.grip[1] + by.y * share, pose.grip[2] + by.z * share],
      hip: [pose.hip[0], pose.hip[1] + give * share, pose.hip[2]], chest: [pose.chest[0], pose.chest[1] + give * share, pose.chest[2]] } };
  });
}

/** The back foot off the ground: when, where its ankle is, and how far the shoe is pitched over, its sole to the keeper. */
const SWING: readonly [number, Point, number][] = [
  [56, [-.13,.21,-.10], 1.05], [PICKUP.flat, [-.17,.32,-.06], 1.30], [200, [-.19,.44,-.01], 1.52], [PICKUP.kick, [-.17,.49,.07], 1.58],
  [300, [-.05,.48,.17], 1.50], [PICKUP.finish, [.17,.37,.34], 1.22], [408, [.36,.27,.60], .85], [464, [.43,.16,.88], .30], [PICKUP.land, LANDED, 0],
];
const smooth = MathUtils.smoothstep;
const arc = (t: number, start: number, end: number) => Math.sin(Math.PI * smooth(t,start,end));
/** From the hip to the ankle with the knee as good as straight. */
const LEG = .866;
/** How far a boot pitched up on its toe lifts its ankle, as the leg solver has it. */
const lift = (pitch: number) => .225 * Math.sin(pitch) + .07 * (Math.cos(pitch) - 1);
/** Through `SWING` at `t`, smoothly. */
function swung(t: number) {
  const i = Math.max(0, SWING.findIndex(([time]) => time > t) - 1), n = SWING.length - 1;
  const value = (k: number, axis: number) => axis < 3 ? SWING[k][1][axis] : SWING[k][2];
  const slope = (k: number, axis: number) => k === 0 ? (value(1, axis) - value(0, axis)) / (SWING[1][0] - SWING[0][0]) * .6 : k === n ? 0
    : (value(k + 1, axis) - value(k - 1, axis)) / (SWING[k + 1][0] - SWING[k - 1][0]);
  const [from] = SWING[i], [to] = SWING[i + 1], d = to - from, u = (t - from) / d;
  return [0, 1, 2, 3].map(a => (2*u*u*u - 3*u*u + 1) * value(i, a) + (u*u*u - 2*u*u + u) * d * slope(i, a) + (-2*u*u*u + 3*u*u) * value(i + 1, a) + (u*u*u - u*u) * d * slope(i + 1, a));
}

/** The shot at `t` milliseconds from the ball: see `suplaPose`, whose shape this is. */
export function pickupPose(keys: PickupKeys, t: number, GUARD: Pose, flowing: (keys: PickupKeys, age: number) => Pose,
  across: number, contact: number, duration: number): { pose: Pose; age: number; fit: Fit } {
  const p = { ...flowing(keys, t) };
  const back = GUARD.backFoot, front = GUARD.frontFoot;
  // The front foot: a long stride, planted before the bat comes down and not moved again until he goes home.
  const stride = smooth(t, -232, PICKUP.plant), gone = smooth(t, 790, 1010);
  p.frontFoot = [0, 1, 2].map(a => MathUtils.lerp(front[a], PLANT[a], stride - gone)) as unknown as Point;
  p.frontFoot = [p.frontFoot[0], .08 + .075 * arc(t, -232, PICKUP.plant) + .07 * arc(t, 790, 1010), p.frontFoot[2]];
  p.frontFootYaw = MathUtils.lerp(GUARD.yaw * .77, .30, stride - gone);
  // Its heel comes up as he goes past it.
  p.toe = .30 * (smooth(t, 380, PICKUP.land) - smooth(t, 600, 760));
  // The back foot: up on its toe, which stays where it stood, then off the ground, through and down in front of him.
  if (t < SWING[0][0]) {
    const pitch = 1.05 * smooth(t, -150, 20), turned = 1.38 - .75 * smooth(t, -90, 50), sole = .225 * Math.cos(pitch) - .07 * Math.sin(pitch);
    p.heel = pitch / 2.4; p.backFootYaw = turned;
    const toe = [back[0] + .225 * Math.sin(1.38), back[2] + .225 * Math.cos(1.38)];
    const stood: Point = [toe[0] - sole * Math.sin(turned), .08, toe[1] - sole * Math.cos(turned)];
    const [x, y, z] = SWING[0][1], off = smooth(t, 16, SWING[0][0]);
    p.backFoot = [MathUtils.lerp(stood[0], x, off), MathUtils.lerp(.08, y - lift(1.05), off), MathUtils.lerp(stood[2], z, off)];
  } else if (t < PICKUP.land) {
    const [x, y, z, pitch] = swung(t);
    p.heel = pitch / 2.4; p.backFoot = [x, y - lift(pitch), z];
    p.backFootYaw = MathUtils.lerp(.63, .25, smooth(t, SWING[0][0], 300));
  } else {
    // Two steps back: to beside the front foot, and, once that has gone, to where he stood.
    const one = smooth(t, 600, 820), two = smooth(t, 980, 1200), beside: Point = [.42, .08, .34];
    p.heel = 0; p.backFootYaw = MathUtils.lerp(.25, 1.38, smooth(t, 700, 1200));
    p.backFoot = [0, 1, 2].map(a => MathUtils.lerp(MathUtils.lerp(LANDED[a], beside[a], one), back[a], two)) as unknown as Point;
    p.backFoot = [p.backFoot[0], .08 + .09 * arc(t, 600, 820) + .07 * arc(t, 980, 1200), p.backFoot[2]];
  }
  p.stride = smooth(t, 420, 620) - smooth(t, 1060, PICKUP.home);
  p.slide = -.028 * (smooth(t, -100, -20) - smooth(t, 600, 900));
  if (across) {
    const over = smooth(t, -220, -110) - smooth(t, 700, 1200), shift = (q: Point, by: number): Point => [q[0] + by, q[1], q[2]];
    p.frontFoot = shift(p.frontFoot, across * (stride - gone));
    p.backFoot = shift(p.backFoot, across * (smooth(t, -200, -80) - smooth(t, 600, 820)));
    p.hip = shift(p.hip, across * over); p.chest = shift(p.chest, across * over); p.grip = shift(p.grip, across * over);
  }
  const weight = smooth(t, -240, -120) - smooth(t, 960, PICKUP.home);
  // The hips go round after the chest.
  const hipYaw = p.yaw + .22 * (smooth(t, -60, 40) - smooth(t, 120, 320));
  // The back leg is at full stretch as it comes off the ground, and no longer than it is: the boot is drawn along after the hip.
  const turnedBy = MathUtils.lerp(p.yaw, hipYaw, weight), pitch = p.heel * 2.4, ankle = new Vector3(p.backFoot[0], p.backFoot[1] + lift(pitch), p.backFoot[2]);
  const joint = new Vector3(p.hip[0] + .135 * Math.cos(turnedBy), p.hip[1] - .045, p.hip[2] - .135 * Math.sin(turnedBy));
  const leg = ankle.sub(joint), long = leg.length();
  if (long > LEG) { leg.multiplyScalar(LEG / long).add(joint); p.backFoot = [leg.x, Math.max(.08, leg.y - lift(pitch)), leg.z]; }
  return { pose: p, age: t < 0 ? MathUtils.mapLinear(t, -PICKUP_CONTACT_MS, 0, 0, contact) : MathUtils.mapLinear(t, 0, PICKUP.home, contact, duration), fit: {
    wristRadius: .108, leadOpening: .14, weight,
    hipYaw, headRoll: -.04 - .12 * (smooth(t, -120, 0) - smooth(t, 120, 300)),
    elbows: { weight: 0, directions: [[-1, .2, .2], [1, -.6, .2]] },
  } };
}
