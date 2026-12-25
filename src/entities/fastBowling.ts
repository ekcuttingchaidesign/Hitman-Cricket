import { MathUtils, Quaternion, Vector3 } from 'three';
import { ARM_REACH, BUILD, PACE_SHOULDER, SPINE, type Figure } from './Cricketer';
import { UP, ease, span } from './rig';
import { ballPosition, drawnAt } from '../game/DeliveryTrajectory';
import { GAME } from '../config/gameplay';
import type { Delivery } from '../game/types';

/**
 * The marks of a study played `rate` times as fast about the release: on the
 * match clock, where the study's own tracks stay on the clip's. Bowled at the
 * clips' own pace the actions looked slow beside the ones they replaced (the
 * owner's word): a step took 140 to 220ms against 90, and the back foot was
 * down 250ms before the ball against 216.
 */
export function hurried<T extends Record<string, number>>(rate: number, marks: T): T {
  return Object.fromEntries(Object.entries(marks).map(([k, ms]) => [k, Math.round(GAME.runupMs + (ms - GAME.runupMs) / rate)])) as T;
}

// Milliseconds on the study's clock. The source is a slowed, front-on replay.
// Sample only the closing approach that fits in the game's run-up.
export const SEAM = hurried(1.2, {
  gather: 372, bound: 460, back: 590, point: 652, brace: 764, release: 840,
  fold: 955, land: 1045, trail: 1120, recover: 1390, home: 2240,
});

// The ball leaves the actual fingertips and is on the game's own path at once,
// within `HANDOFF` of the way: the swing, the drift and the line are read off
// that path. Closed over the first quarter of the flight, as it was, a hand half
// a metre off the line bent every ball sideways by five times what it swings.
const HANDOFF = .08;
export function seamFlight(delivery: Delivery, progress: number, hand: Vector3) {
  const p = delivery.round ? drawnAt(delivery, progress, hand.x) : ballPosition(delivery, progress);
  const weight = (1-span(progress,0,HANDOFF))**3;
  if (weight > 0) {
    const start = ballPosition(delivery,0);
    if (!delivery.round) p.x += (hand.x-start.x)*weight;
    p.y += (hand.y-start.y)*weight;
    p.z += (hand.z-start.z)*weight;
  }
  return p;
}

// Shape-preserving cubic interpolation. Turnarounds flatten, while intermediate
// keys (in particular the release) share a single nonzero tangent.
export type Track = readonly (readonly number[])[];
/** One bowler read off a clip: his tracks, and the few things that are not a track. */
export interface Study {
  travel: Track; front: Track; back: Track; body: Track; hands: Track; wheel: Track;
  /** How many times as fast as its tracks it is played, about the release (`hurried`). */
  rate: number;
  /** Where the hips are across the pitch, for one who does not run dead straight. */
  across?: Track;
  /** How much of the bowling arm is the straight arm's circle (`wheel`) rather than its hand's track. */
  delivery(ms: number): number;
  nod(ms: number): number;
  elbows(ms: number, delivery: number): [Vector3, Vector3];
  /** How far the front knee points up instead of ahead, 0 to 1: a leg thrown out level has no other way to bend, and its knee falls out sideways. */
  kneeLift?(ms: number): number;
  /** What bends each hand off its forearm (`Figure.pace.wrists`), his left and then his right. */
  wrists?: Track;
}
export function sample(track: Track, t: number, column = 1) {
  const last = track.length - 1;
  if (t <= track[0][0]) return track[0][column];
  if (t >= track[last][0]) return track[last][column];
  let i = 0;
  while (track[i+1][0] < t) i++;
  const slope = (k: number) => (track[k+1][column]-track[k][column]) / (track[k+1][0]-track[k][0]);
  const tangent = (k: number) => {
    if (!k || k === last) return 0;
    const a = slope(k-1), b = slope(k);
    return a*b <= 0 ? 0 : 2*a*b/(a+b);
  };
  const a = track[i], b = track[i+1], dt = b[0]-a[0], u = (t-a[0])/dt;
  return MathUtils.lerp(a[column], b[column], ease(u)) +
    dt*u*(1-u)*((1-u)*tangent(i)-u*tangent(i+1));
}

// Distance from the release hip, positive towards the batter.
const travel = [
  [-168,-6.55],[-60,-6.2],[20,-5.82],[115,-5.22],[240,-4.44],[365,-3.52],[460,-2.78],[590,-1.71],[685,-1.02],
  [755,-.58],[840,-.085],[945,.47],[1045,1.03],[1240,1.87],[1450,2.54],[1670,3],[1910,3.22],[2110,3.25],
];

// Each boot has its own world-space marks. During support the distance,
// bearing and lateral position are constant even as the pelvis moves.
// time, distance down pitch, lateral offset, ankle height, toe pitch, yaw
const front = [
  [-168,-6.575,.115,.07,0,-.04],[-62,-6.575,.115,.07,0,-.04],[-28,-6.46,.115,.2,.75,0],[25,-5.98,.115,.38,1.05,0],[85,-5.27,.115,.33,.45,0],
  [136,-4.8,.11,.14,-.13,0],[160,-4.69,.11,.07,0,0],[232,-4.69,.11,.07,0,0],[262,-4.6,.11,.2,.8,0],[300,-4.28,.115,.38,1.05,0],
  [360,-3.5,.115,.32,.45,0],[416,-2.78,.11,.14,-.13,0],[440,-2.66,.11,.07,0,0],[486,-2.66,.11,.07,0,0],[565,-2.39,.12,.45,.99,.18],
  [620,-1.52,.11,.57,.42,.22],[682,-.89,.1,.42,.05,.14],[729,-.225,.095,.22,-.2,.025],[764,-.012,.095,.07,0,.025],[916,-.012,.095,.07,0,.025],
  [965,.196,.12,.272,1.11,0],[1075,.52,.17,.69,1.28,-.12],[1130,1.09,.19,.52,.83,-.09],[1200,1.96,.13,.17,-.21,-.06],[1235,2.12,.13,.07,0,-.06],
  [1350,2.12,.13,.07,0,-.06],[1440,2.35,.16,.21,.65,0],[1610,3.12,.115,.07,0,0],[1770,3.12,.115,.07,0,0],[1850,3.17,.115,.107,.12,0],
  [1940,3.225,.115,.07,0,0],
];
const back = [
  [-168,-6.525,-.115,.07,0,.05],[-150,-6.525,-.115,.07,0,.05],[-112,-6.42,-.115,.2,.7,0],[-55,-6.05,-.115,.33,.75,0],[-4,-5.66,-.11,.14,-.1,0],
  [20,-5.56,-.11,.07,0,0],[92,-5.56,-.11,.07,0,0],[124,-5.46,-.115,.21,.8,0],[165,-5.08,-.115,.38,1.05,0],[215,-4.46,-.115,.31,.45,0],
  [276,-3.86,-.11,.14,-.13,0],[300,-3.74,-.11,.07,0,0],[372,-3.74,-.11,.07,0,0],[408,-3.62,-.115,.22,.8,0],[468,-3.16,-.13,.4,1.08,.06],
  [514,-2.53,-.13,.42,.5,.18],[563,-1.78,-.09,.19,-.14,.56],[590,-1.52,-.074,.07,0,.61],[654,-1.52,-.074,.07,0,.61],[708,-1.32,-.115,.25,.91,.45],
  [766,-.97,-.078,.4,1.14,.23],[840,-.52,-.072,.4,1.16,.07],[894,-.17,-.069,.33,1.03,0],[960,.64,-.1,.213,.38,0],[1016,1.2,-.1,.15,-.15,0],
  [1045,1.3,-.1,.07,0,0],[1150,1.3,-.1,.07,0,0],[1250,1.55,-.14,.36,1.04,0],[1375,2.53,-.12,.14,-.16,0],[1420,2.7,-.12,.07,0,0],
  [1560,2.7,-.12,.07,0,0],[1660,2.9,-.12,.16,.4,0],[1810,3.275,-.115,.07,0,0],
];

// Hips lead the shoulder turn. The chest follows an arc of constant length
// over the pelvis, then folds down the pitch over the braced left leg.
// Running in he stays on one line: no lean to either side before the bound,
// and about a third of the study's turn. With all of it his head swung eight
// centimetres side to side, which from the batter's end read as a wobble.
// Three even steps, 140ms apart, onto the foot he leaps off: each foot down as
// the other hand comes forward, and the hips riding no more than three centimetres.
// time, hip height, hip turn, shoulder turn, lateral lean, forward bend
const body = [
  [-168,.924,0,0,0,.155],[-60,.928,0,0,0,.17],[20,.905,-.02,.05,0,.175],[78,.927,0,0,0,.172],[120,.925,.015,-.03,0,.17],
  [200,.905,.03,-.06,0,.165],[272,.928,0,0,0,.15],[340,.905,-.03,.06,0,.12],[412,.925,.03,.05,0,.05],[465,.885,.13,.16,-.03,-.03],
  [526,1.036,.38,.52,-.09,-.145],[590,.926,.56,.98,-.085,-.185],[637,.871,.51,1.14,-.045,-.19],[699,.939,.33,1.05,.1,-.17],[755,.86,.14,.72,.25,-.09],
  [801,.933,-.02,.22,.32,.05],[840,.993,-.16,-.18,.33,.504],[894,.914,-.3,-.56,.32,.69],[967,.907,-.34,-.91,.21,1.02],[1045,.905,-.26,-.68,.15,1.17],
  [1120,.945,-.18,-.63,.08,1.13],[1235,.89,.085,-.29,-.045,.72],[1330,.946,-.06,.08,-.025,.42],[1420,.912,-.07,.18,.06,.25],[1530,.957,.09,-.1,-.02,.19],
  [1620,.917,.09,-.11,-.03,.1],[1810,.937,-.06,.08,.018,.065],[2010,.953,0,0,0,-.026],
];

// Hands relative to the shoulder girdle centre, in pitch coordinates.
// The ball comes in by the belt, rises past the cheek and drops outside
// the right hip. The lead arm stays up until the last stride.
const hands = [
  // The lead arm comes down in one sweep, out past the hip and in to his side.
  [-168,.218,-.315,-.234, -.13,-.258,-.327],[-65,.25,-.38,.02, -.15,-.22,-.37],[12,.13,-.25,-.38, -.25,-.4,.02],[78,.2,-.33,-.17, -.18,-.32,-.2],
  [150,.25,-.37,.07, -.14,-.19,-.4],[225,.225,-.37,-.17, -.215,-.36,-.2],[292,.15,-.25,-.39, -.25,-.385,0],[335,.09,-.27,-.36, -.19,-.33,-.2],
  [372,.05,-.215,-.315, -.095,-.13,-.34],[411,.112,-.018,-.343, -.126,.144,-.311],[462,-.041,.473,-.39, -.116,.54,-.229],[510,-.115,.461,-.385, -.155,.477,-.2],
  [550,-.171,.465,-.426, -.208,.176,-.29],[590,-.187,.596,-.376, -.193,.032,-.298],[649,-.165,.7,-.28, -.342,-.478,.025],[701,-.172,.325,-.46, -.286,-.496,.235],
  [755,-.135,.026,-.37, -.477,-.328,.563],[805,-.123,-.086,-.27, 0,0,0],[840,-.112,-.115,-.265, 0,0,0],[888,.02,-.217,-.236, 0,0,0],
  [952,.343,-.13,.134, .173,-.5,-.278],[1012,.329,.543,.346, .316,-.333,-.304],[1080,.278,.692,.394, .184,-.135,-.327],[1160,.397,.575,.36, .056,-.245,-.451],
  [1235,.634,.298,.389, .041,-.37,-.387],[1285,.63,.01,.4, -.07,-.365,-.351],[1330,.56,-.25,.32, -.157,-.354,-.334],[1375,.44,-.42,.19, -.132,-.284,-.355],
  [1425,.34,-.49,.07, -.103,-.211,-.38],[1500,.23,-.46,-.09, -.171,-.286,-.231],[1610,.114,-.3,-.307, -.292,-.42,.034],[1810,.21,-.45,-.05, -.19,-.38,-.211],
  [2010,.279,-.528,-.077, -.279,-.528,-.077],
];
// Angle measured from vertical, lateral component. One continuous arc.
const wheel = [
  [643,-3.34,-.14],[691,-2.99,-.15],[732,-2.23,-.41],[772,-1.48,-.50],
  [805,-.84,-.32],[840,.106,-.148],[872,1.115,-.092],[908,2.03,.17],
  [948,2.69,.41],[986,2.92,.53],[1040,3.06,.64],
];

// Which way the lead elbow points as that arm comes down after the ball: over
// the top of the arm and round behind him. Going under it, as it did, it dipped
// and then sprang back up to the shoulder about 480ms after the release.
const lead: Track = [[1080,1.21,-.17,.12],[1160,1.15,.1,.1],[1230,1,.3,.2],[1290,.9,.2,.6],[1370,.75,-.15,1],[1480,.95,-.6,.95],[1560,1.21,-.85,.82]];

const seam: Study = {
  rate: 1.2,
  travel, front, back, body, hands, wheel,
  delivery: ms => ease(span(ms,635,703)) * (1-ease(span(ms,945,1040))),
  nod: ms => .04 + .26*ease(span(ms,858,1010)) - .26*ease(span(ms,1140,1500)),
  elbows(ms, delivery) {
    const lift = ease(span(ms,390,533)) - ease(span(ms,666,803));
    const pull = ease(span(ms,713,822)) - ease(span(ms,910,1060));
    const gather = ease(span(ms,365,456)) - ease(span(ms,467,563));
    const trail = ease(span(ms,874,1030)) - ease(span(ms,1220,1360));
    const at = (i: number) => sample(lead,ms,i), drop = ease(span(ms,1080,1230)) - ease(span(ms,1560,1700));
    return [
      new Vector3(1.21-1.04*lift+.18*pull,-.85+.62*lift+.68*trail,.82-2.2*lift-1.47*pull-.7*trail)
        .lerp(new Vector3(at(1),at(2),at(3)),drop),
      new Vector3(-1.25+.55*delivery+.91*gather,-.86+.84*delivery-.44*gather,.79-1.58*lift+1.04*delivery),
    ];
  },
};
export const seamPose = (p: Figure, ms: number) => studyPose(p, ms, seam);

/** Put a study's bowler at `ms`; what comes back is how far down the pitch his hips are. */
export function studyPose(p: Figure, clock: number, study: Study) {
  const ms = GAME.runupMs + (clock - GAME.runupMs) * study.rate;
  const { travel, front, back, body, hands, wheel } = study;
  const at = (track: Track, i: number) => sample(track,ms,i);
  const distance = at(travel,1);
  const bearing = (f: Track) => Math.PI + at(f,5);
  const feet: [number,number] = [bearing(front),bearing(back)];
  const pitch: [number,number] = [at(front,4),at(back,4)];
  const hipTurn = at(body,2), turn = at(body,3);
  p.yaw = Math.PI + (3*hipTurn-turn)/2;
  p.twist = Math.PI + turn-p.yaw;
  p.lean = 0;
  let height = at(body,1);
  const hipX = study.across ? at(study.across,1) : 0;
  for (const i of [0,1]) {
    const f = i ? back : front, side = i ? 1 : -1;
    const foot = i ? p.rightFoot : p.leftFoot;
    const toe = pitch[i];
    const clearance = Math.max(.066*Math.cos(toe)+Math.max(.20*Math.sin(toe),-.07*Math.sin(toe)),
      .016*Math.cos(toe)+.20*Math.sin(toe)+Math.hypot(.045*Math.cos(toe),.057*Math.sin(toe)));
    foot.set(at(f,2),Math.max(at(f,3),clearance+.006),distance-at(f,1));
    const dx = foot.x - hipX + side*BUILD.hipX*Math.cos(hipTurn);
    const dz = foot.z - side*BUILD.hipX*Math.sin(hipTurn);
    const reach = BUILD.thigh+BUILD.shin-.004;
    height = Math.min(height, foot.y+.04+Math.sqrt(Math.max(0,reach*reach-dx*dx-dz*dz)));
  }
  p.hip.set(hipX,height,0);
  const bend = at(body,5), lean = at(body,4);
  const up = new Vector3(Math.sin(lean)*Math.cos(bend),Math.cos(lean)*Math.cos(bend),-Math.sin(bend));
  p.chest.copy(p.hip).addScaledVector(up,SPINE);
  p.headPitch = study.nod(ms);
  p.headYaw = 0;
  const trunk = new Quaternion().setFromUnitVectors(UP,up).multiply(new Quaternion().setFromAxisAngle(UP,Math.PI+turn));
  const right = new Vector3(1,0,0).applyQuaternion(trunk);
  const delivery = study.delivery(ms);
  const angle = at(wheel,1), lateral = at(wheel,2);
  const direction = new Vector3(lateral, Math.cos(angle)*Math.sqrt(1-lateral*lateral), -Math.sin(angle)*Math.sqrt(1-lateral*lateral));
  for (const i of [0,1]) {
    const shoulder = p.chest.clone().addScaledVector(up,BUILD.shoulderY).addScaledVector(right,(i?1:-1)*PACE_SHOULDER);
    const hand = i ? p.rightHand : p.leftHand;
    const j = 1+3*i;
    hand.set(at(hands,j),at(hands,j+1),at(hands,j+2)).add(p.chest);
    hand.sub(shoulder);
    if (i) hand.lerp(direction.clone().multiplyScalar(ARM_REACH-.0011),delivery);
    hand.clampLength(.235,ARM_REACH-.0011).add(shoulder);
  }
  p.pace = { feet, pitch, gaze: .88, elbows: study.elbows(ms, delivery), kneeLift: study.kneeLift?.(ms) };
  const w = study.wrists;
  if (w) p.pace.wrists = [new Vector3(at(w,1),at(w,2),at(w,3)), new Vector3(at(w,4),at(w,5),at(w,6))];
  return distance;
}
