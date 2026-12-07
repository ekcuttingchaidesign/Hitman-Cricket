import RAPIER from '@dimforge/rapier3d-compat';
import { writeFileSync } from 'node:fs';
import * as THREE from 'three';
import { GAME } from '../src/config/gameplay';
import { helmetGeometry, helmetGrilleGeometry, helmetPeakGeometry } from '../src/entities/helmetGeometry';
import { encodeBody, TRACK_HZ, type BakedFile, type FallKey, type HelmetKey, type BatKey, type Pose, type StoredTrack } from '../src/scene/physicsTracks';
import { STUMP_XS } from '../src/scene/wicket';

/**
 * Bakes the physics the game plays back (`src/scene/physicsTracks.ts`): the
 * batter's wicket going when he is bowled, and his helmet knocked off by a
 * bouncer, each simulated with Rapier on this machine and written out as a
 * recording. The game never loads the engine.
 *
 *   npx vite-node scripts/physics-bake.ts          what it would write, and how big
 *   npx vite-node scripts/physics-bake.ts --write  writes src/scene/baked-physics.json
 *
 * The frame is the stage's: x across, y up, z up the pitch (the bowler at +z,
 * the keeper at -z), the batter's stumps standing at z = 0.
 *
 * What the engine cannot know, it is told, and that is said where it is:
 * soil is not a rigid body, so a stump stands in the ground on a spring at its
 * foot (a joint with a motor), which gives way to the lean `fallOf` asked for
 * when the ball arrives; an uprooted stump is let go and given the kick of its
 * spike coming out of the ground. Everything after that — the timber knocking
 * the bails, the bails ringing off the stumps and the turf, a stump bouncing
 * and rolling, the helmet tipping off his head and rocking to rest — is the
 * engine's.
 */

const WRITE = process.argv.includes('--write');
const OUT = new URL('../src/scene/baked-physics.json', import.meta.url);
// Fine enough steps that the quickest ball moves less than half its width in one.
const STEP = 1 / 960, PER_FRAME = 960 / TRACK_HZ, SECONDS = 2.4;
const H = GAME.stumpHeight, R = .025;
const BAIL_Y = H + .02, BAIL_XS = [-.073, .073];
const BALL = { radius: .036, mass: .16 };

await RAPIER.init();

const v = (x: number, y: number, z: number) => ({ x, y, z });
const poseOf = (b: RAPIER.RigidBody, offset?: THREE.Vector3): Pose => {
  const t = b.translation(), r = b.rotation();
  const p = new THREE.Vector3(t.x, t.y, t.z);
  if (offset) p.add(offset.clone().applyQuaternion(new THREE.Quaternion(r.x, r.y, r.z, r.w)));
  return { x: p.x, y: p.y, z: p.z, qx: r.x, qy: r.y, qz: r.z, qw: r.w };
};

function ground(world: RAPIER.World) {
  const g = world.createRigidBody(RAPIER.RigidBodyDesc.fixed());
  world.createCollider(RAPIER.ColliderDesc.cuboid(20, .5, 20).setTranslation(0, -.5, 0).setFriction(.75).setRestitution(.25), g);
  return g;
}

/** Runs `world` for the recording's length, `each` before every step; the poses of `bodies` a frame. */
function record(world: RAPIER.World, read: () => Pose[], each?: (t: number) => void): Pose[][] {
  world.timestep = STEP;
  const frames: Pose[][] = [read()];
  let still = 0;
  for (let s = 1; s <= SECONDS / STEP; s++) {
    each?.(s * STEP);
    world.step();
    if (s % PER_FRAME) continue;
    const now = read();
    frames.push(now);
    // Stop once nothing has moved for half a second: the last frame holds.
    const prev = frames[frames.length - 2];
    const moved = now.some((p, i) => Math.hypot(p.x - prev[i].x, p.y - prev[i].y, p.z - prev[i].z) > .0015 || Math.abs(p.qw - prev[i].qw) > .0008);
    still = moved ? 0 : still + 1;
    if (still > TRACK_HZ / 2) break;
  }
  return frames.slice(0, Math.max(2, frames.length - Math.floor(TRACK_HZ / 2)));
}

// ---------------------------------------------------------------- the wicket

interface Plan { key: FallKey; at: { x: number; y: number }; ball?: number }

/** How far back and across each stump is to end up leaning, by `fallOf`'s own figures, for the soil to give way to. */
function leanOf(key: FallKey, i: number): { back: number; across: number } | null {
  if (key.fall === 'lean' && i === key.struck) return { back: .32 + .3 * key.pace, across: key.side * .18 };
  if (key.fall === 'splay' && (i === key.struck || i === key.second)) {
    const away = Math.sign(i - (key.struck + (key.second ?? key.struck)) / 2) || 1;
    return { back: (i === key.struck ? .3 : .22) + .2 * key.pace, across: -away * .28 };
  }
  return null;
}

function bakeFall(plan: Plan): StoredTrack<FallKey> {
  const { key } = plan;
  const world = new RAPIER.World(v(0, -9.81, 0));
  const g = ground(world);
  const stumps = STUMP_XS.map(x => {
    const b = world.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(x, H / 2, 0).setAngularDamping(.3));
    // Ash, about nine hundred grams.
    world.createCollider(RAPIER.ColliderDesc.cylinder(H / 2, R).setMass(.9).setFriction(.8).setRestitution(.3), b);
    return b;
  });
  const bails = BAIL_XS.map(x => {
    // A bail is light enough for the air to slow it: damped, where the stumps are not.
    const b = world.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(x, BAIL_Y, 0).setLinearDamping(.9).setAngularDamping(.3));
    // Along x, its axis a little under the mesh's origin, as `buildWicket` turns it; about thirty grams.
    world.createCollider(RAPIER.ColliderDesc.capsule(.071, .009).setRotation({ x: 0, y: 0, z: Math.SQRT1_2, w: Math.SQRT1_2 })
      .setTranslation(0, -.012, 0).setMass(.03).setFriction(.5).setRestitution(.4), b);
    return b;
  });
  // The soil: a hinge at each foot that lets a stump rock a hair either way
  // and no further, so the ones the ball misses ring and stand. One knocked
  // into a lean has its hinge turned the way it goes, and once the ball is
  // there the hole lets it go back as far as the lean and holds it there: the
  // ball and its own weight take it.
  const SNUG = .006;
  const joints = stumps.map((b, i) => {
    if (key.fall === 'uproot' && i === key.struck) return null;
    const lean = leanOf(key, i);
    // Turning about `axis` by a positive angle takes the top towards `towards`: up × towards.
    const towards = lean ? new THREE.Vector3(-lean.across, 0, -lean.back).normalize() : new THREE.Vector3(0, 0, 1);
    const axis = new THREE.Vector3(0, 1, 0).cross(towards).normalize();
    const j = world.createImpulseJoint(RAPIER.JointData.revolute(v(STUMP_XS[i], 0, 0), v(0, -H / 2, 0), v(axis.x, axis.y, axis.z)), g, b, true) as RAPIER.RevoluteImpulseJoint;
    // The foot turns about the middle of its own base, which would dig its edge into the turf: the hinge stands in for the ground there.
    j.setContactsEnabled(false);
    j.setLimits(-SNUG, SNUG);
    return { j, lean: lean ? Math.hypot(lean.back, lean.across) : 0 };
  });
  const radius = plan.ball ?? BALL.radius;
  const kph = 75 + 80 * key.pace, speed = kph / 3.6 * .8;
  // Only the ball needs sweeping: it is the one thing fast enough to pass through a stump between steps.
  // Started a few millimetres short of what it hits, so the recording's first frame is the moment the scene breaks the wicket.
  const reach = key.fall === 'clip' ? Math.sqrt((radius + .009) ** 2 - (plan.at.y - (BAIL_Y - .012)) ** 2) : R + radius;
  const ball = world.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(plan.at.x, plan.at.y, reach + .003)
    .setLinvel(0, -speed * .03, -speed).setCcdEnabled(true));
  world.createCollider(RAPIER.ColliderDesc.ball(radius).setMass(BALL.mass).setRestitution(.35).setFriction(.4), ball);
  let hit = false;
  const offsets = stumps.map(() => new THREE.Vector3(0, -H / 2, 0));
  const read = () => [...stumps.map((b, i) => poseOf(b, offsets[i])), ...bails.map(b => poseOf(b))];
  const frames = record(world, read, () => {
    if (hit || ball.translation().z > R + radius + .005) return;
    hit = true;
    stumps.forEach((b, i) => {
      // The moment the ball is there: the hole gives to the lean it is knocked into,
      const soil = joints[i];
      if (soil?.lean) soil.j.setLimits(-SNUG, soil.lean);
      // or, uprooted, lets go of the spike, which kicks the foot up as it comes out: back too off a yorker, at
      // the foot; held a moment by the soil off a ball higher up, so the top goes back over it rather than all of it sliding away.
      if (key.fall === 'uproot' && i === key.struck) {
        const up = .9 * (.8 + .4 * key.pace), back = .9 * (key.yorker ? .5 + .2 * key.pace : -(.5 + 1.1 * key.pace));
        b.applyImpulseAtPoint(v(0, up, -back), v(STUMP_XS[i], key.yorker ? .02 : .2, 0), true);
      }
    });
  });
  world.free();
  return { key, frames: frames.length, bodies: [0, 1, 2, 3, 4].map(i => encodeBody(frames.map(f => f[i]))) };
}

function fallPlans(): Plan[] {
  const plans: Plan[] = [];
  const paces = [.15, .55, 1], sides = [-.5, 0, .5];
  for (const struck of [0, 1]) for (const pace of paces) for (const side of sides) {
    const x = STUMP_XS[struck] + side * .02;
    // A bail's end stops at the outer stump's middle: a clip off its outside edge would miss the bail altogether.
    const bailX = Math.max(-.135, Math.min(.135, x));
    for (const yorker of [true, false]) plans.push({ key: { fall: 'uproot', struck, second: null, pace, yorker, side }, at: { x, y: yorker ? .08 : .3 } });
    plans.push({ key: { fall: 'lean', struck, second: null, pace, yorker: false, side }, at: { x, y: .36 } });
    // Just over the crowns, into the bails: any lower and the crown stops it first.
    plans.push({ key: { fall: 'clip', struck, second: null, pace, yorker: false, side }, at: { x: bailX, y: H + BALL.radius - .004 } });
  }
  // Between two stumps: the ball wide enough here to meet both, as the game's wider wicket needs.
  for (const [struck, second] of [[0, 1], [1, 0]]) for (const pace of paces) {
    const x = STUMP_XS[struck] + Math.sign(STUMP_XS[second] - STUMP_XS[struck]) * .06;
    plans.push({ key: { fall: 'splay', struck, second, pace, yorker: false, side: 0 }, at: { x, y: .3 }, ball: .058 });
  }
  return plans;
}

// ---------------------------------------------------------------- the helmet

/** The head's height the recordings start from: about his, in his guard. */
const HEAD = 1.52;

/** Pebbles round the helmet's shell, peak and grille: a hollow shape that can tip off his head, where a hull would hold the head inside it. */
function pebbles(): { at: THREE.Vector3; r: number }[] {
  const points: THREE.Vector3[] = [];
  for (const geometry of [helmetGeometry(), helmetPeakGeometry(), helmetGrilleGeometry()]) {
    const pos = geometry.getAttribute('position');
    for (let i = 0; i < pos.count; i++) points.push(new THREE.Vector3().fromBufferAttribute(pos, i));
  }
  // Farthest-point sampling: sixty-four spread evenly over it.
  const chosen = [points[0]];
  const dist = points.map(p => p.distanceTo(points[0]));
  while (chosen.length < 64) {
    let far = 0;
    dist.forEach((d, i) => { if (d > dist[far]) far = i; });
    chosen.push(points[far]);
    points.forEach((p, i) => { dist[i] = Math.min(dist[i], p.distanceTo(points[far])); });
  }
  const r = .03, centre = new THREE.Vector3(0, .04, 0);
  return chosen.map(p => ({ at: p.clone().sub(centre).setLength(Math.max(.02, p.distanceTo(centre) - r)).add(centre), r }));
}

function bakeHelmet(yaw: number, across: number, pace: number): StoredTrack<HelmetKey> {
  const world = new RAPIER.World(v(0, -9.81, 0));
  ground(world);
  const turn = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw);
  const shell = pebbles();
  // The head inside it: as big as fits under the shell, recoiling from the blow and then out of the way.
  const headAt = new THREE.Vector3(0, -.02, 0);
  const headR = Math.min(...shell.map(p => p.at.distanceTo(headAt) - p.r)) - .004;
  const helmet = world.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(0, HEAD, 0)
    .setRotation({ x: turn.x, y: turn.y, z: turn.z, w: turn.w }).setAngularDamping(.6).setLinearDamping(.05));
  // About eight hundred grams.
  for (const p of shell) world.createCollider(RAPIER.ColliderDesc.ball(p.r).setTranslation(p.at.x, p.at.y, p.at.z).setMass(.8 / shell.length).setFriction(.55).setRestitution(.2), helmet);
  const head = world.createRigidBody(RAPIER.RigidBodyDesc.kinematicPositionBased().setTranslation(0, HEAD + headAt.y, 0));
  const skull = world.createCollider(RAPIER.ColliderDesc.ball(headR), head);
  const speed = (120 + 30 * pace) / 3.6 * .8;
  // At the grille and the peak, a bouncer still climbing.
  const aim = new THREE.Vector3(across, HEAD + .01, 0);
  // Started just short of the helmet on its line, so the recording begins with the blow.
  const shellAt = shell.map(p => p.at.clone().applyQuaternion(turn).add(new THREE.Vector3(0, HEAD, 0)));
  let startZ = .8;
  while (startZ > 0 && !shellAt.some((p, i) => p.distanceTo(new THREE.Vector3(aim.x, aim.y, startZ)) < shell[i].r + BALL.radius + .006)) startZ -= .002;
  const ball = world.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(aim.x, aim.y, startZ).setLinvel(0, speed * .08, -speed).setCcdEnabled(true));
  world.createCollider(RAPIER.ColliderDesc.ball(BALL.radius).setMass(BALL.mass).setRestitution(.55), ball);
  let lands = 0, frame = 0;
  const read = () => {
    frame++;
    const p = poseOf(helmet);
    if (!lands && p.y < .45) lands = frame - 1;
    return [p];
  };
  const frames = record(world, read, t => {
    // His head jerks back from the blow, and is gone from under it a fifth of a second on.
    const back = Math.min(1, t / .15) * .12;
    // Taken away rather than moved away: a kinematic body jumped across the world in one step carries that speed into whatever it brushes.
    if (t < .2) head.setNextKinematicTranslation(v(0, HEAD + headAt.y - back * .3, -back));
    else skull.setEnabled(false);
  });
  world.free();
  return { key: { yaw, across, pace, height: HEAD, lands: lands || frames.length - 1 }, frames: frames.length, bodies: [encodeBody(frames.map(f => f[0]))] };
}

// ---------------------------------------------------------------- the bat

/**
 * The bat let go as he goes down: out of his hands, from a metre up (eased to
 * the height it really was by the time it lands, so no toe starts in the turf),
 * its toe pointing `tilt` off straight down and away from him, with
 * a push off the jolt of `push` metres a second the way the toe points. Its
 * origin is the bat's own, at the top of the blade's shoulders, and its
 * pieces are the game's: the handle from .122 below it to .238 above, the
 * blade from .134 to .834 below, 126 wide and its back bowed behind the face.
 * About 1.2 kilograms, most of it in the blade. It falls, lands on its edge or
 * its back, bounces and clatters, and lies where it stops.
 */
function bakeBat(tilt: number, push: number): StoredTrack<BatKey> {
  const world = new RAPIER.World(v(0, -9.81, 0));
  ground(world);
  // Turned about x so the toe (the bat's -y) points down and out along +z.
  const turn = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -tilt);
  const toe = new THREE.Vector3(0, -1, 0).applyQuaternion(turn);
  const bat = world.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(0, BAT_HEIGHT, 0)
    .setRotation({ x: turn.x, y: turn.y, z: turn.z, w: turn.w })
    .setLinvel(toe.x * push, .4 * push, toe.z * push)
    // Turning over as it goes, from the hands letting go.
    .setAngvel(v(-1.6 * push, 0, .5 * push)).setAngularDamping(.4).setLinearDamping(.05));
  world.createCollider(RAPIER.ColliderDesc.cylinder(.18, .02).setTranslation(0, .058, 0).setMass(.2).setFriction(.6).setRestitution(.3), bat);
  world.createCollider(RAPIER.ColliderDesc.roundCuboid(.055, .342, .012, .008).setTranslation(0, -.484, -.012).setMass(1).setFriction(.6).setRestitution(.3), bat);
  const ends = [new THREE.Vector3(0, -.834, 0), new THREE.Vector3(0, .238, 0), new THREE.Vector3(.063, -.834, 0), new THREE.Vector3(-.063, -.834, 0)];
  let lands = 0, frame = 0;
  const read = () => {
    frame++;
    const p = poseOf(bat), q = new THREE.Quaternion(p.qx, p.qy, p.qz, p.qw);
    const low = Math.min(...ends.map(e => e.clone().applyQuaternion(q).y + p.y));
    if (!lands && low < .03) lands = frame - 1;
    return [p];
  };
  const frames = record(world, read);
  world.free();
  return { key: { yaw: 0, tilt, push, height: BAT_HEIGHT, lands: lands || frames.length - 1 }, frames: frames.length, bodies: [encodeBody(frames.map(f => f[0]))] };
}
const BAT_HEIGHT = 1;

// ---------------------------------------------------------------- out

const stumps = fallPlans().map(bakeFall);
const helmets: StoredTrack<HelmetKey>[] = [];
for (const yaw of [-.9, -.45, 0, .45, .9]) for (const across of [-.04, .04]) for (const pace of [.4, 1]) helmets.push(bakeHelmet(yaw, across, pace));

const bats: StoredTrack<BatKey>[] = [];
for (const tilt of [.25, .7, 1.15, 1.6, 2.1]) for (const push of [.4, 1]) bats.push(bakeBat(tilt, push));

const file: BakedFile = { hz: TRACK_HZ, stumps, helmets, bats };
const text = JSON.stringify(file);
const { gzipSync } = await import('node:zlib');
console.log(`${stumps.length} wicket falls, ${helmets.length} helmets, ${bats.length} bats: ${(text.length / 1024).toFixed(0)} KB, ${(gzipSync(text).length / 1024).toFixed(0)} KB gzipped`);
// What each comes to, for checking by eye against the falls they stand in for.
for (const t of stumps) {
  const end = t.frames - 1, last = (b: number) => { const a = t.bodies[b], o = [0, 0, 0, 0, 0, 0, 0]; a.forEach((d, i) => { o[i % 7] += d; }); return o; };
  const struck = last(t.key.struck), bail = last(3);
  const tilt = 2 * Math.acos(Math.min(1, Math.abs(struck[6]) / 1e4));
  console.log(`${t.key.fall.padEnd(6)} s${t.key.struck}${t.key.second ?? ' '} p${t.key.pace} ${t.key.yorker ? 'Y' : ' '} side ${t.key.side.toFixed(1).padStart(4)}  ${(end / TRACK_HZ).toFixed(2)}s  stump back ${(-struck[2] / 1000).toFixed(2)}m tilt ${tilt.toFixed(2)}  bail ${(-bail[2] / 1000).toFixed(2)}m back`);
}
for (const t of helmets) {
  const a = t.bodies[0], o = [0, 0, 0, 0, 0, 0, 0]; a.forEach((d, i) => { o[i % 7] += d; });
  console.log(`helmet yaw ${t.key.yaw.toFixed(2).padStart(5)} across ${t.key.across.toFixed(2).padStart(5)} p${t.key.pace}  lands f${t.key.lands}  ends ${(t.frames / TRACK_HZ).toFixed(2)}s at x ${(o[0] / 1000).toFixed(2)} z ${(o[2] / 1000).toFixed(2)} y ${(o[1] / 1000).toFixed(2)}`);
}
for (const t of bats) {
  const a = t.bodies[0], o = [0, 0, 0, 0, 0, 0, 0]; a.forEach((d, i) => { o[i % 7] += d; });
  console.log(`bat tilt ${t.key.tilt.toFixed(2)} push ${t.key.push}  lands f${t.key.lands}  ends ${(t.frames / TRACK_HZ).toFixed(2)}s at x ${(o[0] / 1000).toFixed(2)} z ${(o[2] / 1000).toFixed(2)} y ${(o[1] / 1000).toFixed(3)}`);
}
if (WRITE) { writeFileSync(OUT, text); console.log(`Written: ${OUT.pathname}`); }
else console.log('Nothing written: --write writes it.');
