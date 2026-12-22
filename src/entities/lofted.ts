/**
 * The lofted straight drive, version one: Astra's study of a six hit back over
 * the bowler (branch `codex/lofted-straight`), read from a slow-motion replay,
 * and brought onto the game's own swipe and ball here.
 *
 * He loads low on the back leg with the bat up, strides down the line and
 * plants, and drives a vertical bat through the ball without a pause, the back
 * knee almost on the turf. The arms go out long after it, then both hands rise
 * above the helmet, the blade laid level down the pitch after the ball, and he
 * holds it there with his back toe where it was, watching it go. Then the bat
 * comes down in front of him and he steps home.
 *
 * From `load` on every pose, foot, elbow and millisecond is the study's. Before
 * it the study picks the bat up from his guard, which he has already done when
 * the ball is on its way, so here he goes from the stance he swings from
 * straight into the load. Handed what it needs of `Batter.ts`, as `supla.ts` is.
 */
import { MathUtils, Quaternion, Vector3 } from 'three';
import type { Fit, Pose } from './Batter';

type Point = readonly [number, number, number];
export type LoftedKeys = { time: number; pose: Pose }[];

/** The study's clock, in milliseconds. `swipe` is where on it the game's swipe comes. */
export const LOFTED = { swipe: 130, load: 235, plant: 288, impact: 370, reach: 476, high: 670, hold: 916, home: 1380 } as const;
/** From the swipe to the ball, as long as the flick's sixes and the slog sweep wait for it. */
export const LOFTED_CONTACT_MS = LOFTED.impact - LOFTED.swipe;
/** From the swipe to home in his guard. */
export const LOFTED_TOTAL_MS = LOFTED.home - LOFTED.swipe;

/** The bat upright and face to the bowler, tipped back by `pitch`, then fanned and turned, in degrees. */
function blade(pitch: number, fan: number, turn: number) {
  const about = (x: number, y: number, z: number, by: number) => new Quaternion().setFromAxisAngle(new Vector3(x, y, z), MathUtils.degToRad(by));
  const bat = about(0, 1, 0, turn).multiply(about(0, 0, 1, fan)).multiply(about(1, 0, 0, pitch));
  return { bat, batUp: new Vector3(0, 1, 0).applyQuaternion(bat).toArray() as Point, batFace: new Vector3(0, 0, 1).applyQuaternion(bat).toArray() as Point };
}

/** The study's keys, between the pose he swings from and the guard he comes home to. */
export function loftedKeys(GUARD: Pose, from: Pose, home: Pose): LoftedKeys {
  const keys: LoftedKeys = [{ time: LOFTED.swipe, pose: from }];
  const key = (time: number, hip: Point, chest: Point, yaw: number, look: number, grip: Point, pitch: number, fan: number, turn: number, armHinge: number, shoulderLift = 0) => {
    keys.push({ time, pose: { ...GUARD, hip, chest, yaw, look, grip, ...blade(pitch, fan, turn), armHinge, armDrive: 1, leadElbow: .18, shoulderLift } });
  };
  key(LOFTED.load, [-.111,.807,-.085], [.002,1.119,.025], 1.31, .10, [.35,1.108,.084], 139, -12, -6, .08);
  key(LOFTED.plant, [-.104,.733,-.089], [-.019,1.054,.024], 1.22, .04, [.402,1.043,.126], 103, -8, -8, .3);
  key(333, [-.098,.71,-.085], [-.007,1.029,.041], 1.07, .045, [.423,.967,.206], 52, -6, -9, .64);
  // Down through the ball, then the arms out long, the blade catching up with the rising hands.
  key(LOFTED.impact, [-.09,.693,-.036], [.02,1.007,.086], .84, .09, [.36,.98,.30], 0, 0, 0, .86);
  key(412, [-.076,.697,.009], [.042,1.016,.122], .58, .067, [.448,1.041,.578], -46, -9, 2, .64, .025);
  key(LOFTED.reach, [-.044,.727,.089], [.099,1.038,.197], .23, -.08, [.372,1.242,.817], -74, -9, 1, .5, .015);
  key(550, [-.025,.752,.167], [.122,1.068,.14], -.27, -.49, [.227,1.516,.785], -91, 0, -1, .99, .003);
  // Both hands above the helmet, the blade still down the pitch, and held.
  key(LOFTED.high, [-.01,.788,.201], [.161,1.093,.119], -.99, -.74, [.09,1.757,.389], -96, 0, 0, 1.26, .016);
  key(LOFTED.hold, [.007,.801,.212], [.176,1.107,.128], -1.06, -.76, [.103,1.774,.366], -99, 0, 1, 1.3, .018);
  key(1010, [.012,.81,.212], [.167,1.13,.142], -.96, -.70, [.068,1.74,.523], -107, 0, 2, 1.27, .014);
  key(1110, [.002,.842,.16], [.107,1.178,.166], -.02, -.15, [.194,1.29,.803], -75, -4, 1, .72, .012);
  key(1210, [-.016,.884,.09], [.091,1.216,.159], .69, .04, [.406,.929,.564], -4, -5, -9, .6);
  key(1300, [-.038,.92,.014], [.055,1.266,.08], 1.1, .02, [.349,.919,.26], 86, -15, -12, .04);
  keys.push({ time: LOFTED.home, pose: home });
  return keys;
}

/** How far down the blade from the hands the study meets the ball; the blade's toe from the hands; and how far that is kept off the turf. */
const BLADE = .44, TOE = .834, TOE_CLEAR = .03;
/** How much of the way to the ball each key round it goes. */
const REACH: Record<number, number> = { 333: .7, [LOFTED.impact]: 1, 412: .7, [LOFTED.reach]: .25 };
/**
 * The keys taken to the game's own ball, at `ball` in the rig's space: the
 * study's is a stock ball at the knee, and the fuller one and a yorker come
 * lower, so round the ball the hands go down to it, the bat staying upright.
 */
export function loftedMeeting(keys: LoftedKeys, ball: Vector3): LoftedKeys {
  const [x, y, z] = keys.find(k => k.time === LOFTED.impact)!.pose.grip;
  const by = [ball.x - x, Math.max(ball.y + BLADE, TOE + TOE_CLEAR) - y, ball.z - z];
  return keys.map(({ time, pose }) => {
    const share = REACH[time];
    return { time, pose: share ? { ...pose, grip: [0, 1, 2].map(a => pose.grip[a] + by[a] * share) as unknown as Point } : pose };
  });
}

const smooth = MathUtils.smoothstep;
/** The shot at `t` on the study's clock: see `suplaPose`, whose shape this is. */
export function loftedPose(keys: LoftedKeys, t: number, GUARD: Pose, flowing: (keys: LoftedKeys, age: number) => Pose,
  across: number, contact: number, duration: number): { pose: Pose; age: number; fit: Fit } {
  const p = { ...flowing(keys, t) };
  const stride = smooth(t, 143, LOFTED.plant), reset = smooth(t, 1100, 1340), planted = stride - reset;
  p.frontFoot = [-.1 + .095 * planted, .08 + .086 * Math.sin(Math.PI * stride) + .09 * Math.sin(Math.PI * reset), .27 + .292 * planted];
  p.frontFootYaw = MathUtils.lerp(GUARD.yaw * .77, .105, planted);
  // The back boot turns on to its toe as he loads, and pivots about that toe through the drive.
  const pivot = smooth(t, LOFTED.swipe, LOFTED.load) - smooth(t, 988, 1160);
  const pitch = .48 * pivot + .4 * (smooth(t, LOFTED.plant, 435) - smooth(t, 988, 1160));
  const sole = .225 * Math.cos(pitch) - .07 * Math.sin(pitch);
  p.heel = pitch / 2.4;
  p.backFootYaw = MathUtils.lerp(1.38, .22, pivot);
  p.backFoot = [MathUtils.lerp(-.13, -.086 - sole * Math.sin(.22), pivot), .08 + .037 * Math.sin(Math.PI * pivot), MathUtils.lerp(-.25, -.312 - sole * Math.cos(.22), pivot)];
  p.stride = smooth(t, 136, LOFTED.plant) - smooth(t, 1160, 1358);
  if (across) {
    const shift = (q: Point, by: number): Point => [q[0] + across * by, q[1], q[2]];
    // Home with the back foot's step, so neither leg is left behind.
    const over = smooth(t, LOFTED.swipe, LOFTED.plant) - smooth(t, 960, 1200);
    p.frontFoot = shift(p.frontFoot, planted); p.backFoot = shift(p.backFoot, pivot);
    p.hip = shift(p.hip, over); p.chest = shift(p.chest, over); p.grip = shift(p.grip, over);
  }
  const swing = smooth(t, LOFTED.swipe, 225) - smooth(t, 1230, 1365);
  const high = smooth(t, 395, 620) - smooth(t, 1020, 1200), press = smooth(t, 145, 273) - smooth(t, 375, 491);
  p.face = .38 * press; p.slide = -.019 * swing;
  return { pose: p, fit: {
    weight: swing, wristRadius: .108, leadOpening: .16, headLift: .057, headRoll: -.04,
    hipYaw: MathUtils.lerp(p.yaw, .34, smooth(t, 190, 484) - smooth(t, 1120, 1340)),
    elbows: { weight: swing, directions: [
      [-1 + .75 * press + .06 * high, .28 - .09 * press + .36 * high, .75 - high * 1.49 + 1.53 * press],
      [1 - 1.9 * high + .32 * press, -.72 + .22 * high, .27 + 1.94 * high - .77 * press]] },
  }, age: t <= LOFTED.impact ? smooth(t, 124, LOFTED.impact) * contact : MathUtils.mapLinear(t, LOFTED.impact, LOFTED.home, contact, duration) };
}
