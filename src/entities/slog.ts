/**
 * The slog sweep's version two: Astra's study of it (branch
 * `codex/slog-sweep`, `SlogSweep.ts` there), read frame by frame from a slow
 * replay and brought on to the game's own swipe and ball here.
 *
 * A long stride down the pitch and down on the back knee, the bat high behind
 * the back shoulder; the hands leading the blade past the front pad to a ball
 * well out in front of him; the chest turned right round over the planted
 * knee as the front toe comes up, and the blade wrapped behind his helmet with
 * both hands high, held.
 *
 * Every pose from `drop` on is the study's. Its ball is low, outside off; the
 * spinner's in the game comes on at mid-thigh, and the study's own swing brings
 * the middle of the blade up to that seventeen milliseconds after its ball,
 * near middle stump. So it is met there (`SLOG_V2_CLOCK.meet`), and all of him
 * goes across for the line, as the first version's body does. The clock is
 * hurried to be home when that one is (`studyTime`).
 */
import { MathUtils, Vector3 } from 'three';
import type { Fit, Pose } from './Batter';
import { FULL_HEAD, across3, crossMeeting, ridden, strokeAt, type CrossKeys } from './pull';
import { studyTotal, type StudyClock } from './studyClock';

type Point = readonly [number, number, number];
type Flowing = (keys: CrossKeys, age: number) => Pose;

/** The study's moments, in milliseconds. */
export const SLOG_STUDY = { load: 440, drop: 560, down: 596, impact: 620, lift: 712, wrap: 821, finish: 980, hold: 1380, home: 2180 } as const;
/** And the game's hold of them: the first version's wait for the ball, and home when it is. The study holds 400 and takes 800 to come home. */
export const SLOG_V2_CLOCK: StudyClock = { swipe: 330, meet: 637, finish: SLOG_STUDY.finish, hold: SLOG_STUDY.hold, home: SLOG_STUDY.home, contactMs: 240, holdMs: 230, homeMs: 520 };
export const SLOG_V2_CONTACT_MS = SLOG_V2_CLOCK.contactMs, SLOG_V2_TOTAL_MS = studyTotal(SLOG_V2_CLOCK);
/** How far down the pitch from the crease it meets the ball: past the front pad, at the end of the arms. */
export const SLOG_V2_MEETS_AT = .91;
/** The line the study's swing meets it on. */
export const SLOG_V2_LINE = -.055;

const smooth = MathUtils.smoothstep, lerp = MathUtils.lerp;
/** Where the back knee is put down, and how the boot stands up on its toe behind it, a shin's length from it. */
const KNEE: Point = [.073, .109, -.074], HEEL = 1.4;
const ANKLE_Y = .08 + .225 * Math.sin(HEEL) + .07 * (Math.cos(HEEL) - 1), sole = (pitch: number) => .225 * Math.cos(pitch) - .07 * Math.sin(pitch);
const ANKLE_Z = KNEE[2] - Math.sqrt(.44 ** 2 - (ANKLE_Y - KNEE[1]) ** 2);

/** The study's keys, between the pose he swings from and the guard he comes home to. */
export function slogKeys(GUARD: Pose, from: Pose, home: Pose): CrossKeys {
  const keys: CrossKeys = [{ time: SLOG_V2_CLOCK.swipe, pose: from }], { load, drop, impact, lift, wrap, finish, hold } = SLOG_STUDY;
  const key = (time: number, hip: Point, chest: Point, yaw: number, face: number, look: number, grip: Point, batUp: Point, batFace: Point) => {
    keys.push({ time, pose: { ...GUARD, hip, chest, yaw, face, look, grip, batUp, batFace } });
  };
  // Not yet as low as the study has him here: from the swipe he has a third of its time to get down.
  key(load, [-.034,.755,.009], [.079,1.075,.094], 1.33, .125, .136, [.53,1.135,.07], [-.195,-.92,.35], [.86,.08,.52]);
  key(512, [-.024,.636,.001], [.083,.955,.098], 1.226, .17, .181, [.532,.929,.141], [-.184,-.48,.857], [.92,.18,.36]);
  // Down on the knee, then the hands lead the toe past the front pad, to the rising ball well out in front.
  key(drop, [-.016,.598,.017], [.097,.912,.122], 1.09, .224, .227, [.523,.749,.345], [-.432,.439,.787], [.81,.365,.32]);
  key(592, [-.012,.587,.027], [.141,.888,.152], .877, .259, .25, [.453,.695,.528], [-.748,.59,.305], [.48,.335,.86]);
  key(impact, [-.01,.587,.031], [.138,.893,.16], .603, .213, .225, [.256,.68,.668], [-.63,.59,-.547], [-.397,.305,.87]);
  key(644, [-.011,.587,.033], [.147,.896,.159], .281, .025, .128, [.099,.739,.701], [-.245,.19,-.95], [-.874,.423,.347]);
  key(670, [-.017,.587,.034], [.157,.9,.14], -.036, -.22, .019, [-.061,.865,.656], [.274,-.19,-.94], [-.886,.386,-.36]);
  // The shoulders turn, the hips staying over the knee.
  key(lift, [-.024,.587,.04], [.151,.895,.108], -.572, -.534, -.115, [-.223,1.01,.443], [.703,-.528,-.478], [-.52,-.176,-.84]);
  key(758, [-.031,.587,.046], [.16,.898,.063], -1.009, -.707, -.242, [-.309,1.152,.229], [.515,-.841,.16], [-.67,-.48,-.64]);
  key(wrap, [-.036,.587,.052], [.111,.916,.036], -1.05, -.8, -.326, [-.337,1.367,.121], [-.147,-.277,.949], [-.892,-.35,-.371]);
  key(890, [-.038,.587,.055], [.115,.915,.025], -1.145, -.883, -.376, [-.246,1.45,-.061], [-.644,.298,.71], [-.802,.132,-.562]);
  key(finish, [-.041,.587,.057], [.103,.921,.02], -1.183, -.875, -.391, [-.131,1.457,-.147], [-.84,.414,.376], [-.54,.13,-.84]);
  keys.push({ time: hold, pose: keys[keys.length - 1].pose });
  // Home, authored: the bat unwrapped clear of his face before he pushes up off the front foot.
  key(1510, [-.038,.587,.05], [.095,.922,.036], -1.048, -.81, -.302, [-.328,1.373,.109], [-.127,-.519,.839], [-.777,-.54,-.36]);
  key(1620, [-.022,.615,.044], [.15,.928,.101], -.92, -.567, -.16, [-.284,1.125,.376], [.614,-.783,.096], [-.49,-.562,-.68]);
  key(1740, [-.018,.71,.028], [.118,1.023,.128], -.135, -.31, -.04, [-.026,1.041,.572], [.494,-.252,-.833], [-.83,.224,-.48]);
  key(1880, [-.032,.817,.012], [.083,1.139,.097], .641, -.058, .045, [.351,1.005,.454], [-.715,.228,-.655], [-.48,.42,.77]);
  key(2020, [-.042,.915,-.023], [.05,1.25,.05], 1.149, .005, .024, [.399,.961,.228], [-.686,-.451,.535], [.65,.26,.691]);
  keys.push({ time: SLOG_STUDY.home, pose: home });
  return keys;
}
export const slogMeeting = (keys: CrossKeys, ball: Vector3, flowing: Flowing) =>
  crossMeeting(keys, ball, SLOG_V2_CLOCK.meet, { [SLOG_STUDY.drop]: .3, 592: .7, [SLOG_STUDY.impact]: 1, 644: 1, 670: .6 }, flowing);

/** The shot at `t` on the study's clock: see `suplaPose`, whose shape this is. */
export function slogPose(keys: CrossKeys, t: number, GUARD: Pose, flowing: Flowing,
  across: number, contact: number, duration: number): { pose: Pose; age: number; fit: Fit } {
  const { swipe } = SLOG_V2_CLOCK, { load, down, impact, finish, hold, home } = SLOG_STUDY;
  const p = strokeAt(keys, t, finish, hold, flowing);
  if (t < load) ridden(p, keys, true, smooth(t, swipe, load));
  else if (t > 2020 && t < home) ridden(p, keys, false, 1 - smooth(t, 2020, home));
  const into = smooth(t, swipe, load), weight = into - smooth(t, 1910, home);
  const plant = smooth(t, swipe, 520) - smooth(t, 1670, 2015), rear = smooth(t, swipe, 545) - smooth(t, 1720, 2060);
  const kneel = smooth(t, 381, down) - smooth(t, 1550, 1810), turn = smooth(t, 510, 840) - smooth(t, 1500, 1850);
  const hipYaw = lerp(p.yaw, 1.18 - .615 * turn, plant);
  p.frontFoot = [-.10 - .079 * plant, .08 + .08 * Math.sin(Math.PI * plant), .27 + .457 * plant];
  p.frontFootYaw = lerp(GUARD.yaw * .77, .006, plant);
  p.stride = plant;
  p.backFootYaw = lerp(1.38, .046, rear);
  // The back boot up on its toe, which stays where it is put down.
  const pitch = HEEL * (smooth(t, swipe, down) - smooth(t, 1550, 1930)), roll = sole(HEEL) - sole(pitch);
  p.heel = pitch / 2.4;
  p.backFoot = [lerp(-.13, KNEE[0] + roll * Math.sin(.046), rear), .08 + .04 * Math.sin(Math.PI * rear), lerp(-.25, ANKLE_Z + roll * Math.cos(.046), rear)];
  // His hips a thigh's length from the knee on the turf, however he turns over it.
  const dx = p.hip[0] + .135 * Math.cos(hipYaw) - KNEE[0], dz = p.hip[2] - .135 * Math.sin(hipYaw) - KNEE[2];
  const rise = kneel * (KNEE[1] + .045 + Math.sqrt(.43 ** 2 - dx * dx - dz * dz) - p.hip[1]);
  p.hip = [p.hip[0], p.hip[1] + rise, p.hip[2]]; p.chest = [p.chest[0], p.chest[1] + rise, p.chest[2]];
  const over = smooth(t, swipe, 520) - smooth(t, 1660, 2010);
  if (across) {
    p.hip = across3(p.hip, across * over); p.chest = across3(p.chest, across * over); p.grip = across3(p.grip, across * over);
    p.frontFoot = across3(p.frontFoot, across * plant); p.backFoot = across3(p.backFoot, across * rear);
  }
  const active = into - smooth(t, 1910, 2150), hit = smooth(t, swipe, 575) - smooth(t, 620, 718), round = smooth(t, 614, 715) - smooth(t, 1640, 1830);
  const loaded = smooth(t, swipe, 400) - smooth(t, 457, 548), cross = smooth(t, 638, 708) - smooth(t, 755, 840) + smooth(t, 1560, 1670) - smooth(t, 1730, 1890);
  const fold = smooth(t, 733, 912) - smooth(t, 1430, 1640), lower = smooth(t, 411, 495) - smooth(t, 534, 590);
  const extend = smooth(t, 667, 740) - smooth(t, 782, 867) + smooth(t, 1490, 1580) - smooth(t, 1650, 1750), track = smooth(t, 414, 575) - smooth(t, 656, 757);
  p.look = (p.look ?? 0) - .143 * track;
  p.slide = -.028 * active;
  return { pose: p, fit: {
    weight, wristRadius: .11, leadOpening: .14, hipYaw, headRoll: -.04 - .15 * turn - .142 * hit,
    headLift: FULL_HEAD + .03 + .015 * active - .009 * hit - .008 * fold + .008 * extend,
    headForward: -.033 * loaded + .006 * track - .052 * round,
    frontToeLift: .24 * (smooth(t, 730, 908) - smooth(t, 1470, 1660)),
    backKnee: { target: across3(KNEE, across * rear), weight: kneel },
    elbows: { weight: active, directions: [
      [-.85 - .65 * cross - .48 * extend, .24 + 1.18 * hit - 1.35 * round - .81 * loaded - 1.35 * lower, .75 + .9 * hit - 1.84 * round - 1.29 * cross - .83 * extend + .25 * loaded],
      [1.44 - 1.18 * round + .57 * extend - 1.9 * fold, -1.4 + .43 * round + .31 * fold + 1.65 * cross - .82 * extend + 2.26 * loaded, .05 + 2.87 * round - 1.34 * loaded],
    ] },
  }, age: t <= impact ? contact * smooth(t, 260, impact) * into
    : MathUtils.mapLinear(t - MathUtils.clamp(t - finish, 0, hold - finish), impact, home - (hold - finish), contact, duration) };
}
