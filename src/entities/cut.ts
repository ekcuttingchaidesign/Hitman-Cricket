/**
 * The square cut's version two: off the front foot, read frame by frame from a
 * clip filmed from the bowler's end (25 frames a second, about a third of life
 * speed, so a frame of it is thirteen milliseconds here).
 *
 * The front foot goes across to the line with the back knee tucked in behind
 * it, up on its toe, and he stays down over it. The bat goes up over the back
 * shoulder, and as the hands go out at the ball it lies back behind them until
 * they have got there; then the wrists throw the blade out past them and down
 * on to the ball, the arms long and the hands above it. It comes round level
 * and up as the chest opens to the bowler, and is laid over the front
 * shoulder, the hands beside his jaw, while he watches it go square.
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
export const CUT_V2 = { top: 62, impact: 160, level: 228, up: 312, finish: 400, hold: 530, home: 940 } as const;
export const CUT_V2_CONTACT_MS = CUT_V2.impact, CUT_V2_TOTAL_MS = CUT_V2.home;
/** The clip's ball: how wide of middle and how high he is drawn for one, and the lowest and the narrowest it is played to. */
export const CUT_V2_BALL = { x: .64, y: .82 } as const;
export const CUT_V2_FROM = { x: .24, y: .45 } as const;

const smooth = MathUtils.smoothstep, lerp = MathUtils.lerp;

export function cutKeys(GUARD: Pose, from: Pose, home: Pose): CrossKeys {
  const keys: CrossKeys = [{ time: 0, pose: from }];
  // `toe` is where the blade points from the hands.
  const key = (time: number, hip: Point, chest: Point, yaw: number, face: number, look: number, grip: Point, toe: Point, batFace: Point) => {
    keys.push({ time, pose: { ...GUARD, hip, chest, yaw, face, look, grip, batUp: [-toe[0], -toe[1], -toe[2]], batFace } });
  };
  // Up over the back shoulder, the front one turned in under his chin.
  key(CUT_V2.top, [-.04,.80,-.07], [.13,1.10,.03], 1.62, .16, .08, [.52,1.15,.06], [.07,.95,-.30], [.97,.05,.2]);
  // The hands gone out at it, the blade still lying back behind them.
  key(100, [-.02,.775,-.045], [.15,1.08,.055], 1.40, .24, .13, [.62,1.11,.22], [-.02,.52,-.85], [.97,.1,-.08]);
  key(134, [.0,.77,-.025], [.165,1.075,.07], 1.14, .30, .17, [.655,1.08,.33], [.24,.10,-.965], [.95,-.12,.27]);
  key(CUT_V2.impact, [.02,.77,-.005], [.175,1.078,.08], .90, .34, .2, [.60,1.06,.42], [.80,-.42,-.42], [.42,-.12,.90]);
  key(190, [.045,.78,.01], [.185,1.09,.085], .66, .38, .15, [.55,1.13,.45], [.97,-.22,.10], [-.10,.1,.99]);
  // Round level, the wrists rolling the face down over it, and only then up.
  key(CUT_V2.level, [.07,.795,.022], [.198,1.115,.083], .42, .46, .08, [.45,1.20,.46], [.93,.03,.36], [-.36,-.06,.93]);
  key(256, [.092,.812,.031], [.202,1.137,.08], .24, .56, .04, [.38,1.265,.46], [.71,.11,.69], [-.62,-.30,.72]);
  key(284, [.115,.832,.038], [.207,1.162,.077], .10, .64, .01, [.30,1.325,.445], [.27,.40,.875], [-.42,-.76,.50]);
  key(CUT_V2.up, [.133,.849,.043], [.21,1.185,.073], .01, .70, 0, [.23,1.375,.425], [-.08,.82,.56], [-.20,-.55,.81]);
  key(352, [.146,.862,.046], [.205,1.205,.068], -.06, .75, 0, [.16,1.40,.43], [-.42,.905,-.04], [-.2,-.04,.97]);
  key(CUT_V2.finish, [.15,.866,.046], [.20,1.21,.066], -.10, .78, 0, [.09,1.39,.415], [-.68,.64,-.35], [-.25,.38,.89]);
  keys.push({ time: CUT_V2.hold, pose: keys[keys.length - 1].pose });
  // Forward off the shoulder and stood up in front of him, and down into his guard.
  key(620, [.10,.88,.03], [.16,1.225,.06], .12, .52, 0, [.19,1.33,.47], [-.12,.985,.0], [-.1,.1,.99]);
  key(720, [.02,.905,0], [.09,1.25,.045], .56, .26, 0, [.35,1.15,.40], [.30,.92,-.20], [.25,.2,.95]);
  key(830, [-.04,.93,-.02], [.035,1.272,.034], 1.04, .07, 0, [.33,.99,.24], [.40,.76,-.5], [.31,.6,.7]);
  keys.push({ time: CUT_V2.home, pose: home });
  return keys;
}
/** To the game's own ball: down over a lower one and up a little for a higher, his legs already near straight, from the plant to the ball, and the hands making up what is left. */
export function cutMeeting(keys: CrossKeys, ball: Vector3, flowing: Flowing): CrossKeys {
  const low = MathUtils.clamp(CUT_V2_BALL.y - ball.y, -.32, .32), tall = low < 0;
  const down: Record<number, number> = { [CUT_V2.top]: .35, 100: .75, 134: .95, [CUT_V2.impact]: 1, 190: .72, [CUT_V2.level]: .55, 256: .3, 284: .1 };
  const by = (p: Point, d: number): Point => [p[0], p[1] - d, p[2]];
  const bent = keys.map(({ time, pose }) => { const d = low * (tall && (time > 240 || time <= CUT_V2.top) ? 0 : down[time] ?? 0);
    return { time, pose: d ? { ...pose, hip: by(pose.hip, d * (tall ? .1 : .26)), chest: by(pose.chest, d * (tall ? .22 : .36)), grip: by(pose.grip, d * .8) } : pose }; });
  return crossMeeting(bent, ball, CUT_V2.impact, { 100: .3, 134: .75, [CUT_V2.impact]: 1, 190: .62, [CUT_V2.level]: .3 }, flowing);
}

const mixed = (from: Point, to: Point, by: number): Point => [lerp(from[0], to[0], by), lerp(from[1], to[1], by), lerp(from[2], to[2], by)];
/** The shot, `t` after the swipe: see `suplaPose`, whose shape this is. */
export function cutPose(keys: CrossKeys, t: number, GUARD: Pose, flowing: Flowing,
  across: number, contact: number, duration: number): { pose: Pose; age: number; fit: Fit } {
  const { top, impact, finish, hold, home } = CUT_V2;
  const p = strokeAt(keys, t, finish, hold, flowing);
  if (t < top) ridden(p, keys, true, smooth(t, 0, top));
  else if (t > 740 && t < home) ridden(p, keys, false, 1 - smooth(t, 740, home));
  const into = smooth(t, 0, top), step = smooth(t, 0, 84), back = smooth(t, 560, 760), planted = step - back;
  p.frontFoot = [-.10 + .42 * planted, .08 + .07 * Math.sin(Math.PI * step) + .07 * Math.sin(Math.PI * back), .27 + .11 * planted];
  p.frontFootYaw = lerp(GUARD.yaw * .77, .42, planted);
  // The back boot up on its toe, which stays where it is, the knee tucked in behind the front one.
  const pivot = smooth(t, 10, 150) - smooth(t, 600, 800), lift = smooth(t, 20, 130) + .35 * smooth(t, 200, finish) - 1.35 * smooth(t, 590, 800);
  p.heel = .22 * lift;
  p.backFootYaw = lerp(1.38, 1.16, pivot);
  const sole = .225 * Math.cos(2.4 * p.heel) - .07 * Math.sin(2.4 * p.heel);
  p.backFoot = [-.13 + .225 * Math.sin(1.38) - sole * Math.sin(p.backFootYaw), .08, -.25 + .225 * Math.cos(1.38) - sole * Math.cos(p.backFootYaw)];
  p.stride = planted;
  if (across) {
    const over = smooth(t, 0, 90) - smooth(t, 560, 800);
    p.hip = across3(p.hip, across * over); p.chest = across3(p.chest, across * over); p.grip = across3(p.grip, across * over);
    p.frontFoot = across3(p.frontFoot, across * planted);
  }
  const active = into - smooth(t, 780, 910), out = smooth(t, 60, 150), wrap = smooth(t, 215, 340) - smooth(t, 600, 760);
  p.slide = -.02 * active;
  return { pose: p, fit: {
    weight: into - smooth(t, 780, home), wristRadius: .105, leadOpening: .16,
    hipYaw: lerp(p.yaw, .62, planted * .7), headRoll: -.04, headLift: FULL_HEAD + .02,
    elbows: { weight: active, directions: [
      mixed(mixed([.1, -.9, .7], [-.5, -.35, .9], out), [-.9, -.7, .35], wrap),
      mixed(mixed([.2, -.7, -.8], [.55, -1, -.1], out), [1, -.55, .5], wrap),
    ] },
  }, age: t <= impact ? contact * t / impact : MathUtils.mapLinear(t, impact, home, contact, duration) };
}
