/**
 * The square cut off the spinner, both ways he plays it, with the pace cut's
 * bat (`cut.ts`): the blade lying back behind the hands as they go out at the
 * ball, the ball let come and met late beside him, the wrists flinging it
 * round flat with both arms going out straight after it, and up with them
 * still long. How he stands to it is each version's own, as it was read from
 * its clip:
 *
 * One makes himself room. The back foot goes back to his stumps and the front
 * one out wide to leg, the stance opened, and the bat finishes over the front
 * shoulder.
 *
 * Two presses forward and then goes deep in the crease, the back foot a long
 * way back and the front one left out in front, down low on the back leg; he
 * comes up out of the crouch after the ball to a high finish, the hands over
 * the front shoulder and the blade back and up above it, clear of the helmet.
 */
import { MathUtils, Vector3 } from 'three';
import type { Fit, Pose } from './Batter';
import { BACK_CUT_LINE, backCutKeys, backCutPose, CUT_V2, CUT_V2_MEETS_AT, cutMeeting } from './cut';
import { across3, type CrossKeys } from './pull';

type Point = readonly [number, number, number];
type Flowing = (keys: CrossKeys, age: number) => Pose;

export const SPIN_CUT_CONTACT_MS = CUT_V2.impact, SPIN_CUT_TOTAL_MS = CUT_V2.home;
/** How far out on his off side the ball is left once he has made room, and how far behind the other strokes' contact each version lets it come. */
export const SPIN_CUT_LINE = .36, SPIN_CUT_MEETS_AT = CUT_V2_MEETS_AT, SPIN_CUT_V2_MEETS_AT = -.22;

const smooth = MathUtils.smoothstep, lerp = MathUtils.lerp;
const moved = (p: Point, by: Point, much: number): Point => [p[0] + by[0] * much, p[1] + by[1] * much, p[2] + by[2] * much];
/** The ball is closer to him than the quick's, and he stands over it: how far his trunk and his hands are brought in to it. */
const IN = SPIN_CUT_LINE - BACK_CUT_LINE, TRUNK = -.14;

export function spinCutKeys(GUARD: Pose, from: Pose, home: Pose, second = false): CrossKeys {
  const back = second ? -.06 : 0;
  const keys = backCutKeys(GUARD, from, home).map(({ time, pose }) => {
    const much = smooth(time, 0, 100) * (1 - smooth(time, 640, 820));
    // Up over the shoulder the hands are where his trunk is.
    const hands = lerp(IN * lerp(.65, 1, smooth(time, 105, 155)), TRUNK, smooth(time, 245, 380));
    return !much ? { time, pose } : { time, pose: { ...pose, hip: moved(pose.hip, [TRUNK, 0, back], much), chest: moved(pose.chest, [TRUNK, 0, back], much), grip: moved(pose.grip, [hands, 0, back], much) } };
  });
  if (!second) return keys;
  // Up out of the crouch to the high finish.
  const high = (time: number, hip: Point, chest: Point, yaw: number, face: number, grip: Point, toe: Point, batFace: Point) => {
    const at = keys.findIndex(k => k.time === time), pose: Pose = { ...keys[at].pose, hip, chest, yaw, face, look: 0, grip, batUp: [-toe[0], -toe[1], -toe[2]], batFace };
    keys[at] = { time, pose };
  };
  high(270, [-.03,.80,-.21], [.05,1.13,-.10], .30, .58, [.27,1.27,.56], [.20,.44,.875], [-.18,-.86,.47]);
  high(296, [-.03,.82,-.19], [.05,1.155,-.09], .24, .54, [.25,1.39,.55], [.10,.68,.72], [-.08,-.69,.72]);
  high(326, [-.03,.84,-.17], [.045,1.18,-.08], .20, .48, [0.250,1.510,0.510], [-.06,.93,.36], [-.10,-.36,.93]);
  high(360, [-.025,.858,-.15], [.042,1.20,-.065], .17, .40, [0.220,1.605,0.460], [-.30,.94,.10], [-.05,-.10,.99]);
  high(CUT_V2.finish, [-.02,.87,-.13], [.04,1.22,-.05], .15, .32, [0.2,1.66,0.42], [-.46,.87,-.05], [.0,.05,1]);
  high(CUT_V2.hold, [-.02,.87,-.13], [.04,1.22,-.05], .15, .32, [0.2,1.66,0.42], [-.46,.87,-.05], [.0,.05,1]);
  const up = keys.find(k => k.time === 620)!.pose;
  high(620, up.hip, up.chest, up.yaw, up.face, [.20,1.47,.52], [-.16,.985,-.02], [.0,.02,.99]);
  return keys;
}
export const spinCutMeeting = (keys: CrossKeys, ball: Vector3, flowing: Flowing) => cutMeeting(keys, ball, flowing);

export function spinCutPose(keys: CrossKeys, t: number, GUARD: Pose, flowing: Flowing,
  across: number, contact: number, duration: number, second = false): { pose: Pose; age: number; fit: Fit } {
  const drawn = backCutPose(keys, t, GUARD, flowing, 0, contact, duration), p = drawn.pose;
  // Whatever line it is on, he goes to where that leaves it the same way off him: all of him, on both feet, before the bat comes.
  const over = across * (smooth(t, 0, 125) - smooth(t, 600, 850));
  p.hip = across3(p.hip, over); p.chest = across3(p.chest, over); p.grip = across3(p.grip, over);
  const back = smooth(t, 0, 95) - smooth(t, 640, 810), roll = smooth(t, 215, 400) - smooth(t, 600, 770);
  const sole = (pitch: number) => .225 * Math.cos(2.4 * pitch) - .07 * Math.sin(2.4 * pitch);
  p.backFootYaw = lerp(1.38, second ? 1.18 : 1.12, roll); p.heel = .16 * roll;
  const [bx, bz] = second ? [0, -.41] : [.08, -.32];
  p.backFoot = [lerp(-.13, bx + across, back) + .225 * Math.sin(1.38) - sole(p.heel) * Math.sin(p.backFootYaw), .08 + .06 * Math.sin(Math.PI * back), lerp(-.25, bz, back) + .225 * Math.cos(1.38) - sole(p.heel) * Math.cos(p.backFootYaw)];
  // One: the front foot out wide to leg after it, open to the bowler. Two: pressed forward first, then left out in front of him.
  const front = smooth(t, 25, 125) - smooth(t, 600, 780), press = second ? smooth(t, 0, 45) - smooth(t, 45, 125) : 0;
  const [fx, fz, open] = second ? [-.10, .20, .80] : [-.44, .06, .55];
  p.toe = second ? .06 * front : 0; p.frontFootYaw = lerp(GUARD.yaw * .77, open, front);
  const tread = sole(p.toe) - .225;
  p.frontFoot = [lerp(-.10, fx + across, front) - tread * Math.sin(p.frontFootYaw), .08 + .06 * Math.sin(Math.PI * front) + .02 * press, lerp(.27, fz, front) + .06 * press - tread * Math.cos(p.frontFootYaw)];
  const [top, bottom] = drawn.fit.elbows!.directions as [Point, Point], to = (q: Point, d: Point, by: number): Point => [lerp(q[0], d[0], by), lerp(q[1], d[1], by), lerp(q[2], d[2], by)];
  // The hands closer in to him than the quick's cut has them, so the bottom elbow is kept down under the blade lying back over it;
  const under = smooth(t, 70, 112) - smooth(t, 140, 185);
  // and two's arms go up either side of his face, the bottom wrist given room to pass the top glove.
  const high = second ? smooth(t, 262, 340) - smooth(t, 590, 680) : 0;
  drawn.fit.elbows = { ...drawn.fit.elbows!, directions: [to(top, [-.9, -.35, .5], high), to(to(bottom, [1.05, -.8, -.5], under), [.9, -.6, .4], high)] };
  drawn.fit.wristRadius = lerp(drawn.fit.wristRadius, .135, high);
  drawn.fit.hipYaw = lerp(p.yaw, second ? .95 : .75, .6 * back);
  return drawn;
}
