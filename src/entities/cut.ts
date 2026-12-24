/**
 * The square cut's version two: off the front foot, read frame by frame from a
 * clip filmed from the bowler's end (25 frames a second, about a third of life
 * speed, so a frame of it is thirteen milliseconds here), and the bat's own
 * path from a second, side on from the off side and slowed from the leg side.
 *
 * The front foot strides out to the line as the back one is driven back the
 * other way, up on its toe, until he is low between the two with his legs wide
 * open, and he stays down there, his head at one height; the ball gone, the
 * front foot is drawn back in under him on its toe, the knee ahead of it. The bat goes up over the back
 * shoulder, and as the hands go out at the ball it lies back behind them until
 * they have got there; the ball is let come and met late, beside him, the toe
 * below the hands and still behind them. Then the wrists fling the blade round
 * flat in front of him, both arms going out straight towards the bowler after
 * it; it comes up with them still long, and only the wrists lay it back over
 * the front shoulder, while he watches the ball go square.
 *
 * Its own clock is the game's, from the swipe. Handed what it needs of
 * `Batter.ts`, as `pull.ts` is, whose shape this is.
 */
import { MathUtils, Vector3 } from 'three';
import type { Fit, Pose } from './Batter';
import { across3, crossMeeting, FULL_HEAD, ridden, strokeAt, type CrossKeys } from './pull';

type Point = readonly [number, number, number];
type Flowing = (keys: CrossKeys, age: number) => Pose;

/** From the swipe, in milliseconds. */
export const CUT_V2 = { top: 58, impact: 160, level: 245, up: 326, finish: 400, hold: 530, home: 940 } as const;
export const CUT_V2_CONTACT_MS = CUT_V2.impact, CUT_V2_TOTAL_MS = CUT_V2.home;
/** The clip's ball: how wide of middle and how high he is drawn for one, and the lowest and the narrowest it is played to. */
export const CUT_V2_BALL = { x: .64, y: .82 } as const;
/** How far behind the other strokes' contact he lets it come. */
export const CUT_V2_MEETS_AT = -.18;
export const CUT_V2_FROM = { x: .24, y: .45 } as const;

const smooth = MathUtils.smoothstep, lerp = MathUtils.lerp;

export function cutKeys(GUARD: Pose, from: Pose, home: Pose): CrossKeys {
  const keys: CrossKeys = [{ time: 0, pose: from }];
  // `toe` is where the blade points from the hands.
  const key = (time: number, hip: Point, chest: Point, yaw: number, face: number, look: number, grip: Point, toe: Point, batFace: Point) => {
    keys.push({ time, pose: { ...GUARD, hip, chest, yaw, face, look, grip, batUp: [-toe[0], -toe[1], -toe[2]], batFace } });
  };
  // Up over the back shoulder, the front one turned in under his chin.
  key(CUT_V2.top, [-.04,.8,-.07], [.13,1.1,.03], 1.62, .16, .08, [.52,1.15,.06], [.07,.95,-.30], [.97,.05,.2]);
  // The hands gone out at it, the blade falling back behind them until it lies level, and then a little below.
  key(100, [-.025,.768,-.02], [.145,1.07,.065], 1.50, .24, .13, [.57,1.16,.14], [-.02,.62,-.78], [.97,.1,.05]);
  key(122, [-.01,.754,0], [.155,1.057,.08], 1.36, .28, .16, [.605,1.14,.20], [.10,.12,-.985], [.98,-.05,.10]);
  key(141, [.005,.743,.018], [.165,1.05,.09], 1.18, .31, .19, [.62,1.11,.28], [.32,-.20,-.93], [.93,-.08,.34]);
  // Met late, beside him, the toe still behind the hands.
  key(CUT_V2.impact, [.02,.738,.03], [.17,1.048,.1], .97, .34, .2, [.61,1.07,.37], [.62,-.45,-.64], [.66,-.10,.74]);
  key(182, [.035,.738,.038], [.175,1.052,.103], .78, .38, .17, [.575,1.085,.47], [.86,-.44,.05], [.02,.16,.99]);
  // Flung round in front of him, both arms going out straight after it, the wrists rolling the face down.
  key(203, [.05,.742,.043], [.18,1.058,.105], .61, .43, .12, [.535,1.11,.575], [.74,-.24,.63], [-.50,-.16,.85]);
  key(222, [.062,.747,.046], [.185,1.067,.104], .42, .48, .08, [.49,1.135,.645], [.60,-.05,.80], [-.62,-.44,.65]);
  key(CUT_V2.level, [.077,.754,.048], [.189,1.079,.102], .26, .54, .05, [.435,1.17,.685], [.40,.18,.90], [-.36,-.85,.36]);
  key(270, [.092,.762,.048], [.194,1.093,.098], .16, .60, .03, [.38,1.215,.70], [.20,.44,.875], [-.18,-.86,.47]);
  // Up with the arms still long, and only the wrists laying it back over the front shoulder.
  key(296, [.106,.77,.047], [.197,1.106,.094], .11, .66, .01, [.315,1.255,.73], [.04,.71,.70], [-.08,-.69,.72]);
  key(CUT_V2.up, [.118,.777,.046], [.198,1.117,.089], .08, .71, 0, [.25,1.29,.735], [-.10,.985,.15], [-.10,-.16,.98]);
  key(360, [.128,.782,.044], [.198,1.124,.083], .06, .75, 0, [.175,1.315,.705], [-.27,.87,-.42], [-.1,.41,.91]);
  key(CUT_V2.finish, [.132,.785,.042], [.196,1.128,.078], .05, .78, 0, [.115,1.32,.67], [-.38,.47,-.80], [-.15,.83,.53]);
  keys.push({ time: CUT_V2.hold, pose: keys[keys.length - 1].pose });
  // Stood up again in front of him, and down into his guard.
  key(620, [.09,.84,.03], [.155,1.185,.06], .25, .52, 0, [.20,1.28,.63], [-.12,.985,-.02], [-.1,.0,.99]);
  key(720, [.02,.905,0], [.09,1.25,.045], .60, .26, 0, [.35,1.15,.43], [.30,.92,-.20], [.25,.2,.95]);
  key(830, [-.04,.93,-.02], [.035,1.272,.034], 1.04, .07, 0, [.33,.99,.24], [.40,.76,-.5], [.31,.6,.7]);
  keys.push({ time: CUT_V2.home, pose: home });
  return keys;
}
/** To the game's own ball: down over a lower one and up a little for a higher, his legs already near straight, from the plant to the ball, and the hands making up what is left. */
export function cutMeeting(keys: CrossKeys, ball: Vector3, flowing: Flowing): CrossKeys {
  const low = MathUtils.clamp(CUT_V2_BALL.y - ball.y, -.32, .32), tall = low < 0;
  const down: Record<number, number> = { [CUT_V2.top]: .35, 100: .7, 122: .85, 141: .95, [CUT_V2.impact]: 1, 182: .85, 203: .65, 222: .5, [CUT_V2.level]: .32, 270: .15 };
  const by = (p: Point, d: number): Point => [p[0], p[1] - d, p[2]];
  const bent = keys.map(({ time, pose }) => { const d = low * (tall && (time > 190 || time <= 100) ? 0 : tall && time === 122 ? .15 : down[time] ?? 0);
    return { time, pose: d ? { ...pose, hip: by(pose.hip, d * (tall ? .1 : .13)), chest: by(pose.chest, d * (tall ? .22 : .3)), grip: by(pose.grip, d * .8) } : pose }; });
  return crossMeeting(bent, ball, CUT_V2.impact, { 100: .3, 122: .6, 141: .85, [CUT_V2.impact]: 1, 182: .7, 203: .4 }, flowing);
}

const mixed = (from: Point, to: Point, by: number): Point => [lerp(from[0], to[0], by), lerp(from[1], to[1], by), lerp(from[2], to[2], by)];
/** The shot, `t` after the swipe: see `suplaPose`, whose shape this is. */
export function cutPose(keys: CrossKeys, t: number, GUARD: Pose, flowing: Flowing,
  across: number, contact: number, duration: number): { pose: Pose; age: number; fit: Fit } {
  const { top, impact, finish, hold, home } = CUT_V2;
  const p = strokeAt(keys, t, finish, hold, flowing);
  if (t < top) ridden(p, keys, true, smooth(t, 0, top));
  else if (t > 740 && t < home) ridden(p, keys, false, 1 - smooth(t, 740, home));
  // The front foot strides out, toe up, and once the ball is well gone is drawn back in on its own toe, the knee going on ahead of it; then into his guard.
  const into = smooth(t, 0, top), step = smooth(t, 0, 92), draw = smooth(t, 292, 500), back = smooth(t, 590, 770), planted = step - back;
  const drawn = lerp(1, .42, draw), peel = .47 * (smooth(t, 280, 460) - smooth(t, 590, 750));
  p.toe = peel;
  p.frontFootYaw = lerp(GUARD.yaw * .77, lerp(.42, .62, draw), planted);
  const tread = (pitch: number) => .225 * Math.cos(2.4 * pitch) - .07 * Math.sin(2.4 * pitch) - .225;
  p.frontFoot = [-.10 + .40 * planted * drawn - tread(peel) * Math.sin(p.frontFootYaw), .08 + .10 * Math.sin(Math.PI * step) + .05 * Math.sin(Math.PI * back),
    .27 + .20 * planted * lerp(1, -1.7, draw) - tread(peel) * Math.cos(p.frontFootYaw)];
  // The back boot driven back the other way as he goes down into it, up on its toe, the leg long behind him; then it holds.
  const drive = smooth(t, 15, 150), gather = smooth(t, 600, 800), pivot = drive - gather;
  const lift = smooth(t, 20, 130) + .45 * smooth(t, 200, finish) - 1.45 * smooth(t, 590, 800);
  p.heel = .22 * lift;
  p.backFootYaw = lerp(1.38, 1.0, pivot);
  const sole = .225 * Math.cos(2.4 * p.heel) - .07 * Math.sin(2.4 * p.heel);
  p.backFoot = [-.13 - .03 * pivot + .225 * Math.sin(1.38) - sole * Math.sin(p.backFootYaw), .08 + .04 * Math.sin(Math.PI * gather), -.25 - .24 * pivot + .225 * Math.cos(1.38) - sole * Math.cos(p.backFootYaw)];
  // Down on to the front knee a little as that foot comes back, his hands with him.
  const sink = .065 * (smooth(t, 370, 520) - smooth(t, 535, 640)), sunk = (q: Point): Point => [q[0], q[1] - sink, q[2]];
  p.hip = sunk(p.hip); p.chest = sunk(p.chest); p.grip = sunk(p.grip);
  p.stride = planted;
  if (across) {
    const over = smooth(t, 0, 90) - smooth(t, 560, 800);
    p.hip = across3(p.hip, across * over); p.chest = across3(p.chest, across * over); p.grip = across3(p.grip, across * over);
    p.frontFoot = across3(p.frontFoot, across * planted);
  }
  const active = into - smooth(t, 780, 910), out = smooth(t, 60, 150), wrap = smooth(t, 215, 340) - smooth(t, 600, 760);
  p.slide = -.02 * active;
  // The bottom wrist given room to pass the top glove while the bat points where the arms do.
  const cross = smooth(t, 205, 245) - smooth(t, 268, 310);
  return { pose: p, fit: {
    weight: into - smooth(t, 780, home), wristRadius: .105 + .03 * cross, leadOpening: .16,
    hipYaw: lerp(p.yaw, .62, planted * .7), headRoll: -.04, headLift: FULL_HEAD + .02,
    frontToeLift: .38 * (smooth(t, 0, 45) - smooth(t, 60, 100)),
    elbows: { weight: active, directions: [
      mixed(mixed([.1, -.9, .7], [-.5, -.35, .9], out), [-.9, -.7, .35], wrap),
      mixed(mixed(mixed([.2, -.7, -.8], [.55, -1, -.1], out), [1, -.55, .5], wrap), [1.3, -.5, 0], cross),
    ] },
  }, age: t <= impact ? contact * t / impact : MathUtils.mapLinear(t, impact, home, contact, duration) };
}

/**
 * Version one off a length and at the ribs: his own way of standing to it, back
 * and across on to the back foot, crouched, the weight kept there; and version
 * two's bat, on version two's clock. Drawn as version two's keys with the trunk
 * set back over the back foot, so the two swings stay one.
 */
export const BACK_CUT_LINE = .58, BACK_CUT_FROM = { x: .10, y: .45 } as const;
export function backCutKeys(GUARD: Pose, from: Pose, home: Pose): CrossKeys {
  const moved = (p: Point, by: Point, much: number): Point => [p[0] + by[0] * much, p[1] + by[1] * much, p[2] + by[2] * much];
  return cutKeys(GUARD, from, home).map(({ time, pose }) => {
    const much = smooth(time, 0, 100) * (1 - smooth(time, 600, 800)), up = smooth(time, 200, 400);
    return !much ? { time, pose } : { time, pose: { ...pose, hip: moved(pose.hip, [.06 - .06 * up, .02 + .07 * up, -.20], much), chest: moved(pose.chest, [-.03 - .05 * up, .02 + .07 * up, -.09 - .03 * up], much), grip: moved(pose.grip, [-.05, .02 + .07 * up, -.07 + .06 * up], much) } };
  });
}
export function backCutPose(keys: CrossKeys, t: number, GUARD: Pose, flowing: Flowing,
  across: number, contact: number, duration: number): { pose: Pose; age: number; fit: Fit } {
  const drawn = cutPose(keys, t, GUARD, flowing, across, contact, duration), p = drawn.pose;
  // Undo version two's settling on to the front knee: he stays over the back one.
  const sink = .065 * (smooth(t, 370, 520) - smooth(t, 535, 640)), up = (q: Point): Point => [q[0], q[1] + sink, q[2]];
  p.hip = up(p.hip); p.chest = up(p.chest); p.grip = up(p.grip);
  // The back foot goes first, back and across and flat; the front one is drawn after it and rests on its toe.
  const back = smooth(t, 0, 85) - smooth(t, 640, 800), front = smooth(t, 25, 115) - smooth(t, 600, 760);
  const rest = smooth(t, 60, 130) - smooth(t, 610, 750), roll = smooth(t, 215, 400) - smooth(t, 600, 770);
  p.backFootYaw = lerp(1.38, 1.12, roll); p.heel = .16 * roll;
  const sole = .225 * Math.cos(2.4 * p.heel) - .07 * Math.sin(2.4 * p.heel);
  p.backFoot = [-.13 + (.23 + across) * back + .225 * Math.sin(1.38) - sole * Math.sin(p.backFootYaw), .08 + .06 * Math.sin(Math.PI * back), -.25 - .19 * back + .225 * Math.cos(1.38) - sole * Math.cos(p.backFootYaw)];
  p.toe = .12 * rest; p.frontFootYaw = lerp(GUARD.yaw * .77, .86, front);
  const tread = .225 * Math.cos(2.4 * p.toe) - .07 * Math.sin(2.4 * p.toe) - .225;
  p.frontFoot = [-.10 + (.17 + across) * front - tread * Math.sin(p.frontFootYaw), .08 + .06 * Math.sin(Math.PI * front), .27 - .09 * front - tread * Math.cos(p.frontFootYaw)];
  return { ...drawn, fit: { ...drawn.fit, frontToeLift: 0, hipYaw: lerp(p.yaw, .95, .6 * back),
    // The bottom arm's elbow out from his ribs, the trunk being further back from the ball.
    elbows: { weight: drawn.fit.elbows!.weight, directions: [drawn.fit.elbows!.directions[0], mixed(drawn.fit.elbows!.directions[1] as Point, [1.1, -.8, -.5], smooth(t, 25, 70) - smooth(t, 165, 215))] } } };
}

/**
 * Version one at a bouncer: the standing cut he always played there, tall on
 * the back foot with the bat wrapped over the front shoulder, and version
 * two's bat. Version one off a length again, stood up out of the crouch, and
 * jumped into: off the back foot with the front knee driven up as the hands go
 * out, the ball met in the air, and down on the back foot and then the front with the bat on its way over the shoulder (`TALL_HOP`).
 */
export const TALL_HOP = { off: 74, top: 192, down: 345, settled: 490, high: .20, give: .07 } as const;
/** How far off the turf he is, nought to one. */
const hopAt = (t: number) => smooth(t, TALL_HOP.off, TALL_HOP.top) - smooth(t, TALL_HOP.top + 10, TALL_HOP.down);
export function tallCutKeys(GUARD: Pose, from: Pose, home: Pose): CrossKeys {
  return backCutKeys(GUARD, from, home).map(({ time, pose }) => {
    const much = smooth(time, 0, 90) * (1 - smooth(time, 620, 800)), up = smooth(time, 200, 400);
    const by = (p: Point, early: number, late: number): Point => [p[0], p[1] + lerp(early, late, up) * much, p[2]];
    // The hands go up to it once the bat is over the shoulder, and no sooner; and the blade comes at it flatter than at a low one.
    const flat = .55 * (smooth(time, 122, 160) - smooth(time, 182, 245)), [ux, uy, uz] = pose.batUp;
    return !much ? { time, pose } : { time, pose: { ...pose, batUp: [ux, uy * (1 - flat), uz], hip: by(pose.hip, .13, .06), chest: by(pose.chest, .18, .09), grip: by(pose.grip, lerp(.12, .22, smooth(time, 58, 160)), .12) } };
  });
}
/** The keys are drawn standing, and all of him goes up with the jump, so the ball is met that much lower in them. */
export const tallCutMeeting = (keys: CrossKeys, ball: Vector3, flowing: Flowing) =>
  crossMeeting(keys, ball.clone().setY(ball.y - TALL_HOP.high * hopAt(CUT_V2.impact)), CUT_V2.impact, { 100: .3, 122: .6, 141: .85, [CUT_V2.impact]: 1, 182: .7, 203: .4 }, flowing);

export function tallCutPose(keys: CrossKeys, t: number, GUARD: Pose, flowing: Flowing,
  across: number, contact: number, duration: number): { pose: Pose; age: number; fit: Fit } {
  const air = hopAt(t), drawn = backCutPose(keys, t, GUARD, flowing, across, contact, duration), p = drawn.pose;
  // The knees give before he goes and again as he lands.
  const { off, down, settled, high, give } = TALL_HOP;
  const bend = give * (.6 * (smooth(t, 20, off) - smooth(t, off, off + 60)) + smooth(t, down - 45, down + 25) - smooth(t, down + 45, settled));
  const up = (q: Point, by: number): Point => [q[0], q[1] + by, q[2]];
  p.hip = up(p.hip, high * air - bend); p.chest = up(p.chest, high * air - bend * .9); p.grip = up(p.grip, high * air - bend * .8);
  // Landed, his weight comes forward between his feet and he stays down in his knees until he steps home.
  const settle = smooth(t, 300, 425) - smooth(t, 640, 790), on = (q: Point, fall: number, go: number): Point => [q[0], q[1] - fall * settle, q[2] + go * settle];
  p.hip = on(p.hip, .085, .13); p.chest = on(p.chest, .075, .08); p.grip = on(p.grip, .07, .04);
  // Back on to the back foot and off it, the leg left long behind him with the toe hanging; it comes in under him and is down first, turned further round.
  const back = smooth(t, 0, 80), hang = smooth(t, off - 14, off + 70) - smooth(t, 235, down), under = smooth(t, 205, down), home = smooth(t, 640, 800);
  const rock = smooth(t, 420, 540) - smooth(t, 610, 760);
  p.heel = .34 * hang + .10 * (smooth(t, down - 50, down) - smooth(t, down, down + 60)) + .12 * rock;
  p.backFootYaw = lerp(lerp(1.38, .98, under), 1.38, home);
  const sole = (pitch: number) => .225 * Math.cos(2.4 * pitch) - .07 * Math.sin(2.4 * pitch);
  const backX = lerp(-.13 + (.23 + across) * back - .07 * under, -.13, home), backZ = lerp(-.25 - .19 * back - .05 * hang + .11 * under, -.25, home);
  p.backFoot = [backX + .225 * Math.sin(1.38) - sole(p.heel) * Math.sin(p.backFootYaw), .08 + .05 * Math.sin(Math.PI * back) + high * .92 * air + .05 * Math.sin(Math.PI * home), backZ + .225 * Math.cos(1.38) - sole(p.heel) * Math.cos(p.backFootYaw)];
  // The front knee is driven up and across in front of him, the foot hanging under it; then the leg swings out and round and is put down last, wide and open to the bowler.
  const drawnIn = smooth(t, 20, 90), knee = smooth(t, 60, 185) - smooth(t, 200, 372), out = smooth(t, 205, 372), step = smooth(t, 600, 760);
  p.toe = .08 * drawnIn * (1 - out) + .24 * knee;
  p.frontFootYaw = lerp(lerp(lerp(GUARD.yaw * .77, .95, drawnIn), .42, out), GUARD.yaw * .77, step);
  const frontX = lerp(-.10 + (.17 + across) * drawnIn + .05 * knee - .17 * out, -.10, step), frontZ = lerp(.27 - .09 * drawnIn - .12 * knee + .10 * out, .27, step);
  p.frontFoot = [frontX - (sole(p.toe) - .225) * Math.sin(p.frontFootYaw), .08 + .03 * Math.sin(Math.PI * drawnIn) + high * .75 * knee + .16 * knee + .05 * Math.sin(Math.PI * step), frontZ - (sole(p.toe) - .225) * Math.cos(p.frontFootYaw)];
  // His hips open with that leg.
  drawn.fit.hipYaw = lerp(p.yaw, lerp(.95, .5, out), .6 * (back - home));
  return drawn;
}

/**
 * Version two at a bouncer: the lofted cut, read frame by frame from a clip
 * filmed from the bowler's end, live and slowed, on the clip's own time, which
 * is the game's to ten milliseconds.
 *
 * He stands where he is, a little down with the bat up over the back shoulder,
 * and goes up with the ball: the hands go out at shoulder height, the blade
 * lying back behind them; it is met late, the toe a little under the hands,
 * the legs straightening into it. The hands go on up over his head, up on his
 * toes, the blade still out square and its face to the bowler all the way; and
 * then come down in front of the lead shoulder, the blade up across him.
 */
export const HIGH_CUT = { top: 45, impact: 160, over: 320, finish: 580, hold: 650, home: 940 } as const;
export const HIGH_CUT_LINE = .52, HIGH_CUT_FROM = { x: .10, y: .95 } as const;
export function highCutKeys(GUARD: Pose, from: Pose, home: Pose): CrossKeys {
  const keys: CrossKeys = [{ time: 0, pose: from }];
  const key = (time: number, hip: Point, chest: Point, yaw: number, face: number, look: number, grip: Point, toe: Point, batFace: Point) => {
    keys.push({ time, pose: { ...GUARD, hip, chest, yaw, face, look, grip, batUp: [-toe[0], -toe[1], -toe[2]], batFace } });
  };
  key(HIGH_CUT.top, [-.05, .87, -.06], [.08, 1.20, .02], 1.42, .16, .08, [.42, 1.15, .08], [.02, .95, -.30], [.97, .05, .2]);
  key(85, [-.045, .872, -.04], [.075, 1.205, .03], 1.25, .22, .10, [.49, 1.20, .13], [-.10, .82, -.56], [.97, .15, .1]);
  key(115, [-.04, .888, -.02], [.06, 1.23, .035], 1.05, .28, .10, [.51, 1.29, .20], [-.02, .38, -.925], [.99, .05, .0]);
  key(140, [-.035, .905, -.01], [.045, 1.255, .035], .86, .32, .08, [.49, 1.35, .29], [.34, -.08, -.94], [.92, -.05, .34]);
  key(HIGH_CUT.impact, [-.03, .92, 0], [.03, 1.275, .03], .69, .36, .05, [.43, 1.38, .37], [.78, -.33, -.53], [.54, .05, .84]);
  key(182, [-.025, .933, .005], [.015, 1.29, .02], .53, .40, .02, [.37, 1.42, .45], [.96, -.27, -.05], [.05, .02, 1]);
  key(210, [-.02, .945, .01], [0, 1.312, .015], .39, .44, -.02, [.30, 1.51, .52], [.94, -.26, .22], [-.22, .05, .97]);
  key(245, [-.02, .968, .025], [-.015, 1.335, .01], .28, .48, -.05, [.22, 1.64, .53], [.93, -.29, .22], [-.2, .10, .97]);
  key(285, [-.02, .982, .03], [-.025, 1.35, .005], .21, .52, -.07, [.15, 1.77, .48], [.93, -.32, .16], [-.12, .15, .98]);
  key(HIGH_CUT.over, [-.02, .985, .03], [-.03, 1.353, .005], .18, .55, -.08, [.08, 1.84, .43], [.94, -.31, .10], [-.06, .14, .99]);
  key(390, [-.02, .967, .02], [-.03, 1.335, .005], .16, .58, -.06, [0, 1.81, .42], [.97, -.22, .05], [-.03, .08, 1]);
  key(450, [-.02, .925, -.01], [-.03, 1.288, .01], .15, .60, -.03, [-.09, 1.66, .45], [.99, .02, .10], [-.10, .02, 1]);
  key(515, [-.025, .90, -.02], [-.03, 1.262, .015], .16, .60, 0, [-.16, 1.47, .47], [.91, .40, .12], [-.13, .0, .99]);
  key(HIGH_CUT.finish, [-.03, .888, -.03], [-.03, 1.25, .02], .18, .60, 0, [-.19, 1.36, .46], [.77, .63, .08], [-.1, .0, .99]);
  keys.push({ time: HIGH_CUT.hold, pose: keys[keys.length - 1].pose });
  key(725, [-.035, .90, -.03], [-.01, 1.26, .025], .50, .42, 0, [.02, 1.23, .45], [.86, .50, -.05], [.08, -.02, 1]);
  key(800, [-.04, .92, -.03], [.02, 1.27, .03], .90, .20, 0, [.20, 1.08, .37], [.70, .66, -.26], [.2, .18, .96]);
  key(865, [-.045, .93, -.025], [.035, 1.272, .034], 1.15, .06, 0, [.32, .98, .24], [.42, .76, -.48], [.31, .5, .8]);
  keys.push({ time: HIGH_CUT.home, pose: home });
  return keys;
}
export const highCutMeeting = (keys: CrossKeys, ball: Vector3, flowing: Flowing) =>
  crossMeeting(keys, ball, HIGH_CUT.impact, { 85: .15, 115: .5, 140: .85, [HIGH_CUT.impact]: 1, 182: .8, 210: .4, 245: .15 }, flowing);
export function highCutPose(keys: CrossKeys, t: number, GUARD: Pose, flowing: Flowing,
  across: number, contact: number, duration: number): { pose: Pose; age: number; fit: Fit } {
  const { top, impact, finish, hold, home } = HIGH_CUT;
  const p = strokeAt(keys, t, finish, hold, flowing);
  if (t < top) ridden(p, keys, true, smooth(t, 0, top));
  else if (t > 800 && t < home) ridden(p, keys, false, 1 - smooth(t, 800, home));
  const into = smooth(t, 0, top), step = smooth(t, 0, 80) - smooth(t, 690, 840), rise = smooth(t, 130, 270) - smooth(t, 385, 500);
  // A small press forward, the pad to the bowler; up on both toes as he goes after it, and down again on to a bent back knee.
  p.frontFootYaw = lerp(GUARD.yaw * .77, .30, step); p.toe = .20 * rise;
  const tread = .225 * Math.cos(2.4 * p.toe) - .07 * Math.sin(2.4 * p.toe) - .225;
  p.frontFoot = [-.10 + .04 * step - tread * Math.sin(p.frontFootYaw), .08 + .04 * Math.sin(Math.PI * step), .27 + .05 * step - tread * Math.cos(p.frontFootYaw)];
  const pivot = smooth(t, 60, 230) - smooth(t, 680, 850);
  p.heel = .24 * (smooth(t, 50, 170) - smooth(t, 680, 850)) + .06 * rise; p.backFootYaw = lerp(1.38, .72, pivot);
  const sole = .225 * Math.cos(2.4 * p.heel) - .07 * Math.sin(2.4 * p.heel);
  p.backFoot = [-.13 + .225 * Math.sin(1.38) - sole * Math.sin(p.backFootYaw), .08, -.25 + .225 * Math.cos(1.38) - sole * Math.cos(p.backFootYaw)];
  p.stride = step;
  if (across) {
    // He leaves himself room, or goes to it, with both feet.
    const over = across * (smooth(t, 0, 90) - smooth(t, 660, 860)), feet = across * step;
    p.hip = across3(p.hip, over); p.chest = across3(p.chest, over); p.grip = across3(p.grip, over);
    p.frontFoot = across3(p.frontFoot, feet); p.backFoot = across3(p.backFoot, feet);
  }
  const active = into - smooth(t, 800, 920), out = smooth(t, 50, 145), high = smooth(t, 185, 300) - smooth(t, 400, 520), wrap = smooth(t, 400, 540) - smooth(t, 660, 800);
  return { pose: p, fit: {
    weight: into - smooth(t, 800, home), wristRadius: .105, leadOpening: .16, hipYaw: lerp(p.yaw, .5, step * .5), headRoll: -.03, headLift: FULL_HEAD + .02,
    elbows: { weight: active, directions: [
      mixed(mixed(mixed([.1, -.9, .7], [-.5, -.45, .9], out), [-.9, -.35, .5], high), [-.9, -.7, .3], wrap),
      mixed(mixed(mixed([.2, -.7, -.8], [1.1, -.8, -.5], out), [.8, -.6, .5], high), [1, -.7, .1], wrap),
    ] },
  }, age: t <= impact ? contact * t / impact : MathUtils.mapLinear(t, impact, home, contact, duration) };
}

/** Whether a ball is up where the short ball's two cuts are played, each with odds of its own. */
export const shortCut = (y: number) => y >= HIGH_CUT_FROM.y;
/** Which way a cut off pace is played, by the version asked for (four is version two, three version one) and the ball where he meets it; none for a yorker, which is cut the first way of all. One too close for version two off a length is version one's. */
export type CutForm = 'front' | 'back' | 'tall' | 'high';
export function cutForm(asked: number, x: number, y: number): CutForm | null {
  if (asked !== 3 && asked !== 4 || x < BACK_CUT_FROM.x || y < BACK_CUT_FROM.y) return null;
  if (shortCut(y)) return asked === 4 ? 'high' : 'tall';
  return asked === 4 && x >= CUT_V2_FROM.x ? 'front' : 'back';
}
