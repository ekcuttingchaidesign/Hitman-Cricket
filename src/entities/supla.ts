/**
 * The Supla shot: Astra's rig (the branch `codex/supla-shot`, `SuplaShot.ts`
 * there), read frame by frame from a clip filmed from the bowler's end. The
 * flick off the pads hit for six: the back boot across, a dip with the hands
 * beside the pad, the bat cocked up, then whipped round with the wrists and
 * wrapped behind the helmet, and only then the hop onto a wider stance.
 *
 * The poses, the feet, the elbows and the clock from the top of the backlift on
 * are the study's to the number. What is the game's is at the top: how the
 * wind-up is fitted between the swipe and the ball (`suplaTime`), and how the
 * hands go down to a ball lower than the clip's (`suplaMeeting`).
 *
 * Handed what it needs of `Batter.ts` rather than importing it, since that file
 * imports this one.
 */
import { MathUtils, Quaternion, Vector3 } from 'three';
import type { Fit, Pose } from './Batter';

type Point = readonly [number, number, number];

/** The study's own clock, in milliseconds: the swing is 120 to the ball and another 230 to the wrap. */
export const SUPLA = {
  start: 0, across: 294, dip: 466, load: 540, impact: 660, lift: 736,
  wrap: 890, hop: 1070, land: 1206, gather: 1440, home: 2040,
} as const;
/**
 * From the swipe to the ball, the slog sweep's own wait: the study's wind-up
 * takes 540 ms and nobody can be asked to swipe that early, so it is hurried
 * into the first half, and the whip into the ball after it is at its own speed.
 */
export const SUPLA_CONTACT_MS = 240;
/** From the swipe to home in his guard: everything from the top of the backlift on at the study's speed. */
export const SUPLA_TOTAL_MS = SUPLA_CONTACT_MS + SUPLA.home - SUPLA.impact;
/** How far down the pitch from the crease it meets the ball: out in front of the front pad, as the slog sweep does, and a yorker on the full. */
export const SUPLA_MEETS_AT = .44;
/** The study's milliseconds at `ms` after the swipe: hurried to the top of the backlift, arriving there at the study's own speed. */
export function suplaTime(ms: number) {
  const wind = SUPLA_CONTACT_MS - (SUPLA.impact - SUPLA.load);
  if (ms >= wind) return Math.min(SUPLA.home, SUPLA.load + ms - wind);
  const u = Math.max(0, ms) / wind, rate = SUPLA.load / wind;
  // A cubic from the start to the load: the wind-up's even speed at the swipe, 1x where the whip takes over.
  return SUPLA.load * u * u * (3 - 2 * u) + wind * u * (1 - u) * ((1 - u) * rate - u);
}

// [rig ms, source frame, source frames per second of rig time].
const timing = [
  [SUPLA.start,32,71], [SUPLA.across,53,71], [SUPLA.dip,65,62],
  [SUPLA.load,69,34], [SUPLA.impact,74,55], [SUPLA.lift,77,31],
  [SUPLA.wrap,82,29], [SUPLA.hop,92,58], [SUPLA.land,100,59],
  [SUPLA.gather,114,60], [SUPLA.home,150,60],
] as const;
/** The clip's frame at `ms` on the study's clock. */
export function suplaFrame(ms: number) {
  if (ms <= SUPLA.start) return 32;
  if (ms >= SUPLA.home) return 150;
  const i = timing.findIndex(([time]) => time > ms);
  const [start, from, inRate] = timing[i-1], [end, to, outRate] = timing[i];
  const dt = end-start, u = (ms-start)/dt;
  // Cubic Hermite interpolation with rates specified per second.
  return MathUtils.lerp(from,to,u*u*(3-2*u))
    + dt/1000 * u*(1-u) * ((1-u)*inRate - u*outRate);
}

export type SuplaKeys = { time: number; pose: Pose }[];
/** The study's keys, by the clip's frames, between the pose he swings from and the guard he comes home to. */
export function suplaKeys(GUARD: Pose, from: Pose, home: Pose): SuplaKeys {
  const keys: SuplaKeys = [{ time: 32, pose: from }];
  const key = (frame: number, hip: Point, chest: Point, yaw: number, face: number, look: number,
    grip: Point, batUp: Point, batFace: Point, leadElbow = 0) => {
    keys.push({ time: frame, pose: { ...GUARD, hip, chest, yaw, face, look, grip, batUp, batFace, leadElbow } });
  };
  // The back boot goes across first. Drop the hands beside the front knee
  // and cock them back up as the weight settles, still looking up the pitch.
  key(45,[.035,.908,-.045],[.135,1.246,.013],1.29,.02,.01,
    [.33,.90,.12],[-.37,-.62,.69],[.52,.54,.75],-.28);
  key(53,[.083,.877,-.04],[.21,1.19,.058],1.21,.015,.04,
    [.39,.864,.15],[-.46,-.55,.70],[.51,.56,.74],-.24);
  key(61,[.103,.812,-.035],[.287,1.107,.068],1.05,-.02,.08,
    [.455,.772,.162],[-.56,-.37,.746],[.48,.64,.7],-.18);
  key(65,[.121,.778,-.04],[.32,1.064,.048],.96,-.055,.055,
    [.514,.76,.187],[-.61,-.38,.69],[.41,.68,.73],-.14);
  key(69,[.135,.794,-.04],[.31,1.104,.026],.79,-.08,.055,
    [.581,.91,.239],[-.52,-.64,.565],[.26,.63,.81],-.06);
  // The hands accelerate across the body as the toe drops under the ball.
  key(71,[.14,.815,-.039],[.317,1.128,.011],.61,-.12,.06,
    [.569,.999,.368],[-.889,-.285,.35],[-.22,.71,.71],.03);
  key(73,[.151,.845,-.035],[.33,1.16,-.014],.23,-.19,.055,
    [.407,1.11,.467],[-.56,.416,-.716],[-.66,.46,.78],.14);
  key(74,[.16,.866,-.031],[.34,1.18,-.024],-.075,-.3,.034,
    [.245,1.216,.465],[.125,.56,-.82],[-.765,.56,.16],.21);
  key(75,[.169,.883,-.026],[.357,1.19,-.048],-.26,-.46,-.018,
    [.176,1.285,.383],[.47,.02,-.882],[-.49,.79,-.42],.2);
  key(77,[.18,.907,-.021],[.369,1.206,-.08],-.55,-.78,-.14,
    [.095,1.412,.246],[.55,-.752,-.35],[.35,.59,-.82],.08);
  // The wrap is short. Swing the toe round behind the helmet before
  // bringing it back up. The front knee is still down at this point.
  key(79,[.19,.92,-.024],[.363,1.227,-.102],-.84,-1.09,-.24,
    [-.015,1.573,.21],[.264,-.866,.43],[.83,-.26,-.49],-.04);
  key(82,[.207,.93,-.034],[.368,1.244,-.112],-1.06,-1.42,-.31,
    [.108,1.592,-.201],[-.826,.387,.413],[.56,.37,.77],-.08);
  key(84,[.218,.933,-.04],[.381,1.248,-.115],-1.1,-1.54,-.3,
    [.112,1.588,-.206],[-.823,.404,.40],[.56,.37,.77],-.08);
  key(88,[.278,.969,-.048],[.41,1.283,-.131],-.98,-1.63,-.29,
    [.061,1.56,.273],[.19,-.757,.622],[.83,-.13,-.49],-.08);
  key(92,[.4,.987,.004],[.512,1.324,-.043],-.74,-1.49,-.23,
    [.209,1.344,.394],[.37,-.78,-.50],[-.13,.57,-.87],-.13);
  key(96,[.485,.895,.073],[.555,1.236,.119],-.47,-1.09,-.08,
    [.312,1.12,.53],[.31,.33,-.89],[-.55,.72,-.43],-.2);
  key(100,[.512,.819,.121],[.534,1.16,.216],-.23,-.67,.27,
    [.355,1.005,.625],[.56,.02,-.83],[-.63,.62,-.43],-.2);
  key(106,[.531,.884,.15],[.54,1.224,.262],-.08,-.4,.32,
    [.419,.987,.634],[.42,-.25,-.873],[-.63,.74,-.48],-.23);
  key(114,[.475,.924,.176],[.511,1.27,.285],.12,-.34,.25,
    [.45,1.01,.655],[.19,-.676,-.713],[-.39,.66,-.72],-.22);
  key(125,[.319,.928,.15],[.421,1.277,.21],.43,-.07,.06,
    [.447,.991,.655],[-.12,-.967,-.225],[.56,.34,-.81],-.18);
  key(138,[.097,.909,.057],[.213,1.247,.09],.87,-.05,.05,
    [.502,.944,.42],[-.49,-.81,.32],[.77,.13,.73],-.26);
  keys.push({ time: 150, pose: home });
  return keys;
}

/** Where the clip's ball is met in the rig's own space: 53 cm down the blade from the hands, off the thigh. */
const BLADE = .53, STUDY_BALL_Y = .92;
/**
 * The wrap taken off the helmet: the study drew his head at 85%, and round the
 * game's own the blade came through the back of the shell. The hands go this
 * much further back and out through those keys and no others.
 */
const WRAP_CLEAR: Record<number, Point> = { 82: [-.04, 0, -.03], 84: [-.04, 0, -.03] };
/** The toe of the bat from the hands, and how far it is kept off the turf. */
const TOE = .834, TOE_CLEAR = .03;
/** How much of the way to the ball each key round the contact goes, and of the bat's tilt down to it. */
const REACH: Record<number, number> = { 71: .25, 73: .8, 74: 1, 75: .8, 77: .25 };
/**
 * The keys taken to the game's own ball, at `ball` in the rig's space. The
 * clip's is met at the thigh and a full ball reaches the bat at the knee, so
 * round the contact the hands go down and the bat stands steeper, the body
 * giving a little with them. The backlift before it and the wrap after it are
 * left exactly where the study has them.
 */
export function suplaMeeting(keys: SuplaKeys, ball: Vector3): SuplaKeys {
  const at = keys.find(k => k.time === 74)!.pose;
  const up = new Vector3(...at.batUp).normalize();
  const low = MathUtils.clamp((STUDY_BALL_Y - ball.y) / (STUDY_BALL_Y - .19), 0, 1);
  // Tilted in the upright plane the bat lies in, no more than it must be: the more it turns here, the harder the wrists are thrown.
  const tilt = MathUtils.degToRad(42 * low ** 1.6);
  const axis = up.clone().cross(new Vector3(0,1,0)).normalize();
  const met = up.clone().applyAxisAngle(axis, tilt);
  const grip = ball.clone().addScaledVector(met, Math.max(BLADE, (TOE_CLEAR + TOE * met.y - ball.y) / met.y));
  const by = grip.sub(new Vector3(...at.grip)), give = Math.max(-.12, by.y * .4);
  return keys.map(({ time, pose }) => {
    const clear = WRAP_CLEAR[time], share = REACH[time];
    if (clear) return { time, pose: { ...pose, grip: [pose.grip[0] + clear[0], pose.grip[1] + clear[1], pose.grip[2] + clear[2]] } };
    if (!share) return { time, pose };
    const turn = new Quaternion().setFromAxisAngle(axis, tilt * share);
    const turned = (p: Point) => new Vector3(...p).applyQuaternion(turn).toArray() as Point;
    return { time, pose: { ...pose, batUp: turned(pose.batUp), batFace: turned(pose.batFace),
      grip: [pose.grip[0] + by.x * share, pose.grip[1] + by.y * share, pose.grip[2] + by.z * share],
      hip: [pose.hip[0], pose.hip[1] + give * share, pose.hip[2]], chest: [pose.chest[0], pose.chest[1] + give * share, pose.chest[2]] } };
  });
}

const handleAxis = new Vector3(0,1,0);
const wrapRoll = MathUtils.degToRad(-175);
/** The study's fit of the hands to the bat. Its head, at 85% and 47 mm up, is not the game's: he keeps his own. */
const fit = { wristRadius: .108, leadOpening: .14 };
const smooth = MathUtils.smoothstep;
const arc = (t: number, start: number, end: number) => Math.sin(Math.PI * smooth(t,start,end));

/**
 * The shot at `ms` on the study's clock: the pose, the age the elbow and knee
 * solvers read, from nought to `contact` and on to `duration`, and the rig's
 * fit. `across` is how far the ball's line has taken him off the clip's.
 */
export function suplaPose(keys: SuplaKeys, ms: number, GUARD: Pose, flowing: (keys: SuplaKeys, age: number) => Pose,
  across: number, contact: number, duration: number): { pose: Pose; age: number; fit: Fit } {
  const t = suplaFrame(ms);
  const p = { ...flowing(keys,t) };
  // Roll around the handle after impact. The blade's curved spine (-Z)
  // comes in toward the helmet while the toe follows its original path.
  const wrap = smooth(t,74,82)-smooth(t,87,100);
  if (wrap && p.bat) {
    p.bat = p.bat.clone().multiply(new Quaternion().setFromAxisAngle(handleAxis, wrapRoll*wrap));
    p.batFace = new Vector3(0,0,1).applyQuaternion(p.bat).toArray();
  }
  // Separate foot clocks keep the boots planted during the upper-body whip.
  const back = smooth(t,34,47), front = smooth(t,45,62);
  const jump = smooth(t,86,96), step = smooth(t,84,100);
  const gather = smooth(t,102,117), reset = smooth(t,117,134);
  const home = smooth(t,132,150);
  p.frontFoot = [-.10+.236*front+.198*step-.434*reset,
    .08+.058*arc(t,45,62)+.361*arc(t,83,100)+.085*arc(t,117,134),
    .27-.02*front+.248*step-.228*reset];
  p.backFoot = [-.13+.395*back+.64*jump-.323*gather-.712*home,
    .08+.048*arc(t,34,47)+.174*arc(t,86,96)+.097*arc(t,102,117)+.085*arc(t,132,150),
    -.25+.036*back+.165*jump+.096*gather-.297*home];
  p.frontFootYaw = GUARD.yaw*.77*(1-front+reset) - .11*step + .11*reset - .70*arc(t,83,105);
  p.backFootYaw = 1.38-.92*smooth(t,60,80)-.35*jump+1.27*home;
  p.heel = .16*(smooth(t,70,82)-smooth(t,87,95));
  // Pivot over the toe once the rear heel comes off the ground.
  const pivot = smooth(t,60,70) * (1-jump);
  const sole = .225*Math.cos(p.heel*2.4) - .07*Math.sin(p.heel*2.4);
  p.backFoot = [p.backFoot[0] + pivot * (.225*Math.sin(.92)-sole*Math.sin(p.backFootYaw)),
    p.backFoot[1], p.backFoot[2] + pivot * (.225*Math.cos(.92)-sole*Math.cos(p.backFootYaw))];
  p.stride = smooth(t,47,68)-smooth(t,124,150);
  const turn = smooth(t,65,79)-smooth(t,96,117);
  const wind = smooth(t,74,79)-smooth(t,89,97);
  const reach = smooth(t,66,73)-smooth(t,114,128);
  const roll = smooth(t,72,76)-smooth(t,96,112);
  p.slide = -.028*reach;
  p.look = (p.look ?? 0) - .20 * (smooth(t,70,76)-smooth(t,78,84));
  // Off to the ball's own line: each boot as it steps, and the body between them.
  if (across) {
    const over = smooth(t,34,60) - smooth(t,117,150), shift = (q: Point, by: number): Point => [q[0]+by,q[1],q[2]];
    p.backFoot = shift(p.backFoot, across*(back-home)); p.frontFoot = shift(p.frontFoot, across*(front-reset));
    p.hip = shift(p.hip, across*over); p.chest = shift(p.chest, across*over); p.grip = shift(p.grip, across*over);
  }
  const weight = smooth(t,32,60) - smooth(t,128,150);
  return { pose: p, age: t < 74 ? MathUtils.mapLinear(t,32,74,0,contact) : MathUtils.mapLinear(t,74,150,contact,duration), fit: {
    ...fit, weight, hipYaw: p.yaw*(1-turn)+.29*turn,
    headRoll: -.04-.08*(smooth(t,58,73)-smooth(t,91,99)),
    elbows: { weight: reach, directions: [
      [-.96,.23-.11*wind+.96*arc(t,69,79),.25-1.04*wind],
      [.94-.48*roll,-.93+1.93*roll,.56+1.84*roll],
    ] },
  } };
}
