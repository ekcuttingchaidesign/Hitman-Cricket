/**
 * The helicopter, read frame by frame from a super slow motion
 * broadcast clip shot from the bowler's end, a third of the way round to off.
 *
 * He clears his front leg out to leg and stands wide on it, the leg nearly
 * straight, the hips out over it and the head hung back over the back foot, so
 * his body leans away from the leg he has cleared. From high behind the back
 * hip the bat falls level behind his hands and comes down past the back pad on
 * to a ball at his toes, the flat to the bowler. The bottom hand rolls over at
 * once: the flat goes round to leg while the bat is still hanging, the toe
 * swings up at the bowler with the back of the blade to him, and on up past the
 * front shoulder as he stands up out of it, his weight going on to the back leg
 * and the front boot sliding further out on its heel. The bat goes on over his
 * head, upright in front of his face, and round behind the back shoulder.
 *
 * The clip ends with the bat upright over his head; the last of the turn is
 * where that swing was taking it.
 *
 * Handed what it needs of `Batter.ts`, as `pull.ts` is.
 */
import { MathUtils, Vector3 } from 'three';
import type { Fit, Pose } from './Batter';
import { across3, crossMeeting, FULL_HEAD, ridden, strokeAt, elbowsAt, type CrossKeys, type ElbowKeys } from './pull';
import { drivenKeys } from './squareDrive';

type Point = readonly [number, number, number];
type Flowing = (keys: CrossKeys, age: number) => Pose;

/** From the swipe, in milliseconds. */
export const WHIRL = { up: 60, level: 117, down: 148, impact: 175, through: 201, across: 267, rise: 323, over: 382, finish: 500, hold: 640, home: 1080 } as const;
export const WHIRL_CONTACT_MS = WHIRL.impact, WHIRL_TOTAL_MS = WHIRL.home;
/** The line it is drawn at, leg stump's, and how far in front of the crease the ball is met. */
export const WHIRL_LINE = -.14, WHIRL_MEETS_AT = .06;

const smooth = MathUtils.smoothstep, lerp = MathUtils.lerp;
/** The flat at the ball: the bowler, a shade to off as it was filmed. */
const FACE: Point = [.12, .05, .99];

export function whirlKeys(GUARD: Pose, from: Pose, home: Pose): CrossKeys {
  const drawn: Parameters<typeof drivenKeys>[3] = [], C = WHIRL;
  const key = (time: number, hip: Point, chest: Point, yaw: number, face: number, look: number, grip: Point, toe: Point, flat?: Point) => { drawn.push({ time, hip, chest, yaw, face, look, grip, toe, flat }); };
  key(C.up, [-.252,.905,.11], [-.073,1.206,.053], 1.203, .1, .5, [.353,1.03,-.093], [-.139,.804,-.411]);
  key(83, [-.251,.903,.109], [-.064,1.21,.051], 1.206, .1, .52, [.342,.923,-.023], [-.21,.74,-.64]);
  key(101, [-.25,.902,.108], [-.071,1.197,.049], 1.133, .1, .54, [.312,.808,.069], [-.19,.42,-.89]);
  key(C.level, [-.249,.901,.108], [-.076,1.188,.047], 1.058, .1, .56, [.318,.767,.127], [-.131,-.068,-.978]);
  key(132, [-.248,.9,.107], [-.071,1.179,.046], .985, .1, .58, [.266,.749,.23], [.005,-.409,-.986]);
  key(C.down, [-.246,.9,.106], [-.072,1.171,.045], .967, .1, .59, [.217,.756,.324], [.25,-.76,-.60]);
  key(164, [-.245,.9,.105], [-.074,1.177,.039], .94, .1, .61, [.176,.783,.386], [.23,-.91,-.34]);
  key(C.impact, [-.244,.9,.104], [-.074,1.168,.035], .955, .1, .62, [.161,.762,.392], [.192,-.98,.016]);
  key(186, [-.238,.9,.1], [-.047,1.184,.031], 1.0, .1, .6, [.145,.858,.414], [.19,-.95,.25]);
  key(C.through, [-.231,.9,.096], [-.038,1.184,.039], .96, .1, .57, [.146,.943,.425], [.21,-.87,.45], [-.8,.043,.586]);
  key(223, [-.22,.9,.088], [-.05,1.189,.048], .703, .1, .52, [.129,.963,.462], [.22,-.64,.74], [-.919,.108,.105]);
  key(246, [-.205,.901,.078], [-.025,1.172,.029], .426, .1, .47, [.08,1.085,.437], [.16,-.27,.95], [-.996,.056,.041]);
  key(C.across, [-.188,.902,.066], [-.006,1.149,.014], .432, .1, .41, [.072,1.13,.41], [.03,.13,.99], [-1.178,-.142,.214]);
  key(297, [-.164,.904,.05], [.009,1.212,.027], .44, .1, .33, [.13,1.18,.409], [-.05,.55,.83], [-1.107,-.317,.009]);
  key(C.rise, [-.15,.907,.041], [-.005,1.235,.048], .5, .1, .26, [.185,1.163,.41], [.02,.82,.57], [-1.241,-.471,.236]);
  key(351, [-.139,.911,.034], [-.027,1.232,.046], .577, .1, .18, [.233,1.241,.365], [.08,.97,.22], [-.918,-.004,.793]);
  key(C.over, [-.128,.915,.026], [-.014,1.274,.006], .633, .1, .1, [.227,1.38,.333], [.12,.98,-.14], [.156,.291,.769]);
  key(430, [-.1,.92,.03], [-.062,1.287,.021], .784, .1, .08, [.323,1.467,.296], [.32,.80,-.50]);
  key(C.finish, [-.09,.922,.02], [-.03,1.265,.025], .8, .1, .06, [.336,1.425,.274], [.613,0,-.76]);
  key(C.hold, [-.09,.922,.02], [-.03,1.265,.025], .8, .1, .06, [.336,1.425,.274], [.613,0,-.76]);
  key(790, [-.08,.91,.01], [-.009,1.26,.025], .915, .05, .03, [.334,1.27,.295], [.62,.5,-.645]);
  key(890, [-.06,.925,-.01], [.01,1.269,.025], 1.097, 0, 0, [.346,1.08,.243], [.526,.653,-.629]);
  key(980, [-.05,.935,-.025], [.032,1.28,.031], 1.22, 0, 0, [.296,.95,.167], [.45,.575,-.533]);
  return drivenKeys(GUARD, from, home, drawn, C.impact, FACE, C.home);
}
/** The lowest the middle of the bat goes, the toe just clear of the turf: a yorker is dug out lower down the blade. */
export const WHIRL_LOWEST = .315;
export const whirlMeeting = (keys: CrossKeys, ball: Vector3, flowing: Flowing) =>
  crossMeeting(keys, ball.y < WHIRL_LOWEST ? ball.clone().setY(WHIRL_LOWEST) : ball, WHIRL.impact, { [WHIRL.level]: .2, 132: .45, [WHIRL.down]: .7, 164: .9, [WHIRL.impact]: 1, 186: .85, [WHIRL.through]: .55, 223: .2 }, flowing);

const sole = (pitch: number) => .225 * Math.cos(2.4 * pitch) - .07 * Math.sin(2.4 * pitch);
/** Which way each elbow is out from its arm, the top hand's first, by the time from the swipe. */
const ELBOWS: ElbowKeys = [
  [0, [.37, -.91, .87], [-.26, -.6, -1.42]],
  [60, [.46, -.41, .75], [-.08, -1.42, -1.06]],
  [117, [.15, -.09, .4], [.22, -1.86, -.79]],
  [148, [-.05, -.74, .85], [.37, -1.18, -.3]],
  [175, [-.32, -1.04, .99], [1.02, -1.5, -.25]],
  [201, [-.77, -.82, .98], [.5, -.98, -.46]],
  [235, [-1.25, -.43, .59], [1.24, -.13, -.12]],
  [267, [-.99, .1, .71], [1.25, .33, -1.74]],
  [323, [-.36, -.76, 1.11], [1.58, -.64, -.67]],
  [382, [-.48, -.93, .86], [1.1, -.98, -.17]],
  [500, [-1.18, -.75, .33], [1.26, -1.19, .22]],
  [640, [-1.18, -.75, .33], [1.26, -1.19, .22]],
  [790, [-.49, -.81, .57], [1.01, -1.02, .01]],
  [980, [.11, -.91, .85], [.46, -.78, -.59]],
];
/** The shot, `t` after the swipe: see `suplaPose`, whose shape this is. */
export function whirlPose(keys: CrossKeys, t: number, GUARD: Pose, flowing: Flowing,
  across: number, contact: number, duration: number): { pose: Pose; age: number; fit: Fit } {
  const { up, impact, finish, hold, home } = WHIRL;
  const p = strokeAt(keys, t, finish, hold, flowing);
  if (t < up) ridden(p, keys, true, smooth(t, 0, up));
  else if (t > 790 && t < home) ridden(p, keys, false, 1 - smooth(t, 790, home));
  // The front leg cleared out to leg, landing before the bat comes; then sliding further out on its heel as he leans off it.
  const clear = smooth(t, 0, 80), slide = smooth(t, 200, 385), back = smooth(t, 770, 960), out = clear - back;
  p.frontFootYaw = lerp(GUARD.yaw * .77, .42 - .10 * slide, out);
  p.frontFoot = [lerp(-.10, -.45 - .12 * slide, out), .08 + .06 * Math.sin(Math.PI * clear) + .06 * Math.sin(Math.PI * back), lerp(.27, .27 + .08 * slide, out)];
  p.toe = .20 * (smooth(t, 215, 385) - smooth(t, 740, 850));
  // The back boot opens on its toe through the ball, and is flat again under his weight after it.
  const open = smooth(t, 40, 170), more = smooth(t, 200, 340), away = smooth(t, 800, 970);
  const pitch = .16 * (smooth(t, 60, 175) - smooth(t, 215, 330)), yaw = lerp(1.38, .95 - .30 * more, open);
  const spot: Point = [-.13 + .225 * Math.sin(1.38) - sole(pitch) * Math.sin(yaw), 0, -.25 + .225 * Math.cos(1.38) - sole(pitch) * Math.cos(yaw)];
  p.heel = pitch; p.backFootYaw = lerp(yaw, 1.38, away);
  p.backFoot = [lerp(spot[0], -.13, away), .08 + .04 * Math.sin(Math.PI * away), lerp(spot[2], -.25, away)];
  p.stride = out;
  if (across) {
    const by = across * (smooth(t, 0, 110) - smooth(t, 790, 960));
    p.hip = across3(p.hip, by); p.chest = across3(p.chest, by); p.grip = across3(p.grip, by);
    p.frontFoot = across3(p.frontFoot, across * out); p.backFoot = across3(p.backFoot, across * (smooth(t, 0, 100) - away));
  }
  const active = smooth(t, 0, up) - smooth(t, 930, 1050);
  p.slide = -.02 * active;
  return { pose: p, fit: {
    weight: smooth(t, 0, up) - smooth(t, 950, home), wristRadius: .105, leadOpening: .16, hipYaw: lerp(p.yaw, .55, .5 * (smooth(t, 60, 175) - smooth(t, 790, 950))), headRoll: 0, headLift: FULL_HEAD + .01,
    elbows: { weight: active, directions: elbowsAt(ELBOWS, t) },
  }, age: t <= impact ? contact * t / impact : MathUtils.mapLinear(t, impact, home, contact, duration) };
}
