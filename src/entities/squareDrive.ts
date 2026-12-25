/**
 * The square drive, read frame by frame from a coaching clip filmed from the
 * bowler's end and square on from the off side, the whole stroke in both.
 *
 * The front foot goes a long way down the pitch and a little across as the
 * bat goes up beside the back shoulder, and he is down over a bent front knee,
 * the back leg long behind him on its toe, before the bat comes. The head
 * leans out over the ball and stays there. The hands go through low and in
 * front of him with the blade lying back behind them, and the ball is let come
 * and met late, under his eyes beside the front pad, the bat slanting down and
 * back from the hands with its face open square. Then both arms go out long
 * after it towards the bowler, the blade coming up in front of him, and on up
 * over his head, the bat laid back over the helmet, his chest come round.
 *
 * The ball is met on the flat of the blade, and his wrists open after it: the
 * flat goes to the sky and the bowler and the curved back to the ground, it
 * looks at the bowler as the bat stands up, and at the sky again laid over his
 * head, the back of the blade to the helmet. The stickers in the clip show
 * which is which. On the clip's own time from the plant to the finish,
 * a little quickened after it. Handed what it needs of `Batter.ts`, as `cut.ts` is.
 */
import { MathUtils, Quaternion, Vector3 } from 'three';
import type { Fit, Pose } from './Batter';
import { across3, crossMeeting, FULL_HEAD, ridden, strokeAt, type CrossKeys } from './pull';

type Point = readonly [number, number, number];
type Flowing = (keys: CrossKeys, age: number) => Pose;

/** From the swipe, in milliseconds. */
export const SQUARE = { top: 70, plant: 105, impact: 160, long: 225, up: 335, finish: 500, hold: 640, home: 1000 } as const;
export const SQUARE_DRIVE_CONTACT_MS = SQUARE.impact, SQUARE_DRIVE_TOTAL_MS = SQUARE.home;
/** The line it is drawn at, and how far behind the other drives' contact he lets the ball come. */
export const SQUARE_LINE = .42, SQUARE_MEETS_AT = -.08;

const smooth = MathUtils.smoothstep, lerp = MathUtils.lerp;
/** The face at the ball: square on the off side and a little back at the bowler. */
const FACE: Point = [.81, .19, .575];

/** A moment of a drive: where he is, where the toe of the bat points, and which way its flat looks. */
type Drawn = { time: number; hip: Point; chest: Point; yaw: number; face: number; look: number; grip: Point; toe: Point; flat?: Point };
export function squareKeys(GUARD: Pose, from: Pose, home: Pose): CrossKeys {
  const drawn: Drawn[] = [];
  const key = (time: number, hip: Point, chest: Point, yaw: number, face: number, look: number, grip: Point, toe: Point, flat?: Point) => { drawn.push({ time, hip, chest, yaw, face, look, grip, toe, flat }); };
  // Up beside the back shoulder as the foot goes out; down on it before the bat comes.
  key(SQUARE.top, [-.03,.82,.10], [.12,1.14,.08], 1.42, .10, .10, [.45,1.05,-.03], [.02,.97,-.20]);
  key(SQUARE.plant, [-.01,.74,.19], [.145,1.075,.145], 1.44, .16, .18, [.52,.98,.05], [.10,.80,-.60]);
  // The hands through first, the blade lying back.
  key(134, [.005,.712,.235], [.16,1.06,.17], 1.38, .22, .26, [.56,.86,.27], [.28,.10,-.955]);
  key(SQUARE.impact, [.01,.70,.262], [.165,1.055,.18], 1.24, .28, .32, [.50,.80,.54], [.57,-.58,-.58]);
  key(178, [.013,.698,.272], [.165,1.055,.18], 1.09, .34, .32, [.47,.84,.64], [.78,-.60,-.15]);
  // Out long towards the bowler, the blade up in front of him.
  key(200, [.017,.70,.28], [.165,1.055,.18], .82, .42, .28, [.45,.94,.70], [.84,-.25,.48], [-.10,.82,.57]);
  key(SQUARE.long, [.02,.704,.285], [.165,1.06,.18], .57, .48, .22, [.43,1.08,.735], [.74,.12,.66], [-.54,.62,.49]);
  key(275, [.027,.712,.29], [.165,1.07,.18], .40, .54, .14, [.41,1.29,.735], [.60,.62,.50], [-.66,.12,.64]);
  key(SQUARE.up, [.035,.722,.295], [.17,1.085,.19], .38, .55, .06, [.385,1.46,.69], [.44,.89,.12], [-.22,0,.97]);
  key(395, [.043,.733,.30], [.175,1.095,.205], .39, .55, .02, [.36,1.59,.66], [.38,.80,-.46], [-.10,.45,.88]);
  key(450, [.048,.74,.30], [.18,1.10,.215], .43, .55, 0, [.335,1.655,.61], [.34,.38,-.86], [-.05,.90,.42]);
  key(SQUARE.finish, [.05,.745,.30], [.18,1.105,.22], .42, .55, 0, [.32,1.68,.575], [.32,-.02,-.95], [0,1,0]);
  key(SQUARE.hold, [.05,.745,.30], [.18,1.105,.22], .42, .55, 0, [.32,1.68,.575], [.32,-.02,-.95], [0,1,0]);
  // Back up off the front foot, the bat down in front of him and into his guard.
  key(715, [.055,.785,.24], [.20,1.14,.195], 0.62, 0.42, 0, [.40,1.52,.66], [.20,.90,-.40], [.10,.42,.90]);
  key(785, [.03,.84,.16], [.155,1.185,.145], 0.84, 0.26, 0, [.43,1.27,.56], [.20,.95,-.22], [.55,.10,.82]);
  key(850, [0,.885,.08], [.10,1.23,.09], 1.02, 0.12, 0, [.40,1.09,.38], [.32,.87,-.37], [.88,-.20,.35]);
  key(915, [-.03,.92,.01], [.05,1.26,.05], 1.17, .05, 0, [.345,.98,.24], [.40,.76,-.49], [.90,-.43,.12]);
  return drivenKeys(GUARD, from, home, drawn, SQUARE.impact, FACE, SQUARE.home);
}
/** The keys of a drive drawn that way, met at `impact` with the flat looking to `at`: the lofted one's too (`loftedSquare.ts`). */
export function drivenKeys(GUARD: Pose, from: Pose, home: Pose, drawn: Drawn[], impact: number, at: Point, end: number): CrossKeys {
  // Which way the flat of the blade looks. Drawn from just after the ball on; into it, only what the handle carries it to.
  const hit = drawn.findIndex(k => k.time === impact), up = (i: number) => new Vector3(...drawn[i].toe).normalize().negate();
  const square = (i: number, looks: Point) => { const face = new Vector3(...looks), axis = up(i); return face.addScaledVector(axis, -face.dot(axis)).normalize(); };
  const carry = (i: number, prev: number) => faces[prev].clone().applyQuaternion(new Quaternion().setFromUnitVectors(up(prev), up(i)));
  const faces: Vector3[] = []; faces[hit] = square(hit, at);
  for (let i = hit + 1; i < drawn.length; i++) { const { flat } = drawn[i]; faces[i] = flat ? square(i, flat) : carry(i, i - 1); }
  for (let i = hit - 1; i >= 0; i--) faces[i] = carry(i, i + 1);
  return [{ time: 0, pose: from }, ...drawn.map(({ time, toe, flat: _, ...body }, i) => ({ time, pose: { ...GUARD, ...body, batUp: [-toe[0], -toe[1], -toe[2]] as Point, batFace: faces[i].toArray() as unknown as Point } })), { time: end, pose: home }];
}
/** To the game's own ball: the hands down for a full one, and he a little lower with them. */
export function squareMeeting(keys: CrossKeys, ball: Vector3, flowing: Flowing): CrossKeys {
  const under = Math.max(0, .54 - ball.y), low: Record<number, number> = { [SQUARE.plant]: .3, 134: .7, [SQUARE.impact]: 1, 178: 1, 200: .9, [SQUARE.long]: .7, 275: .4, [SQUARE.up]: .15 };
  keys = keys.map(({ time, pose }) => ({ time, pose: low[time] ? { ...pose, chest: [pose.chest[0] + .10 * under * low[time], pose.chest[1] - .25 * under * low[time], pose.chest[2]] } : pose }));
  return crossMeeting(keys, ball, SQUARE.impact, { [SQUARE.plant]: .2, 134: .65, [SQUARE.impact]: 1, 178: .62, 200: .45, [SQUARE.long]: .3 }, flowing);
}

const mixed = (from: Point, to: Point, by: number): Point => [lerp(from[0], to[0], by), lerp(from[1], to[1], by), lerp(from[2], to[2], by)];
/** The shot, `t` after the swipe: see `suplaPose`, whose shape this is. */
export function squarePose(keys: CrossKeys, t: number, GUARD: Pose, flowing: Flowing,
  across: number, contact: number, duration: number): { pose: Pose; age: number; fit: Fit } {
  const { top, plant, impact, long, up, finish, hold, home } = SQUARE;
  const p = strokeAt(keys, t, finish, hold, flowing);
  if (t < plant) ridden(p, keys, true, smooth(t, 0, plant));
  else if (t > 850 && t < home) ridden(p, keys, false, 1 - smooth(t, 850, home));
  // The long stride, landing on the heel; and back with him.
  const step = smooth(t, 0, plant), back = smooth(t, 690, 880), planted = step - back;
  p.frontFootYaw = lerp(GUARD.yaw * .77, .62, planted);
  p.frontFoot = [lerp(-.10, .15, planted), .08 + .10 * Math.sin(Math.PI * step) + .07 * Math.sin(Math.PI * back), lerp(.27, .66, planted)];
  // The back boot pivots and peels up on to its toe as his weight goes, and the toe stays where it is.
  const pivot = smooth(t, 20, 150) - smooth(t, 700, 890), peel = smooth(t, 60, 215) - smooth(t, 690, 860);
  p.heel = .10 * pivot + .24 * peel;
  p.backFootYaw = lerp(1.38, .72, pivot);
  const sole = (pitch: number) => .225 * Math.cos(2.4 * pitch) - .07 * Math.sin(2.4 * pitch);
  p.backFoot = [-.13 + .02 * pivot + .225 * Math.sin(1.38) - sole(p.heel) * Math.sin(p.backFootYaw), .08, -.25 - .10 * pivot + .225 * Math.cos(1.38) - sole(p.heel) * Math.cos(p.backFootYaw)];
  p.stride = planted;
  if (across) {
    const over = smooth(t, 0, plant) - smooth(t, 690, 900);
    p.hip = across3(p.hip, across * over); p.chest = across3(p.chest, across * over); p.grip = across3(p.grip, across * over);
    p.frontFoot = across3(p.frontFoot, across * planted); p.backFoot = across3(p.backFoot, across * pivot * .6);
  }
  const active = smooth(t, 0, top) - smooth(t, 850, 970), lead = smooth(t, 100, 155), through = smooth(t, 188, long + 45), high = smooth(t, 260, up + 70) - smooth(t, hold + 20, 800);
  p.slide = -.02 * active;
  return { pose: p, fit: {
    weight: smooth(t, 0, top) - smooth(t, 850, home), wristRadius: .105 + .03 * (smooth(t, 162, 180) - smooth(t, 196, 230)) + .02 * (smooth(t, 240, 268) - smooth(t, 340, 375)), leadOpening: .16, hipYaw: lerp(p.yaw, .8, planted * .6), headRoll: -.04, headLift: FULL_HEAD + .02,
    frontToeLift: .34 * (smooth(t, 20, 60) - smooth(t, plant - 25, plant + 15)),
    elbows: { weight: active, directions: [
      // The top elbow up and leading at the ball, out and up over the hands' path after it; the bottom one tucked, then opening out to the off.
      mixed(mixed(mixed([.1, -.8, .7], [-.38, .2, .9], lead), [-.9, 0, .5], through), [-1, .1, .6], high),
      mixed(mixed(mixed([.3, -.7, -.8], [1.1, -.9, -.3], lead), [1.4, -.45, .1], through), [1.2, -.35, .5], high),
    ] },
  }, age: t <= impact ? contact * t / impact : MathUtils.mapLinear(t, impact, home, contact, duration) };
}
