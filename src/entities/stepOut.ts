/**
 * The charge over cover's version two, Astra's step-out six: two steps down
 * the pitch, not one, and the ball hit off the second with him right out at
 * it. The front foot takes a short step, the back one is gathered up behind it
 * with the hands still low, and he pushes off it into the long stride as the
 * bat goes up behind his shoulder. Down on the heel, the blade released through
 * the ball, both hands on up over the front shoulder; the back leg swings
 * across behind the front pad and comes round in front to catch him. Held
 * there, then stepped back to his crease.
 *
 * Read by Astra from a broadcast clip (thirty frames a second, from in front),
 * the way back Astra's own. Theirs goes straight; here the flat of the blade is
 * opened to cover through the ball (`OPEN`), which is where the swipe sends it.
 * Theirs too are his hands low to a ball at the shin: the game's is nearly up
 * to the knee where he meets it, so he stands that much taller through it.
 *
 * The keys are on the ground he covers, from his guard at nought. The rig
 * itself goes down the pitch in the game, so `down` says how far it has gone
 * and the pose is given from there.
 */
import { MathUtils, Quaternion, Vector3 } from 'three';
import type { Fit, Pose } from './Batter';
import { crossMeeting, FULL_HEAD, strokeAt, type CrossKeys } from './pull';
import { studyFinish, studyMoment, studyTime, studyTotal, type StudyClock } from './studyClock';

type Point = readonly [number, number, number];
type Flowing = (keys: CrossKeys, age: number) => Pose;

/** On the study's own clock. */
const STEP = { swipe: 110, step: 310, gather: 508, plant: 700, impact: 800, lift: 900, high: 1067, finish: 1333, hold: 1570, home: 2740 } as const;
/** The game's: the way in hurried to four tenths of a second, his own speed off the ball, and home when version one is. */
const CLOCK: StudyClock = { swipe: STEP.swipe, meet: STEP.impact, finish: STEP.finish, hold: STEP.hold, home: STEP.home, contactMs: 400, holdMs: 240, homeMs: 930 };
export const STEP_OUT_CONTACT_MS = CLOCK.contactMs, STEP_OUT_TOTAL_MS = studyTotal(CLOCK), STEP_OUT_FINISH_MS = studyFinish(CLOCK);
/** Beaten, and stumped: straight up out of the finish, where he is. */
export const STEP_OUT_STRANDED_MS = 480;
/** From the swipe, for the pages that draw it. */
export const STEP_OUT = { step: studyMoment(CLOCK, STEP.step), gather: studyMoment(CLOCK, STEP.gather), plant: studyMoment(CLOCK, STEP.plant), lift: studyMoment(CLOCK, STEP.lift),
  high: studyMoment(CLOCK, STEP.high), finish: STEP_OUT_FINISH_MS, hold: studyMoment(CLOCK, STEP.hold) } as const;
/** The line it was drawn at, and how far in front of the crease the ball is met: half a metre further out than version one. */
export const STEP_OUT_LINE = .185, STEP_OUT_MEETS_AT = 1.291;

const smooth = MathUtils.smoothstep, lerp = MathUtils.lerp, rad = MathUtils.degToRad;
/** The ground both feet cover before the stride he hits it off. */
const APPROACH = .365;
/** How much of the way across to the ball his body goes. */
const BODY = .6;
/** How far the flat is opened to cover, in degrees about the handle, by key. */
const OPEN: Record<number, number> = { 757: 14, 778: 22, [STEP.impact]: 26, 818: 26, 838: 22, [STEP.lift]: 12 };
/** How much taller he stands through the ball than the study, by key: hips and chest, in metres. */
const RISE = { hip: .05, chest: .10 }, TALL: Record<number, number> = { 633: .3, [STEP.plant]: .7, 757: 1, 778: 1, [STEP.impact]: 1, 818: 1, 838: .85, [STEP.lift]: .5, 980: .15 };

export function stepOutKeys(GUARD: Pose, from: Pose, home: Pose): CrossKeys {
  const keys: CrossKeys = [{ time: STEP.swipe, pose: from }];
  // `z` is how far down the pitch hips, chest and hands have gone; the bat by its pitch, its fan across him and its turn, in degrees.
  const key = (time: number, z: number, hip: Point, chest: Point, yaw: number, look: number, grip: Point, pitch: number, fan: number, turn: number, armHinge: number, shoulderLift = 0) => {
    const tall = TALL[time] ?? 0, down = ([x, y, d]: Point, up = 0): Point => [x, y + up * tall, d + z];
    const bat = new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), rad(turn))
      .multiply(new Quaternion().setFromAxisAngle(new Vector3(0, 0, 1), rad(fan)))
      .multiply(new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), rad(pitch)))
      .multiply(new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), rad(OPEN[time] ?? 0)));
    keys.push({ time, pose: { ...GUARD, hip: down(hip, RISE.hip), chest: down(chest, RISE.chest), grip: down(grip), yaw, look, bat,
      batUp: new Vector3(0, 1, 0).applyQuaternion(bat).toArray() as unknown as Point, batFace: new Vector3(0, 0, 1).applyQuaternion(bat).toArray() as unknown as Point,
      leadElbow: .18, armHinge, armDrive: 1, shoulderLift } });
  };
  // A short step with the hands low, and the back foot gathered up behind it.
  key(STEP.step, .214, [-.071,.827,0], [.053,1.142,.096], 1.36, .075, [.356,.968,.127], 132, -28, -9, -.13);
  key(421, .426, [-.094,.872,0], [.057,1.168,.105], 1.41, .11, [.384,1.087,.074], 138, -23, -5, .04);
  key(STEP.gather, .554, [-.112,.839,0], [.055,1.130,.101], 1.42, .14, [.43,1.129,.047], 148, -16, -4, .13);
  // The long stride, the bat up behind the shoulder until the heel is down.
  key(633, .717, [-.137,.793,0], [.046,1.069,.121], 1.38, .16, [.458,1.133,.043], 164, -7, -6, .21);
  key(STEP.plant, .778, [-.154,.744,0], [.026,1.017,.129], 1.22, .17, [.469,1.038,.174], 127, 1, -10, .44);
  // The hands lead the blade, then the wrists let it go through the ball.
  key(757, .829, [-.163,.721,0], [.017,.998,.131], 1.045, .185, [.481,.923,.334], 60, 4, -14, .75);
  key(778, .855, [-.165,.717,0], [.013,.998,.128], .942, .183, [.446,.876,.423], 26, 10, -5, .84);
  key(STEP.impact, .881, [-.165,.719,0], [.012,1.001,.123], .805, .17, [.388,.876,.519], -16, 15, 7, .89);
  key(818, .903, [-.163,.725,0], [.015,1.01,.13], .674, .139, [.359,.944,.612], -46, 20, 15, .82, .005);
  key(838, .929, [-.16,.74,0], [.019,1.03,.134], .493, .048, [.327,1.073,.677], -67, 22, 19, .73, .012);
  key(STEP.lift, .985, [-.151,.785,0], [.032,1.076,.071], .036, -.282, [.184,1.416,.631], -95, 6, 8, .74, .026);
  // Both hands on up over the front shoulder.
  key(980, 1.067, [-.135,.841,0], [.029,1.151,.04], -.55, -.405, [.015,1.683,.513], -108, 1, 6, 1.18, .03);
  key(STEP.high, 1.136, [-.109,.883,0], [.026,1.204,.011], -.783, -.51, [-.044,1.819,.372], -112, 0, 12, 1.26, .032);
  key(1190, 1.198, [-.084,.91,0], [.023,1.247,.013], -.848, -.55, [-.051,1.878,.315], -112, 0, 12, 1.31, .038);
  key(STEP.finish, 1.261, [-.055,.93,0], [.039,1.268,.011], -.83, -.53, [-.054,1.9,.304], -112, 0, 12, 1.3, .038);
  keys.push({ time: STEP.hold, pose: keys[keys.length - 1].pose });
  // Down in front of him and back to his crease.
  key(1710, 1.225, [-.037,.921,0], [.053,1.256,.041], -.674, -.418, [.025,1.832,.482], -97, 0, -9, 1.24, .029);
  key(1840, 1.078, [-.036,.87,0], [.068,1.19,.103], -.02, -.24, [.224,1.38,.767], -73, 0, 2, .77, .01);
  key(1970, .887, [-.061,.846,0], [.043,1.17,.082], .78, -.026, [.403,.962,.494], -7, 3, 1, .68);
  key(2120, .589, [-.074,.876,0], [.032,1.203,.067], 1.14, .024, [.43,.975,.236], 61, -18, -14, .13);
  key(2340, .315, [-.054,.874,0], [.053,1.2,.073], 1.26, .024, [.416,.99,.152], 134, -27, -8, -.17);
  keys.push({ time: STEP.home, pose: home });
  return keys;
}
/** To the game's own ball, the hands making up what is left. */
export const stepOutMeeting = (keys: CrossKeys, ball: Vector3, flowing: Flowing) =>
  crossMeeting(keys, ball, STEP.impact, { [STEP.plant]: .3, 757: .7, 778: .9, [STEP.impact]: 1, 818: .9, 838: .6, [STEP.lift]: .2 }, flowing);

/** Where the feet are on the ground he covers, and how they are set, at `t` on the study's clock. */
function feet(p: Pose, t: number, GUARD: Pose, across: number) {
  const window = (a: number, b: number, c: number, d: number) => smooth(t, a, b) - smooth(t, c, d), arc = (u: number) => 4 * u * (1 - u);
  const first = window(STEP.swipe, STEP.step, 2420, 2670), stride = window(473, STEP.plant, 2020, 2220), gather = window(277, 480, 2220, 2430);
  const kick = window(770, 937, 1015, 1195), follow = window(1040, 1318, 1615, 2165), rise = window(507, 751, 1040, 1285);
  const carry = window(775, 935, 1115, 1318), through = window(1150, 1318, 1615, 2165);
  const yaw = 1.38 - .36 * gather - .91 * follow, pitch = .96 * rise - .61 * window(790, 927, 1010, 1180), pivot = .225 * (1 - Math.cos(pitch)) + .07 * Math.sin(pitch);
  // To a ball off the study's line, over the two steps down and the two back.
  p.frontFoot = [-.1 - .031 * stride + across * (.4 * first + .6 * stride), .08 + .075 * arc(first) + .116 * arc(stride), .27 + APPROACH * first + .634 * stride];
  p.frontFootYaw = lerp(GUARD.yaw * .77, .075, stride);
  p.backFootYaw = yaw; p.heel = pitch / 2.4;
  p.backFoot = [-.13 - .133 * gather - .297 * kick + .536 * follow + pivot * Math.sin(yaw) + across * gather, .08 + .089 * arc(gather) + .117 * kick + .176 * arc(follow),
    -.25 + (.142 + APPROACH) * gather + .385 * carry + 1.083 * through + pivot * Math.cos(yaw)];
}

/** The hips' way down the pitch from his guard to the finish, which the rig's own `stride` is given as. */
const COVERED = 1.291;

/**
 * The shot, `real` milliseconds after the swipe: see `suplaPose`, whose shape
 * this is. `down` is how far down the pitch the rig has gone, `stride` at the
 * finish. `stranded`, if he has been beaten and stumped, is when he was told:
 * he comes up into his guard from there, or from the finish if that is later,
 * and stays where he is.
 */
export function stepOutPose(keys: CrossKeys, real: number, GUARD: Pose, flowing: Flowing,
  across: number, contact: number, duration: number, stride: number, stranded: number | null = null): { pose: Pose; age: number; fit: Fit; down: number } {
  const left = stranded === null ? Infinity : Math.max(stranded, STEP_OUT_FINISH_MS), beaten = real > left;
  const at = studyTime(CLOCK, Math.min(real, left)), from = at >= STEP.finish && at < STEP.hold ? STEP.hold : at, up = beaten ? Math.min(1, (real - left) / STEP_OUT_STRANDED_MS) : 0;
  const t = beaten ? lerp(from, STEP.home, up) : at;
  const s = (a: number, b: number) => smooth(t, a, b), window = (a: number, b: number, c: number, d: number) => s(a, b) - s(c, d);
  const p = strokeAt(keys, t, STEP.finish, STEP.hold, flowing);
  const covered = (pose: Pose) => stride * (pose.hip[2] - GUARD.hip[2]) / COVERED;
  let down = Math.max(0, covered(p));
  // The body goes most of the way to the line of the ball and the hands the rest.
  const over = window(STEP.swipe, STEP.plant, 1700, 2430), near = window(725, STEP.impact, 838, 980);
  feet(p, t, GUARD, across * BODY);
  const shift = (q: Point, by: number): Point => [q[0] + by, q[1], q[2] - down];
  p.hip = shift(p.hip, across * BODY * over); p.chest = shift(p.chest, across * BODY * over); p.grip = shift(p.grip, across * (BODY * over + (1 - BODY) * near));
  p.frontFoot = shift(p.frontFoot, 0); p.backFoot = shift(p.backFoot, 0);
  if (beaten) {
    // Up where he is: one foot and then the other under him.
    const were = { ...p }; feet(were, from, GUARD, across * BODY);
    down = covered(strokeAt(keys, from, STEP.finish, STEP.hold, flowing));
    const back = smooth(up, .1, .6), front = smooth(up, .5, .95), lift = (u: number) => .05 * Math.sin(Math.PI * u);
    const to = (a: Point, b: Point, u: number): Point => [lerp(a[0], b[0], u), lerp(a[1], b[1], u) + lift(u), lerp(a[2] - down, b[2], u)];
    p.backFoot = to(were.backFoot, GUARD.backFoot, back); p.frontFoot = to(were.frontFoot, GUARD.frontFoot, front);
    p.backFootYaw = lerp(were.backFootYaw!, 1.38, back); p.frontFootYaw = lerp(were.frontFootYaw!, GUARD.yaw * .77, front); p.heel = lerp(were.heel, 0, back);
  }
  const active = window(STEP.swipe, 287, 2220, 2530), open = window(580, 926, 1740, 2140), high = window(828, 1030, 1700, 1930), press = window(370, 667, 766, 880);
  p.stride = window(204, 484, 2210, 2510);
  p.slide = -.02 * active;
  p.face = .22 * press + .275 * high + .155 * window(648, 794, 845, 908);
  // The elbows are steered apart from the bat: clear of the blade in the pick-up, and of the grille in the high finish.
  const load = window(235, 346, 419, 585), reach = window(823, 950, 1003, 1099), unwind = window(2130, 2240, 2370, 2520);
  return { pose: p, down, fit: {
    weight: window(STEP.swipe, 250, 2430, STEP.home), roundElbows: true, openStance: true, wristRadius: .108, leadOpening: .16, hipYaw: lerp(p.yaw, .28, open),
    frontToeLift: .147 * window(126, 241, 255, STEP.step) + .195 * window(511, 626, 644, STEP.plant) + .22 * window(1210, STEP.finish, STEP.hold, 1720),
    headForward: -.058 * press - .038 * high - .053 * window(823, 920, 975, 1100), headLift: FULL_HEAD + .033 + .013 * active + .015 * press, headRoll: -.04 + .143 * high + .156 * window(380, 762, 843, 921),
    elbows: { weight: active, directions: [
      [-1 + .75 * press + .06 * high, .28 - .54 * press + .36 * high + 1.03 * window(711, 788, 815, 902), .75 - high * 1.49 + 1.53 * press],
      [1 - 1.9 * high + .81 * load + 1.44 * reach + 1.3 * press, -.72 + .22 * high - .32 * reach + .81 * press + .52 * load + 1.22 * unwind, .27 + 1.94 * high - 1.9 * press - 1.21 * load + 2.5 * reach - 2.13 * unwind],
    ] },
  }, age: real <= STEP_OUT_CONTACT_MS ? contact * Math.max(0, real) / STEP_OUT_CONTACT_MS : MathUtils.mapLinear(real, STEP_OUT_CONTACT_MS, stranded === null ? STEP_OUT_TOTAL_MS : left + STEP_OUT_STRANDED_MS, contact, duration) };
}
