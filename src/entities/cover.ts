/**
 * The cover drive's versions two and four: Astra's two studies of it (branch
 * `codex/cover-drives`, `CoverDrive.ts` there), read frame by frame from slow
 * motion and brought onto the game's own swipe and ball here.
 *
 * `high`, version two: the hands up by the shoulder, the lead elbow rising
 * early, and the blade kept on a narrow line up to a tall two-handed finish
 * above the helmet. `low`, version four: a longer stride, the hips lower over
 * it, and a checked finish with the lead elbow above the gloves and the blade
 * hanging nearly upright under them, seen from the bowler. Both keep the ball
 * down.
 *
 * From `plant` on every pose, foot and elbow is the study's, and so is the
 * speed from the ball to the finish. The rest of its clock is hurried to sit
 * beside the game's own drives (`coverTime`): the ball sooner after the swipe,
 * the half second's hold halved, and the way home quicker.
 * Before it the study picks the bat up from his guard, which he has already
 * done when the ball is on its way, so here he goes from the stance he swings
 * from straight into the stride. Handed what it needs of `Batter.ts`, as
 * `supla.ts` is.
 */
import { MathUtils, Quaternion, Vector3 } from 'three';
import { GAME } from '../config/gameplay';
import type { Fit, Pose } from './Batter';

type Point = readonly [number, number, number];
type Angles = readonly [number, number, number];
export type CoverKeys = { time: number; pose: Pose }[];
export type CoverStyle = 'high' | 'low';

/** The studies' clock, in milliseconds. `swipe` is where on it the game's swipe comes. */
export const COVER = { swipe: 210, gather: 267, plant: 339, drop: 402, impact: 450, reach: 535, finish: 725, hold: 1225, recover: 1420, home: 1730 } as const;
/** From the swipe to the ball. The studies take 240, which felt slow beside version one's 110; much under this the long stride is a jerk. */
export const COVER_CONTACT_MS = 160;
/** From the swipe to the finish, how long he holds it, and to home in his guard: the studies hold 500 and take 505 to come home. */
export const COVER_FINISH_MS = COVER_CONTACT_MS + COVER.finish - COVER.impact, COVER_HOLD_MS = 250, COVER_TOTAL_MS = COVER_FINISH_MS + COVER_HOLD_MS + 380;
/** The studies' clock, `real` milliseconds after the swipe: quickest in the stride and easing to their own speed by the ball, theirs up to the finish, then hurried through the hold and home. */
export function coverTime(real: number) {
  if (real <= COVER_CONTACT_MS) {
    const left = COVER_CONTACT_MS - Math.max(0, real);
    return COVER.impact - left - (COVER.impact - COVER.swipe - COVER_CONTACT_MS) * (left / COVER_CONTACT_MS) ** 2;
  }
  if (real <= COVER_FINISH_MS) return COVER.impact + real - COVER_CONTACT_MS;
  const down = COVER_FINISH_MS + COVER_HOLD_MS;
  return real <= down ? MathUtils.mapLinear(real, COVER_FINISH_MS, down, COVER.finish, COVER.hold)
    : Math.min(COVER.home, MathUtils.mapLinear(real, down, COVER_TOTAL_MS, COVER.hold, COVER.home));
}
/** When a moment of the studies' clock comes after the swipe. */
export const coverMoment = (ms: number) => { let real = 0; while (real < COVER_TOTAL_MS && coverTime(real) < ms - 1e-9) real++; return real; };

/** The bat upright and face to the bowler, tipped back by `pitch`, then fanned and turned, in degrees. */
function blade(pitch: number, fan: number, turn: number) {
  const about = (x: number, y: number, z: number, by: number) => new Quaternion().setFromAxisAngle(new Vector3(x, y, z), MathUtils.degToRad(by));
  const bat = about(0, 1, 0, turn).multiply(about(0, 0, 1, fan)).multiply(about(1, 0, 0, pitch));
  return { bat, batUp: new Vector3(0, 1, 0).applyQuaternion(bat).toArray() as Point, batFace: new Vector3(0, 0, 1).applyQuaternion(bat).toArray() as Point };
}
/** The bat at the ball, and coming back through the line on the way home. */
const HIT: Record<CoverStyle, Angles> = { high: [10, 18, 22], low: [10, 12, 22] }, GATHER: Angles = [-12, 16, 27];
/** How far down the blade from the hands the ball is met, and its middle out from the blade's; the blade's toe from the hands, and how far that is kept off the turf. */
const BLADE = .44, BALL = .058, TOE = .834, TOE_CLEAR = .03;
/** The ball both studies are drawn at, full and outside off. */
export const COVER_BALL = new Vector3(.269, .495, 1.535).addScaledVector(new Vector3(...blade(...HIT.low).batFace), BALL);
/** How far down the pitch from the crease they meet it: beside the front pad, as version three does. */
export const COVER_MEETS_AT = COVER_BALL.z - GAME.contactZ;

/** Where the hands are to meet a ball at `y`, in the rig's space: the middle of the blade on it, or further down it if the toe would be in the turf. */
function handsAt(style: CoverStyle, y: number): Point {
  const { batUp, batFace } = blade(...HIT[style]), up = new Vector3(...batUp);
  const grip = new Vector3(COVER_BALL.x - GAME.stanceX, y, COVER_BALL.z - GAME.stanceZ).addScaledVector(new Vector3(...batFace), -BALL).addScaledVector(up, BLADE);
  return grip.addScaledVector(up, Math.max(0, TOE_CLEAR - (grip.y - TOE * up.y)) / up.y).toArray();
}

/** The study's keys, between the pose he swings from and the guard he comes home to. */
export function coverKeys(style: CoverStyle, GUARD: Pose, from: Pose, home: Pose): CoverKeys {
  const keys: CoverKeys = [{ time: COVER.swipe, pose: from }];
  const key = (time: number, hip: Point, chest: Point, yaw: number, look: number, grip: Point, [pitch, fan, turn]: Angles, armHinge: number, shoulderLift = 0) => {
    keys.push({ time, pose: { ...GUARD, hip, chest, yaw, look, grip, ...blade(pitch, fan, turn), armHinge, armDrive: 1, leadElbow: .22, shoulderLift } });
  };
  const hands = handsAt(style, COVER_BALL.y);
  if (style === 'high') {
    // The hands beside the shoulder and down close to the pad, his head over the line before the bat falls.
    key(COVER.gather, [-.009,.839,.036], [.182,1.133,.111], 1.28, .14, [.462,1.088,.159], [139,-13,-6], .14);
    key(COVER.plant, [.024,.806,.098], [.23,1.087,.169], 1.25, .22, [.546,.98,.246], [115,-15,-17], .43);
    key(COVER.drop, [.038,.782,.138], [.242,1.075,.188], 1.19, .29, [.564,.932,.385], [59,-2,-7], .75);
    // The elbow leads the gloves, the blade following the ball in a narrow plane rather than fanned across him.
    key(COVER.impact, [.049,.763,.163], [.26,1.057,.218], 1.06, .31, hands, HIT.high, 1.1, .059);
    key(487, [.058,.756,.184], [.267,1.051,.239], .94, .29, [.582,1.027,.694], [-13,10,21], 1.27, .046);
    key(COVER.reach, [.065,.76,.2], [.282,1.044,.262], .79, .245, [.594,1.181,.739], [-29,4,20], 1.42, .05);
    // Up off the back knee into the tall finish.
    key(607, [.075,.782,.218], [.247,1.096,.268], .49, .16, [.61,1.405,.73], [-42,-5,20], 1.55, .045);
    key(COVER.finish, [.086,.817,.235], [.243,1.142,.273], .423, .07, [.603,1.616,.67], [-53,-11,19], 1.65, .027);
    key(COVER.hold, [.086,.817,.235], [.243,1.142,.273], .423, .07, [.603,1.616,.67], [-53,-11,19], 1.65, .027);
    key(1310, [.077,.812,.219], [.231,1.14,.292], .71, .06, [.563,1.513,.749], [-42,-6,20], 1.52, .03);
  } else {
    // The longer stride and a later, lower release, his head staying inside the line.
    key(264, [-.023,.81,.044], [.111,1.124,.098], 1.37, .15, [.404,.988,.107], [116,-23,-24], .075);
    key(COVER.plant, [.034,.732,.126], [.188,1.036,.202], 1.28, .24, [.494,.905,.219], [91,-8,-16], .28);
    key(COVER.drop, [.051,.729,.149], [.22,1.026,.237], 1.19, .31, [.519,.878,.322], [55,5,0], .55);
    key(COVER.impact, [.069,.718,.169], [.236,1.018,.255], 1.08, .38, hands, HIT.low, .94);
    key(487, [.083,.708,.199], [.24,1.006,.274], .988, .4, [.609,1.006,.703], [-5,10,28], 1.15, .019);
    key(COVER.reach, [.094,.704,.228], [.246,1.009,.3], .794, .38, [.626,1.15,.819], [-17,5,30], 1.28, .009);
    key(615, [.096,.708,.249], [.243,1.024,.294], .58, .33, [.659,1.289,.783], [-30,2,33], 1.44, -.008);
    key(COVER.finish, [.086,.69,.26], [.301,.972,.271], .373, .085, [.652,1.36,.695], [-41,-19,23], 1.67, .04);
    key(COVER.hold, [.086,.69,.26], [.301,.972,.271], .373, .085, [.652,1.36,.695], [-41,-19,23], 1.67, .04);
    key(1310, [.093,.751,.254], [.235,1.064,.321], .64, .115, [.623,1.338,.785], [-29,2,32], 1.35, .008);
  }
  key(COVER.recover, [.036,.817,.156], [.19,1.137,.241], .955, .07, [.579,1.105,.74], GATHER, .82, .015);
  key(1530, [-.011,.875,.057], [.124,1.193,.177], 1.1, .08, [.47,.928,.446], [26,4,1], .36);
  key(1630, [-.039,.921,.004], [.043,1.255,.076], 1.23, .042, [.358,.916,.212], [101,-16,-12], .04);
  keys.push({ time: COVER.home, pose: home });
  return keys;
}

/** How much of the way to the ball each key round it goes. */
const REACH: Record<number, number> = { [COVER.plant]: .3, [COVER.drop]: .75, [COVER.impact]: 1, 487: .7, [COVER.reach]: .3 };
/** The keys taken to the height of the game's own ball, at `ball` in the rig's space, the blade at its own angles. How far across it is, all of him goes (`coverPose`). */
export function coverMeeting(style: CoverStyle, keys: CoverKeys, ball: Vector3): CoverKeys {
  const own = handsAt(style, COVER_BALL.y), to = handsAt(style, ball.y);
  return keys.map(({ time, pose }) => {
    const share = REACH[time];
    return { time, pose: share ? { ...pose, grip: [0, 1, 2].map(a => pose.grip[a] + (to[a] - own[a]) * share) as unknown as Point } : pose };
  });
}

const smooth = MathUtils.smoothstep, lerp = MathUtils.lerp, UP = new Vector3(0, 1, 0);
const mixed = (from: Point, to: Point, by: number): Point => [lerp(from[0], to[0], by), lerp(from[1], to[1], by), lerp(from[2], to[2], by)];
/** The bat laid along `axis` from `rest` without turning in his hands. */
const carried = (rest: Quaternion, axis: Vector3) => new Quaternion().setFromUnitVectors(UP.clone().applyQuaternion(rest), axis).multiply(rest);
/** The shot at `t` on the study's clock: see `suplaPose`, whose shape this is. */
export function coverPose(style: CoverStyle, keys: CoverKeys, t: number, GUARD: Pose, flowing: (keys: CoverKeys, age: number) => Pose,
  across: number, contact: number, duration: number): { pose: Pose; age: number; fit: Fit } {
  const low = style === 'low', { swipe, plant, impact, finish, hold, recover, home } = COVER;
  // Apart either side of the hold, so he comes to rest in it and leaves it from rest.
  const held = keys.findIndex(k => k.time === hold);
  const p = { ...(t <= finish ? flowing(keys.slice(0, held), t) : t <= hold ? keys[held].pose : flowing(keys.slice(held), t)) };
  // The bat rides the handle up, takes the face it meets the ball with only on the way down, and unwinds the same way into his guard.
  if (t < impact || (t > recover && t < home)) {
    const axis = new Vector3(...p.batUp).normalize(), rest = keys[keys.length - 1].pose.bat!, own = keys[0].pose.bat!;
    const lift = t < impact ? carried(own, axis).slerp(carried(rest, axis), smooth(t, swipe, plant)) : carried(rest, axis);
    const set = t < impact ? smooth(t, plant, impact) : 1 - smooth(t, recover, home - 100);
    p.bat = lift.slerp(carried(blade(...(t < impact ? HIT[style] : GATHER)).bat, axis), set);
    p.batFace = new Vector3(0, 0, 1).applyQuaternion(p.bat).toArray();
  }
  const step = smooth(t, swipe, plant), back = smooth(t, 1390, 1620), planted = step - back;
  p.frontFoot = [lerp(-.1, low ? .166 : .136, planted), .08 + .091 * Math.sin(Math.PI * step) + .095 * Math.sin(Math.PI * back), lerp(.27, low ? .726 : .61, planted)];
  p.frontFootYaw = lerp(GUARD.yaw * .77, low ? .24 : .31, planted);
  // The back boot pivots about its toe, and peels up on to it as his weight goes forward.
  const pivot = smooth(t, swipe, 325) - smooth(t, 1415, 1615);
  const pitch = .24 * pivot + (low ? .81 : .75) * (smooth(t, low ? 290 : 268, 536) - smooth(t, 1290, 1530));
  const sole = .225 * Math.cos(pitch) - .07 * Math.sin(pitch);
  p.heel = pitch / 2.4;
  p.backFootYaw = lerp(1.38, low ? .355 : .52, pivot);
  p.backFoot = [lerp(-.13, -.062 - sole * Math.sin(p.backFootYaw), pivot), .08 + .035 * Math.sin(Math.PI * pivot),
    lerp(-.25, (low ? -.335 : -.285) - sole * Math.cos(p.backFootYaw), pivot)];
  p.stride = planted;
  if (across) {
    const shift = (q: Point, by: number): Point => [q[0] + across * by, q[1], q[2]];
    const over = smooth(t, swipe, plant) - smooth(t, 1390, 1615);
    p.frontFoot = shift(p.frontFoot, planted); p.backFoot = shift(p.backFoot, pivot);
    p.hip = shift(p.hip, over); p.chest = shift(p.chest, over); p.grip = shift(p.grip, over);
  }
  const into = smooth(t, swipe, 300);
  const drive = smooth(t, 140, 398) * into - smooth(t, 1400, 1610), follow = smooth(t, 392, 637) - smooth(t, 1290, 1500);
  const active = into - smooth(t, 1530, 1665);
  // The low finish: the lead elbow over the gloves, the other folded under them clear of the grille. The high one: the lead elbow leading into the ball, and up.
  const fold = low ? smooth(t, COVER.reach, finish) - smooth(t, hold, recover) : 0;
  const press = low ? 0 : smooth(t, 319, 448) - smooth(t, COVER.reach, 651), high = low ? 0 : smooth(t, 470, 670) - smooth(t, hold, recover);
  p.face = lerp(.28 * drive + (low ? .054 : .11) * follow, .409, fold);
  p.slide = -.017 * active;
  // For a ball fuller or shorter than the study's the hands go down or up to it, and once the blade is past it the back elbow opens that much further out, or its sleeve is drawn in through his ribs.
  const hands = keys.find(k => k.time === impact)!.pose.grip[1];
  const clear = low ? 0 : .8 * Math.min(1, Math.abs(hands - handsAt(style, COVER_BALL.y)[1]) / .05) * smooth(t, 385, 435);
  const lead: Point = [-.98 - .25 * drive + (low ? .39 : .02) * follow, .06 + .39 * drive + (low ? .45 : 1.34) * follow, .55 + .83 * drive + (low ? 1.65 : 1.35) * follow];
  const trail: Point = [1.2 + .65 * drive + (low ? 1.94 : .93) * follow, -.95 - 1.28 * follow, .39 - .24 * drive + (low ? -.97 : .32) * follow];
  return { pose: p, fit: {
    weight: into - smooth(t, 1600, home), wristRadius: .103, leadOpening: .16,
    headRoll: lerp(-.04 + .10 * press, -.09, fold), headLift: lerp(.043 + .023 * active + .012 * follow, .086, fold), hipYaw: lerp(p.yaw, .81, drive),
    elbows: { weight: active, directions: low
      ? [mixed(lead, [-.66, 1, .25], fold), mixed(trail, [-.43, -1.4, 1.2], fold)]
      : [[lead[0] + .53 * press, lead[1] + 1.5 * press + .06 * high, lead[2] + .36 * press + .54 * high], [trail[0] - (1.1 - clear) * press, trail[1] - .75 * press, trail[2] + .94 * press]] },
  }, age: t <= impact ? contact * smooth(t, 165, impact) * into
    : MathUtils.mapLinear(t - MathUtils.clamp(t - finish, 0, hold - finish), impact, home - (hold - finish), contact, duration) };
}
