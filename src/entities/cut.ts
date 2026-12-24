/**
 * The square cut's version two: off the front foot, read frame by frame from a
 * clip filmed from the bowler's end (25 frames a second, about a third of life
 * speed, so a frame of it is thirteen milliseconds here), and the bat's own
 * path from a second, side on from the off side and slowed from the leg side.
 *
 * The front foot goes across to the line with the back knee tucked in behind
 * it, up on its toe, and he stays down over it. The bat goes up over the back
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
  key(CUT_V2.top, [-.04,.80,-.07], [.13,1.10,.03], 1.62, .16, .08, [.52,1.15,.06], [.07,.95,-.30], [.97,.05,.2]);
  // The hands gone out at it, the blade falling back behind them until it lies level, and then a little below.
  key(100, [-.025,.775,-.045], [.145,1.08,.05], 1.50, .24, .13, [.57,1.16,.14], [-.02,.62,-.78], [.97,.1,.05]);
  key(122, [-.01,.772,-.03], [.155,1.077,.06], 1.36, .28, .16, [.605,1.14,.20], [.10,.12,-.985], [.98,-.05,.10]);
  key(141, [.005,.77,-.02], [.165,1.076,.068], 1.18, .31, .19, [.62,1.11,.28], [.32,-.20,-.93], [.93,-.08,.34]);
  // Met late, beside him, the toe still behind the hands.
  key(CUT_V2.impact, [.02,.77,-.005], [.175,1.078,.075], .97, .34, .2, [.61,1.07,.37], [.62,-.45,-.64], [.66,-.10,.74]);
  key(182, [.035,.775,.008], [.183,1.085,.08], .78, .38, .17, [.575,1.10,.47], [.86,-.44,.05], [.02,.16,.99]);
  // Flung round in front of him, both arms going out straight after it, the wrists rolling the face down.
  key(203, [.052,.783,.015], [.19,1.098,.083], .61, .43, .12, [.535,1.14,.575], [.74,-.24,.63], [-.50,-.16,.85]);
  key(222, [.066,.793,.022], [.196,1.112,.083], .42, .48, .08, [.49,1.175,.645], [.60,-.05,.80], [-.62,-.44,.65]);
  key(CUT_V2.level, [.083,.806,.028], [.201,1.13,.081], .26, .54, .05, [.435,1.215,.685], [.40,.18,.90], [-.36,-.85,.36]);
  key(270, [.10,.82,.034], [.205,1.148,.079], .16, .60, .03, [.38,1.262,.70], [.20,.44,.875], [-.18,-.86,.47]);
  // Up with the arms still long, and only the wrists laying it back over the front shoulder.
  key(296, [.118,.836,.039], [.207,1.168,.077], .11, .66, .01, [.315,1.31,.73], [.04,.71,.70], [-.08,-.69,.72]);
  key(CUT_V2.up, [.134,.85,.043], [.207,1.187,.074], .08, .71, 0, [.25,1.35,.735], [-.10,.985,.15], [-.10,-.16,.98]);
  key(360, [.146,.861,.046], [.204,1.202,.069], .06, .75, 0, [.175,1.38,.705], [-.27,.87,-.42], [-.1,.41,.91]);
  key(CUT_V2.finish, [.15,.866,.046], [.20,1.21,.066], .05, .78, 0, [.115,1.385,.67], [-.38,.47,-.80], [-.15,.83,.53]);
  keys.push({ time: CUT_V2.hold, pose: keys[keys.length - 1].pose });
  // Stood up again in front of him, and down into his guard.
  key(620, [.10,.88,.03], [.16,1.225,.06], .25, .52, 0, [.20,1.33,.63], [-.12,.985,-.02], [-.1,.0,.99]);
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
  const bent = keys.map(({ time, pose }) => { const d = low * (tall && (time > 190 || time <= 100) ? 0 : down[time] ?? 0);
    return { time, pose: d ? { ...pose, hip: by(pose.hip, d * (tall ? .1 : .26)), chest: by(pose.chest, d * (tall ? .22 : .36)), grip: by(pose.grip, d * .8) } : pose }; });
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
  const into = smooth(t, 0, top), step = smooth(t, 0, 84), back = smooth(t, 560, 760), planted = step - back;
  p.frontFoot = [-.10 + .42 * planted, .08 + .07 * Math.sin(Math.PI * step) + .07 * Math.sin(Math.PI * back), .27 + .16 * planted];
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
  // The bottom wrist given room to pass the top glove while the bat points where the arms do.
  const cross = smooth(t, 205, 245) - smooth(t, 268, 310);
  return { pose: p, fit: {
    weight: into - smooth(t, 780, home), wristRadius: .105 + .03 * cross, leadOpening: .16,
    hipYaw: lerp(p.yaw, .62, planted * .7), headRoll: -.04, headLift: FULL_HEAD + .02,
    elbows: { weight: active, directions: [
      mixed(mixed([.1, -.9, .7], [-.5, -.35, .9], out), [-.9, -.7, .35], wrap),
      mixed(mixed(mixed([.2, -.7, -.8], [.55, -1, -.1], out), [1, -.55, .5], wrap), [1.3, -.5, 0], cross),
    ] },
  }, age: t <= impact ? contact * t / impact : MathUtils.mapLinear(t, impact, home, contact, duration) };
}
