/**
 * The two scoops: Astra's studies of them (`ScoopShot.ts` and
 * `ReverseScoop.ts` in the handoff), brought on to the game's own swipe and
 * ball here. They took the place of the game's first two.
 *
 * The scoop: the back foot a long way across to the off, the blade let down
 * upright between the pads, and flicked up under the ball off the wrists, over
 * the keeper; the weight stays on the back leg as the front toe comes up, then
 * the front foot is gathered in under an upright finish. The reverse: the bat
 * taken up on the leg side as a left-hander's is, its flat face to the bowler;
 * down on the front knee with the back leg stretched out to the off; both hands
 * low and forward past the pad, the blade opened under the ball, out over the
 * slips and folded over, and held.
 *
 * Every pose from `set` and `load` on is the study's, at its own speed into
 * the ball and up to the finish. The studies stand in his guard at their
 * start, and the game's swipe comes when the ball is all but there, so the way
 * to them is hurried (`studyClock.ts`); the ball comes as long after the swipe
 * as it did with the strokes these replaced.
 */
import { MathUtils, Quaternion, Vector3 } from 'three';
import type { Fit, Pose } from './Batter';
import { FULL_HEAD, across3, crossMeeting, ridden, strokeAt, type CrossKeys } from './pull';
import { studyTotal, type StudyClock } from './studyClock';

type Point = readonly [number, number, number];
type Flowing = (keys: CrossKeys, age: number) => Pose;
type Drawn = { pose: Pose; age: number; fit: Fit };
const smooth = MathUtils.smoothstep, lerp = MathUtils.lerp, UP = new Vector3(0, 1, 0);
const rise = (s: number) => Math.sin(Math.PI * s);
/** The toe of the blade, down it from the hands, and how far off the turf it is kept. */
const TOE = .84, CLEAR = .035;
/** How far down towards his toes a ball is: nothing for a stock one, one for a yorker. */
const lowness = (ballY: number) => MathUtils.clamp((.56 - ballY) / .37, 0, 1);

// ── The scoop ────────────────────────────────────────────────────────────────

/** Its keys are timed as the clip was; it is played a tenth quicker than that, and the way in and home quicker still. */
export const scoopPoseTime = (ms: number) => ms * 1.1 + 60 * smooth(ms, 0, 720) + 95 * smooth(ms, 1150, 2250);
const frameMs = (frame: number) => Math.round(frame * 1001 / 60);
const POSE = { set: frameMs(53), impact: frameMs(57), lift: frameMs(63), finish: frameMs(77), hold: frameMs(106), home: 2630 } as const;
/** By when the way in from his pick-up is over: the study has a second for it, the game a tenth, so it is given all there is before the bat is laid back. */
const SETTLED = 860;
/** The study's moments, in milliseconds as it is played. */
export const SCOOP_STUDY = { set: 749, impact: 810, lift: 901, finish: 1114, hold: 1529, home: 2250 } as const;
/** And the game's hold of them: the study holds 415 and takes 721 to come home. */
export const SCOOP_CLOCK: StudyClock = { swipe: 440, meet: 813, finish: SCOOP_STUDY.finish, hold: SCOOP_STUDY.hold, home: SCOOP_STUDY.home, contactMs: 150, holdMs: 250, homeMs: 520 };
export const SCOOP_CONTACT_MS = SCOOP_CLOCK.contactMs, SCOOP_TOTAL_MS = studyTotal(SCOOP_CLOCK);
/** How far down the pitch from the crease it meets the ball, and the line the study's swing meets it on. */
export const SCOOP_MEETS_AT = .69, SCOOP_LINE = -.10;
/**
 * The clock for a ball of this height. The blade comes up from his toes to a
 * stock ball, so a fuller one is met sooner on the way, by up to nineteen
 * milliseconds for a yorker, rather than by reaching down past his boots for it.
 */
export const scoopClock = (ballY: number): StudyClock => {
  const sooner = ballY >= .37 ? 13 * MathUtils.clamp((.57 - ballY) / .2, 0, 1) : 13 + 6 * Math.min(1, (.37 - ballY) / .18);
  return { ...SCOOP_CLOCK, meet: SCOOP_CLOCK.meet - sooner, holdMs: SCOOP_CLOCK.holdMs - sooner };
};

export function scoopKeys(GUARD: Pose, from: Pose, home: Pose): CrossKeys {
  const keys: CrossKeys = [{ time: scoopPoseTime(SCOOP_CLOCK.swipe), pose: from }], { set, impact, lift, finish, hold } = POSE;
  const key = (time: number, hip: Point, chest: Point, yaw: number, face: number, look: number, grip: Point, batUp: Point, batFace: Point) => {
    keys.push({ time, pose: { ...GUARD, hip, chest, yaw, face, look, grip, batUp, batFace } });
  };
  // Straight down in front of him from the pick-up: the study has a second for it, the game a tenth of one.
  key(set,[.454,.696,-.007],[.462,.998,.159],-.24,-.22,.26,
    [.208,.861,.525],[-.089,.989,-.12],[-.055,.116,.99]);
  // Uncock late, carrying the face from upright to a ramp in four frames.
  key(frameMs(55),[.475,.686,-.018],[.482,.997,.136],-.309,-.285,.235,
    [.194,.845,.497],[-.042,.944,-.328],[-.148,.32,.934]);
  key(impact,[.495,.684,-.022],[.505,1.002,.114],-.544,-.46,.138,
    [.182,.802,.464],[.045,.572,-.819],[-.18,.788,.593]);
  key(frameMs(60),[.526,.696,-.026],[.54,1.024,.065],-.556,-.684,-.028,
    [.151,.808,.418],[.179,.068,-.982],[-.223,.967,.025]);
  key(lift,[.551,.717,-.031],[.564,1.055,.024],-.672,-1.006,-.203,
    [.126,.887,.365],[.298,-.389,-.872],[-.297,.819,-.481]);
  key(frameMs(68),[.58,.746,-.04],[.592,1.083,-.068],-.779,-1.458,-.397,
    [.124,1.056,.296],[.31,-.859,-.404],[-.419,.258,-.871]);
  key(finish,[.594,.766,-.06],[.613,1.098,-.117],-.812,-1.913,-.535,
    [.151,1.223,.208],[.036,-.999,-.066],[-.535,-.047,-.843]);
  keys.push({ time: hold, pose: keys[keys.length - 1].pose });
  key(1940,[.5,.791,-.077],[.523,1.13,-.074],-.491,-1.255,-.223,
    [.153,1.129,.352],[.106,-.867,-.49],[-.456,.386,-.80]);
  key(2110,[.333,.824,-.031],[.357,1.154,.056],.048,-.292,.006,
    [.267,1.018,.506],[-.118,-.161,-.98],[-.175,.967,-.146]);
  key(2260,[.227,.849,.024],[.295,1.166,.128],.615,.053,.132,
    [.421,.917,.516],[-.573,.764,-.297],[.194,.512,.837]);
  key(2440,[.038,.864,.018],[.12,1.187,.102],1.107,.03,.075,
    [.407,.924,.273],[-.745,.186,.64],[.57,.324,.768]);
  keys.push({ time: POSE.home, pose: home });
  return keys;
}
/** How far his step across carries the hands from where the keys have them. */
const CARRIED: Point = [.121, .007, .041];
export function scoopMeeting(keys: CrossKeys, ball: Vector3, flowing: Flowing): CrossKeys {
  const meet = scoopPoseTime(scoopClock(ball.y).meet), { bat } = flowing(keys, meet);
  ball = ball.clone().sub(new Vector3(...CARRIED));
  const up = UP.clone().applyQuaternion(bat!).y, face = new Vector3(0, 0, .059).applyQuaternion(bat!).y;
  // A yorker is met as far down the blade as keeps the toe off the turf.
  const blade = Math.max(.55 + .12 * lowness(ball.y), TOE - (ball.y + CARRIED[1] - face - CLEAR) / up);
  return crossMeeting(keys, ball, meet, { [frameMs(55)]: .4, [POSE.impact]: 1, [frameMs(60)]: .6, [POSE.lift]: .2 }, flowing, blade);
}

/** The shot at `ms` on the study's clock: see `suplaPose`, whose shape this is. */
export function scoopPose(keys: CrossKeys, ms: number, GUARD: Pose, flowing: Flowing, across: number, contact: number, duration: number, ballY: number): Drawn {
  const t = scoopPoseTime(ms), from = scoopPoseTime(SCOOP_CLOCK.swipe), { impact, finish, hold, home } = POSE;
  const p = strokeAt(keys, t, finish, hold, flowing);
  if (t < SETTLED) ridden(p, keys, true, smooth(t, from, SETTLED));
  else if (t > 2440 && t < home) ridden(p, keys, false, 1 - smooth(t, 2440, home));
  const into = smooth(t, from, SETTLED), weight = into - smooth(t, 2400, home);
  const rear = smooth(t, from, POSE.set) - smooth(t, 2070, 2460), open = smooth(t, from, 780) - smooth(t, 1950, 2250);
  const gather = smooth(t, 1000, 1480) - smooth(t, 1890, 2160);
  p.backFoot = [lerp(-.13, .971, rear), .08 + .098 * rise(rear), lerp(-.25, -.102, rear) - .098 * rise(rear)];
  p.backFootYaw = lerp(1.38, .119, rear);
  p.frontFoot = [-.10 + .155 * open + .372 * gather, .08 + .031 * rise(open) + .082 * rise(gather), .27 - .052 * open - .214 * gather];
  p.frontFootYaw = lerp(GUARD.yaw * .77, -.415, open) - .13 * gather;
  p.stride = open;
  const shift = smooth(t, from, 842) - smooth(t, 1920, 2380);
  p.hip = [p.hip[0] + .134 * shift, p.hip[1] + .069 * shift, p.hip[2]];
  p.chest = [p.chest[0] + .083 * shift, p.chest[1] + .079 * shift, p.chest[2]];
  p.grip = [p.grip[0] + CARRIED[0] * shift, p.grip[1] + CARRIED[1] * shift, p.grip[2] + CARRIED[2] * shift];
  const active = into - smooth(t, 2240, 2560), set = smooth(t, from, 802) - smooth(t, 932, 1052), lift = smooth(t, 941, 1126) - smooth(t, 1900, 2140);
  p.yaw -= .274 * set + .188 * lift;
  const settle = smooth(t, 1050, 1290) - smooth(t, 1900, 2100);
  p.hip = [p.hip[0], p.hip[1] - .046 * settle, p.hip[2]];
  p.chest = [p.chest[0] + .027 * settle, p.chest[1] - .046 * settle, p.chest[2] + .035 * settle];
  p.look = (p.look ?? 0) - .076 * set;
  // Out to the off and forward on the way, so that the blade clears his back leg.
  const clear = rise(smooth(t, from, 900));
  p.grip = [p.grip[0] + .19 * clear, p.grip[1] + .06 * clear, p.grip[2] + .20 * clear];
  // Leant out of the way of his own arms for a ball at his toes.
  const low = lowness(ballY) * (smooth(t, 760, 930) - smooth(t, 980, 1150));
  p.chest = [p.chest[0] - .12 * low, p.chest[1], p.chest[2]];
  if (across) {
    // All of him goes across for the line.
    const over = across * (smooth(t, from, 842) - smooth(t, 1980, 2420));
    p.hip = across3(p.hip, over); p.chest = across3(p.chest, over); p.grip = across3(p.grip, over);
    p.frontFoot = across3(p.frontFoot, across * open); p.backFoot = across3(p.backFoot, across * rear);
  }
  return { pose: p, fit: {
    weight, headLift: FULL_HEAD + .029 + .008 * active, headForward: -.025 * lift, headRoll: -.035 + .108 * set + .033 * lift,
    hipYaw: lerp(p.yaw, .083 - .435 * lift, open), wristRadius: .109 + .015 * (smooth(t, from, SETTLED) - smooth(t, 2215, 2390)), leadOpening: .18,
    frontToeLift: .315 * (smooth(t, 942, 1034) - smooth(t, 1160, 1400)), openStance: true,
    elbows: { weight: active, directions: [
      [-1.08, .11 - .99 * set - .98 * lift, .55 - 1.02 * lift - .61 * set],
      [1.34, -1.14 - .63 * lift - .58 * set, .49 + .36 * set + 1.16 * lift],
    ] },
  }, age: t < impact ? contact * smooth(t, from, impact) : MathUtils.mapLinear(t - MathUtils.clamp(t - finish, 0, hold - finish), impact, home - hold + finish, contact, duration) };
}

// ── The reverse scoop ────────────────────────────────────────────────────────

/** The study's moments, in milliseconds. */
export const REVERSE_STUDY = { load: 634, drop: 764, impact: 828, lift: 887, finish: 1100, hold: 1470, home: 2370 } as const;
/** And the game's hold of them: the study holds 370 and takes 900 to come home. */
export const REVERSE_CLOCK: StudyClock = { swipe: 240, meet: 812, finish: REVERSE_STUDY.finish, hold: REVERSE_STUDY.hold, home: REVERSE_STUDY.home, contactMs: 240, holdMs: 200, homeMs: 520 };
export const REVERSE_CONTACT_MS = REVERSE_CLOCK.contactMs, REVERSE_TOTAL_MS = studyTotal(REVERSE_CLOCK);
export const REVERSE_MEETS_AT = .74, REVERSE_LINE = -.12;
/** Down the blade to where the study meets it. */
export const REVERSE_BLADE = .51;

/** Where the front knee is put down, and the boot up on its toe a shin's length behind it. */
const KNEE: Point = [-.295, .071, .18], PITCH = .58, BEARING = .688;
const ANKLE_Y = .069 + .225 * Math.sin(PITCH) + .07 * (Math.cos(PITCH) - 1), SHIN = Math.sqrt(.44 ** 2 - (ANKLE_Y - KNEE[1]) ** 2);
const ANKLE_X = KNEE[0] - SHIN * Math.sin(BEARING), ANKLE_Z = KNEE[2] - SHIN * Math.cos(BEARING);

/** The blade carried with the hands from one key to another, what it has to turn to face `normal` spread over the arc. */
function orient(keys: CrossKeys,from:number,to:number,normal:Vector3) {
  const axis=(i:number)=>new Vector3(...keys[i].pose.batUp).normalize();
  for(let i=from+1;i<=to;i++) {
    keys[i].pose.bat=new Quaternion().setFromUnitVectors(axis(i-1),axis(i)).multiply(keys[i-1].pose.bat!);
  }
  const end=axis(to), face=new Vector3(0,0,1).applyQuaternion(keys[to].pose.bat!);
  normal.projectOnPlane(end).normalize();
  const roll=Math.atan2(end.dot(face.clone().cross(normal)),face.dot(normal));
  for(let i=from+1;i<=to;i++) {
    const k=keys[i];
    k.pose.bat!.premultiply(new Quaternion().setFromAxisAngle(axis(i),roll*smooth(k.time,keys[from].time,keys[to].time)));
    k.pose.batFace=new Vector3(0,0,1).applyQuaternion(k.pose.bat!).toArray();
  }
}

export function reverseKeys(GUARD: Pose, from: Pose, home: Pose): CrossKeys {
  const keys: CrossKeys = [{ time: REVERSE_CLOCK.swipe, pose: from }], { load, drop, impact, lift, finish, hold } = REVERSE_STUDY;
  const key = (time: number, hip: Point, chest: Point, yaw: number, face: number, look: number, grip: Point, batUp: Point) => {
    keys.push({ time, pose: { ...GUARD, hip, chest, yaw, face, look, grip, batUp } });
  };
  key(440,[-.06,.798,.015],[-.058,1.132,.129],-.245,.079,.036,
    [-.234,.905,.557],[.035,.276,-.96]);
  key(511,[-.083,.745,.016],[-.131,1.07,.113],-.674,.04,.03,
    [-.428,1.022,.377],[.775,-.48,-.41]);
  key(load,[-.071,.659,-.004],[-.153,.985,.084],-.914,.084,.061,
    [-.596,1.096,.357],[.148,-.983,-.104]);
  key(681,[-.1,.594,-.011],[-.183,.907,.091],-.862,.126,.102,
    [-.548,1.008,.416],[.136,-.777,-.612]);
  key(716,[-.107,.566,-.013],[-.158,.891,.089],-.663,.165,.142,
    [-.463,.949,.494],[.521,-.40,-.76]);
  key(743,[-.111,.552,-.02],[-.135,.873,.102],-.397,.19,.163,
    [-.316,.858,.60],[.732,.268,-.628]);
  key(drop,[-.113,.547,-.025],[-.139,.87,.089],-.34,.232,.172,
    [-.132,.664,.699],[.773,.54,-.329]);
  key(797,[-.117,.543,-.029],[-.114,.874,.087],-.011,.294,.146,
    [.021,.663,.62],[.2,.49,-.85]);
  key(impact,[-.12,.543,-.03],[-.206,.866,.094],.407,.403,.077,
    [.191,.751,.51],[-.682,.134,-.719]);
  key(857,[-.127,.543,-.032],[-.162,.884,.028],.836,.66,-.062,
    [.247,.89,.403],[-.952,-.29,-.084]);
  key(lift,[-.13,.543,-.031],[-.194,.868,.016],.89,.872,-.151,
    [.328,.967,.305],[-.827,-.398,.405]);
  key(913,[-.132,.543,-.031],[-.212,.868,.009],1.09,1.233,-.175,
    [.285,.989,.259],[-.366,-.411,.834]);
  key(940,[-.135,.543,-.031],[-.225,.865,.012],1.12,1.51,-.183,
    [.221,.951,.212],[-.13,-.521,.843]);
  key(1004,[-.129,.543,-.025],[-.207,.872,.025],1.03,1.65,-.234,
    [.11,.984,.176],[-.35,-.81,.44]);
  key(finish,[-.12,.543,-.019],[-.174,.883,.047],.773,1.46,-.19,
    [.146,.896,.284],[-.585,-.768,.263]);
  const index = (time: number) => keys.findIndex(k => k.time === time);
  orient(keys, 0, index(load), new Vector3(-.1, 0, 1));
  orient(keys, index(load), index(impact), new Vector3(.06, .98, .24));
  orient(keys, index(impact), index(1004), new Vector3(-.17, 0, -1));
  orient(keys, index(1004), index(finish), new Vector3(-.33, .04, -.91));
  keys.push({ time: hold, pose: keys[keys.length - 1].pose });
  key(1620,[-.097,.557,-.009],[-.095,.895,.069],.729,1.06,-.12,
    [.213,1.002,.352],[-.597,-.744,-.302]);
  key(1800,[-.05,.651,.012],[.041,.973,.093],.435,.212,.041,
    [.247,.959,.486],[-.501,-.147,-.851]);
  key(1990,[.045,.789,.011],[.112,1.107,.124],.67,.042,.113,
    [.352,.958,.455],[-.771,.418,-.48]);
  key(2180,[.043,.86,.009],[.129,1.177,.117],1.087,.02,.078,
    [.401,.92,.232],[-.754,-.215,.538]);
  keys.push({ time: REVERSE_STUDY.home, pose: { ...home } });
  orient(keys, index(hold), keys.length - 1, new Vector3(0, 0, 1).applyQuaternion(home.bat!));
  keys[keys.length - 1].pose = home;
  return keys;
}
export const reverseMeeting = (keys: CrossKeys, ball: Vector3, flowing: Flowing) =>
  crossMeeting(keys, ball, REVERSE_CLOCK.meet, { 797: .5, [REVERSE_STUDY.impact]: 1, 857: .3 }, flowing, REVERSE_BLADE + .1 * lowness(ball.y));

/** The shot at `t` on the study's clock: see `suplaPose`, whose shape this is. */
export function reversePose(keys: CrossKeys, t: number, GUARD: Pose, flowing: Flowing, across: number, contact: number, duration: number, ballY: number): Drawn {
  const { swipe } = REVERSE_CLOCK, { impact, finish, hold, home } = REVERSE_STUDY;
  const p = strokeAt(keys, t, finish, hold, flowing);
  const into = smooth(t, swipe, 440), weight = into - smooth(t, 2150, home);
  const rear = smooth(t, swipe, 480) - smooth(t, 2120, 2310), base = smooth(t, swipe, 480) - smooth(t, 1900, 2100);
  const reach = smooth(t, 420, 648) - smooth(t, 1650, 1870), drop = smooth(t, 621, 778) - smooth(t, 1620, 1840), turn = smooth(t, 666, 953) - smooth(t, 1600, 1910);
  const hipYaw = lerp(p.yaw, -.188 + .542 * turn, base);
  p.stride = base;
  p.slide = -.039 * (smooth(t, swipe, 534) - smooth(t, 2020, 2190));
  p.backFoot = [-.13 + .333 * rear + .52 * reach, .08 + .065 * rise(rear) + .083 * rise(reach), -.25 + .162 * rear + .257 * reach];
  p.backFootYaw = 1.38 - .986 * rear + .593 * reach;
  p.frontFoot = [lerp(-.10 - .449 * base, ANKLE_X, drop), .08 + .063 * rise(base) - .011 * drop + .017 * rise(drop), lerp(.27 - .282 * base, ANKLE_Z, drop)];
  p.frontFootYaw = lerp(lerp(GUARD.yaw * .77, -.32, base), BEARING, drop);
  p.toe = PITCH * drop / 2.4;
  // His hips a thigh's length from the knee on the turf, however he turns over it.
  const dx = p.hip[0] - .135 * Math.cos(hipYaw) - KNEE[0], dz = p.hip[2] + .135 * Math.sin(hipYaw) - KNEE[2];
  const lifted = drop * (KNEE[1] + .045 + Math.sqrt(.43 ** 2 - dx * dx - dz * dz) - p.hip[1]);
  p.hip = [p.hip[0], p.hip[1] + lifted, p.hip[2]]; p.chest = [p.chest[0], p.chest[1] + lifted, p.chest[2]];
  // The handle round in front of his thigh on the way up.
  p.grip = [p.grip[0], p.grip[1], p.grip[2] + .08 * rise(smooth(t, swipe, 440))];
  // Bent down over a ball at his toes.
  const low = lowness(ballY) * (smooth(t, 720, 808) - smooth(t, 850, 1000));
  p.chest = [p.chest[0] + LEAN[0] * low, p.chest[1] + LEAN[1] * low, p.chest[2] + LEAN[2] * low];
  if (across) {
    // All of him goes across for the line.
    const over = across * (smooth(t, swipe, 648) - smooth(t, 1900, 2340));
    p.hip = across3(p.hip, over); p.chest = across3(p.chest, over); p.grip = across3(p.grip, over);
    p.frontFoot = across3(p.frontFoot, across * (smooth(t, swipe, 480) - smooth(t, 1880, 2160)));
    p.backFoot = across3(p.backFoot, across * (smooth(t, swipe, 480) - smooth(t, 2120, 2310)));
  }
  const active = into - smooth(t, 2070, 2350), loaded = smooth(t, 380, 549) - smooth(t, 689, 792), through = smooth(t, 719, 820) - smooth(t, 895, 990);
  const cross = smooth(t, 673, 726) - smooth(t, 762, 827), drive = smooth(t, 708, 770) - smooth(t, 770, 799), fold = smooth(t, 814, 942) - smooth(t, 1510, 1840);
  return { pose: p, fit: {
    // The study draws his head at 94%.
    weight, headLift: FULL_HEAD * .45 + .028 + .016 * active, headRoll: -.04 + .12 * loaded + .235 * fold + .173 * through,
    headForward: -.04 * fold - .036 * loaded, hipYaw, wristRadius: .122, leadOpening: .15, openStance: true, roundElbows: true,
    frontKnee: { target: across3(KNEE, across), weight: drop },
    elbows: { weight: active, directions: [
      [-1.16 - .23 * loaded + .69 * fold, -.79 - .82 * through - .15 * fold, .53 - .75 * loaded + 1.06 * fold + .23 * through + .34 * drive],
      [1.18 - 1.26 * loaded - .32 * cross + .13 * fold + .28 * drive, -.88 + .385 * through + .71 * loaded - 2.46 * cross + 1.47 * drive + 1.18 * fold, .44 + 1.17 * loaded - 1.18 * fold + 1.13 * cross],
    ] },
  }, age: t < impact ? contact * smooth(t, 350, impact) : MathUtils.mapLinear(t - MathUtils.clamp(t - finish, 0, hold - finish), impact, home - hold + finish, contact, duration) };
}
/** How far his chest goes down and forward for the lowest ball. */
const LEAN: Point = [.05, -.08, .16];
