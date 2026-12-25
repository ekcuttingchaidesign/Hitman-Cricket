/**
 * The pull's version three: Astra's study of it (branch `codex/pull-shot`,
 * `PullShot.ts` there), read frame by frame from Rohit Sharma's off Wood and
 * brought on to the game's own swipe and ball here.
 *
 * The bat up by the back shoulder and the front toe opened; the blade swept
 * across the rising ball with the hands leading it, the chin down after the
 * ball as the bottom arm goes under it; round on the back toe and rocked on to
 * the front heel, and the blade wrapped behind the helmet, both hands high
 * beside his ear, held nearly level.
 *
 * Every pose from `load` on is the study's. It is drawn at a bouncer outside
 * off stump, which in the game is hooked: the ones pulled are on the stumps or
 * his body, and its own swing brings the middle of the blade on to middle
 * stump, at the height they come at, sixteen milliseconds after the study's
 * ball. So it is met there (`PULL_CLOCK.meet`) rather than all of him moved
 * across to it. The clock is hurried to sit beside the game's other two pulls
 * (`studyTime`). Handed what it needs of `Batter.ts`, as `supla.ts` is.
 */
import { MathUtils, Quaternion, Vector3 } from 'three';
import type { Fit, Pose } from './Batter';
import { studyTotal, type StudyClock } from './studyClock';

type Point = readonly [number, number, number];
export type CrossKeys = { time: number; pose: Pose }[];
type Flowing = (keys: CrossKeys, age: number) => Pose;

/** The study's moments, in milliseconds. */
export const PULL_STUDY = { load: 440, impact: 568, lift: 720, wrap: 920, finish: 1080, hold: 1390, home: 2070 } as const;
/** And the game's hold of them: the ball as soon as version two's, and home in as long. The study holds 310 and takes 680 to come home. */
export const PULL_CLOCK: StudyClock = { swipe: 340, meet: 584, finish: PULL_STUDY.finish, hold: PULL_STUDY.hold, home: PULL_STUDY.home, contactMs: 200, holdMs: 170, homeMs: 480 };
export const PULL_V3_CONTACT_MS = PULL_CLOCK.contactMs, PULL_V3_TOTAL_MS = studyTotal(PULL_CLOCK);
/** How far down the pitch from the crease it meets the ball: well out in front of him. */
export const PULL_V3_MEETS_AT = .64;
/** How far down the blade from the hands the ball is met, and its middle out from the blade's: as the studies have it. */
export const BLADE = .55, BALL = .059;

const smooth = MathUtils.smoothstep, lerp = MathUtils.lerp, UP = new Vector3(0, 1, 0);

/** The study's keys, between the pose he swings from and the guard he comes home to. */
export function pullKeys(GUARD: Pose, from: Pose, home: Pose): CrossKeys {
  const keys: CrossKeys = [{ time: PULL_CLOCK.swipe, pose: from }], { load, impact, lift, wrap, finish, hold } = PULL_STUDY;
  const key = (time: number, hip: Point, chest: Point, yaw: number, face: number, look: number, grip: Point, batUp: Point, batFace: Point) => {
    keys.push({ time, pose: { ...GUARD, hip, chest, yaw, face, look, grip, batUp, batFace } });
  };
  key(load, [-.04,.858,-.068], [.098,1.174,-.029], 1.12, .13, .115, [.462,1.245,.092], [-.06,-.71,.70], [.82,.42,.49]);
  key(480, [-.036,.863,-.071], [.096,1.18,-.045], .91, .17, .15, [.501,1.207,.214], [-.22,-.39,.89], [.88,.43,.41]);
  key(520, [-.032,.871,-.07], [.095,1.195,-.066], .65, .165, .18, [.46,1.221,.372], [-.615,.241,.748], [.79,.34,.56]);
  // The hands lead the toe, the blade cutting across the line and rising, its face open to midwicket.
  key(impact, [-.027,.888,-.062], [.098,1.214,-.104], .28, .105, .2, [.208,1.313,.476], [-.804,.365,-.47], [-.36,.31,.856]);
  key(610, [-.022,.905,-.056], [.093,1.235,-.132], -.2, -.15, .095, [-.055,1.353,.443], [-.064,.11,-.992], [-.95,.35,.1]);
  key(658, [-.018,.92,-.053], [.087,1.249,-.146], -.56, -.39, -.11, [-.199,1.39,.278], [.74,-.426,-.51], [-.67,-.34,-.78]);
  key(lift, [-.014,.929,-.049], [.078,1.263,-.155], -.934, -.58, -.30, [-.319,1.53,.166], [.825,-.55,-.125], [-.44,-.55,-.76]);
  key(800, [-.009,.932,-.043], [.076,1.266,-.145], -1.085, -.70, -.39, [-.399,1.678,.04], [.174,-.66,.73], [-.72,-.52,-.35]);
  // Both hands beside the ear, the toe falling behind his neck and coming back up to level.
  key(864, [-.008,.932,-.038], [.072,1.266,-.132], -1.08, -.755, -.44, [-.351,1.738,-.142], [-.658,-.02,.749], [-.67,-.36,-.65]);
  key(wrap, [-.008,.931,-.035], [.067,1.267,-.12], -1.093, -.8, -.45, [-.274,1.715,-.216], [-.81,.367,.502], [-.364,.036,-.93]);
  key(978, [-.008,.93,-.033], [.06,1.268,-.107], -1.09, -.82, -.46, [-.276,1.731,-.23], [-.827,.287,.472], [-.28,.04,-.96]);
  key(finish, [-.01,.927,-.032], [.051,1.269,-.096], -1.16, -.855, -.47, [-.325,1.75,-.207], [-.931,.038,.381], [-.26,.045,-.965]);
  keys.push({ time: hold, pose: keys[keys.length - 1].pose });
  // Home, authored: the clip cuts away.
  key(1510, [-.011,.919,-.028], [.047,1.265,-.075], -1.01, -.80, -.38, [-.344,1.714,-.042], [-.53,-.518,.674], [-.756,-.126,-.65]);
  key(1620, [-.015,.914,-.03], [.061,1.257,-.038], -.78, -.585, -.175, [-.335,1.47,.32], [.665,-.705,.24], [-.48,-.71,-.685]);
  key(1740, [-.027,.905,-.028], [.074,1.239,.009], -.09, -.28, -.04, [-.045,1.15,.494], [.45,-.168,-.87], [-.85,.296,-.48]);
  key(1840, [-.039,.914,-.024], [.07,1.252,.031], .705, -.083, .04, [.351,1.019,.443], [-.729,.202,-.655], [-.55,.379,.73]);
  key(1950, [-.046,.933,-.025], [.039,1.273,.034], 1.145, -.01, .025, [.394,.959,.212], [-.698,-.439,.565], [.64,.23,.788]);
  keys.push({ time: PULL_STUDY.home, pose: home });
  return keys;
}

/** Elbow directions by time, the top hand's first. */
export type ElbowKeys = readonly (readonly [number, readonly [number, number, number], readonly [number, number, number]])[];
/** The two elbows' directions `t` into a stroke, eased from one key to the next. */
export function elbowsAt(keys: ElbowKeys, t: number): [[number, number, number], [number, number, number]] {
  const next = Math.max(1, keys.findIndex(k => k[0] >= t)), to = t >= keys[keys.length - 1][0] ? keys[keys.length - 1] : keys[next], from = keys[Math.max(0, keys.indexOf(to) - 1)];
  const by = MathUtils.smoothstep(t, from[0], to[0]);
  const out = (i: 1 | 2) => [0, 1, 2].map(a => MathUtils.lerp(from[i][a], to[i][a], by)) as [number, number, number];
  return [out(1), out(2)];
}
/** Apart either side of the hold, so he comes to rest in it and leaves it from rest. */
export function strokeAt(keys: CrossKeys, t: number, finish: number, hold: number, flowing: Flowing): Pose {
  const held = keys.findIndex(k => k.time === hold);
  return { ...(t <= finish ? flowing(keys.slice(0, held), t) : t <= hold ? keys[held].pose : flowing(keys.slice(held), t)) };
}
/**
 * The keys taken to the game's own ball, at `ball` in the rig's space: what the
 * middle of the blade misses it by at `meet`, the hands make up, in the keys
 * either side by `share`. A centimetre or two at the heights the game bowls.
 */
export function crossMeeting(keys: CrossKeys, ball: Vector3, meet: number, share: Record<number, number>, flowing: Flowing, blade = BLADE): CrossKeys {
  for (let pass = 0; pass < 8; pass++) {
    const { grip, bat } = flowing(keys, meet);
    const by = ball.clone().sub(new Vector3(0, -blade, BALL).applyQuaternion(bat!).add(new Vector3(...grip)));
    keys = keys.map(({ time, pose }) => ({ time, pose: share[time] ? { ...pose, grip: [pose.grip[0] + by.x * share[time], pose.grip[1] + by.y * share[time], pose.grip[2] + by.z * share[time]] } : pose }));
  }
  return keys;
}
export const pullMeeting = (keys: CrossKeys, ball: Vector3, flowing: Flowing) =>
  crossMeeting(keys, ball, PULL_CLOCK.meet, { 480: .3, 520: .7, [PULL_STUDY.impact]: 1, 610: 1, 658: .5 }, flowing);

/** The bat riding the handle up out of his guard, and back into it, into the study's own face by `set`. */
export function ridden(p: Pose, keys: CrossKeys, out: boolean, set: number) {
  const axis = new Vector3(...p.batUp).normalize(), rest = (out ? keys[0] : keys[keys.length - 1]).pose.bat!;
  p.bat = new Quaternion().setFromUnitVectors(UP.clone().applyQuaternion(rest), axis).multiply(rest).slerp(p.bat!, set);
  p.batFace = new Vector3(0, 0, 1).applyQuaternion(p.bat).toArray() as unknown as Point;
}
export const across3 = (p: Point, by: number): Point => [p[0] + by, p[1], p[2]];
/** How far up off his chest the helmet goes for being full size, where the studies draw it at 87%. */
export const FULL_HEAD = .022;
const HEAD_ROOM = .012;

/** The shot at `t` on the study's clock: see `suplaPose`, whose shape this is. */
export function pullPose(keys: CrossKeys, t: number, GUARD: Pose, flowing: Flowing,
  across: number, contact: number, duration: number): { pose: Pose; age: number; fit: Fit } {
  const { swipe } = PULL_CLOCK, { load, impact, finish, hold, home } = PULL_STUDY;
  const p = strokeAt(keys, t, finish, hold, flowing);
  if (t < load) ridden(p, keys, true, smooth(t, swipe, load));
  else if (t > 1950 && t < home) ridden(p, keys, false, 1 - smooth(t, 1950, home));
  const into = smooth(t, swipe, load), weight = into - smooth(t, 1850, home);
  const front = smooth(t, swipe, 475) - smooth(t, 1760, 2010), open = smooth(t, 370, 714) - smooth(t, 1620, 1940), heel = smooth(t, 456, 797) - smooth(t, 1530, 1820);
  p.frontFoot = [-.10 - .019 * front, .08 + .048 * Math.sin(Math.PI * front), .27 + .029 * front];
  p.frontFootYaw = lerp(GUARD.yaw * .77, .098, front);
  // Round on the back toe, which stays where it is in the turf.
  p.backFootYaw = 1.38 - 1.01 * open;
  p.heel = .255 * heel;
  const sole = .225 * Math.cos(2.4 * p.heel) - .07 * Math.sin(2.4 * p.heel);
  p.backFoot = [-.13 + .225 * Math.sin(1.38) - sole * Math.sin(p.backFootYaw), .08, -.25 + .225 * Math.cos(1.38) - sole * Math.cos(p.backFootYaw)];
  p.stride = front;
  if (across) {
    // A ball off middle stump: a step to it, both feet, before the bat comes, and back again on the way home.
    const step = smooth(t, swipe, 500), back = smooth(t, 1560, 1760), lift = .05 * Math.min(1, Math.abs(across) / .15);
    const over = step - smooth(t, 1600, 1950);
    p.hip = across3(p.hip, across * over); p.chest = across3(p.chest, across * over); p.grip = across3(p.grip, across * over);
    p.frontFoot = across3(p.frontFoot, across * front);
    const [x, y, z] = p.backFoot;
    p.backFoot = [x + across * (step - back), y + lift * (Math.sin(Math.PI * step) + Math.sin(Math.PI * back)), z];
  }
  const active = into - smooth(t, 1850, 2050), hit = smooth(t, swipe, 475) - smooth(t, 571, 739), over = smooth(t, 545, 724) - smooth(t, 1620, 1820);
  const loaded = smooth(t, swipe, 400) - smooth(t, 432, 525);
  // The bottom wrist given room to pass the top glove on the way out and on the way back.
  const cross = smooth(t, 580, 657) - smooth(t, 751, 829) + smooth(t, 1570, 1680) - smooth(t, 1730, 1850);
  const drop = smooth(t, 432, 514) - smooth(t, 514, 565), extend = smooth(t, 589, 650) - smooth(t, 733, 805), fold = smooth(t, 725, 929) - smooth(t, 1420, 1620);
  p.slide = -.028 * active;
  // The chin follows the ball, over the collar, as the bottom arm goes under it.
  const pickup = smooth(t, swipe, 400) - smooth(t, 428, 510), track = smooth(t, 452, 569) - smooth(t, 618, 763), forward = smooth(t, 459, 565) - smooth(t, 600, 661);
  const tuck = smooth(t, 640, 728) - smooth(t, 1730, 1880), unwind = smooth(t, 1560, 1690) - smooth(t, 1730, 1850);
  p.look = (p.look ?? 0) - .21 * track;
  return { pose: p, fit: {
    weight, wristRadius: .11, leadOpening: .14, hipYaw: lerp(p.yaw, .39, open), headRoll: -.04 - .12 * open,
    headLift: FULL_HEAD + .029 + .016 * (into - smooth(t, 780, 855)) - .011 * track + .021 * unwind,
    // Forward of the blade laid behind it, which the study's smaller helmet clears by less than ours is bigger.
    headForward: HEAD_ROOM * (smooth(t, 850, 960) - smooth(t, 1400, 1520)) - .022 * pickup + .03 * forward - .036 * tuck - .016 * unwind,
    frontToeLift: .36 * (smooth(t, 732, 917) - smooth(t, 1440, 1650)),
    elbows: { weight: active, directions: [
      [-.85 - .65 * cross, .24 + 1.58 * hit - 1.48 * over - .53 * drop, .75 + .8 * hit - 1.55 * over - 1.05 * cross],
      [1.07 - .31 * over, -1.39 + .61 * over + .15 * fold + 3.2 * cross - .85 * extend, .48 + 2.01 * over - 1.22 * loaded],
    ] },
  }, age: t <= impact ? contact * smooth(t, 240, impact) * into
    : MathUtils.mapLinear(t - MathUtils.clamp(t - finish, 0, hold - finish), impact, home - (hold - finish), contact, duration) };
}
