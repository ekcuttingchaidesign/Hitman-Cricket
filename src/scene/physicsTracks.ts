import type { WicketHit } from './stumpsDown';

/**
 * Motion worked out by a real physics engine (Rapier) ahead of time and
 * played back here as a function of time, as every other move in the scene
 * is. `scripts/physics-bake.ts` runs the simulations on a laptop and writes
 * `baked-physics.json`; nothing of the engine ships with the game.
 *
 * Two things are baked: the batter's wicket going when he is bowled (three
 * stumps and two bails), and his helmet knocked off by a bouncer. Which way
 * the wicket goes is still `fallOf`'s (the owner's rules: a spinner never
 * uproots, an inside edge only takes the bails); the recording only says how
 * the timber moves once that is decided, so nothing scored moves.
 *
 * Positions are stored in millimetres and rotations as quaternions times ten
 * thousand, each frame as the change from the one before, which compresses
 * well and keeps the file small. Everything here is pure: no three.js, no
 * scene, so `tests/physics-tracks.test.ts` can hold it.
 */

/** Frames a second in the recordings. */
export const TRACK_HZ = 30;
/** Stored positions are millimetres. */
const POS = 1000;
/** Stored quaternion components are times this. */
const ROT = 10000;
/** Numbers a body keeps a frame: x, y, z and a quaternion. */
const STRIDE = 7;

/** What a wicket recording was made for: the fall `fallOf` names and the ball that made it. */
export interface FallKey {
  fall: WicketHit['fall'];
  /** The stump hit, 0 or 1: a hit on stump 2 plays stump 0's recording mirrored. */
  struck: number;
  second: number | null;
  pace: number;
  yorker: boolean;
  /** Where across the stump it was hit, -1 to 1. */
  side: number;
}

/** What a helmet recording was made for: which way he faced, where it hit, and how fast. */
export interface HelmetKey {
  /** The helmet's turn about the vertical as it was hit, radians: 0 faces the bowler. */
  yaw: number;
  /** How far across the helmet's middle the ball hit it, metres. */
  across: number;
  pace: number;
  /** The head's height the recording started from. */
  height: number;
  /** The first frame the helmet touches the turf. */
  lands: number;
}

/** What a bat recording was made for: how far its toe pointed off straight down, and how hard it was let go. */
export interface BatKey {
  /** Which way its toe pointed about the vertical, radians: every recording is made pointing along +z. */
  yaw: number;
  tilt: number;
  push: number;
  /** Its height the recording started from. */
  height: number;
  /** The first frame it touches the turf. */
  lands: number;
}

/** A recording as the file keeps it. */
export interface StoredTrack<K> { key: K; frames: number; bodies: number[][] }
export interface BakedFile { hz: number; stumps: StoredTrack<FallKey>[]; helmets: StoredTrack<HelmetKey>[]; bats: StoredTrack<BatKey>[] }

/** A recording ready to play: each body's frames, seven numbers a frame. */
export interface Track<K> { key: K; frames: number; bodies: Float32Array[] }
export interface Baked { stumps: Track<FallKey>[]; helmets: Track<HelmetKey>[]; bats: Track<BatKey>[] }

export interface Pose { x: number; y: number; z: number; qx: number; qy: number; qz: number; qw: number }

/** One body's poses, frame by frame, as the file keeps them: rounded and each the change from the last. */
export function encodeBody(poses: Pose[]): number[] {
  const out: number[] = [];
  const last = [0, 0, 0, 0, 0, 0, 0];
  let prev: Pose | null = null;
  for (const raw of poses) {
    // q and -q are the same turn: keep each on the side of the last, so the changes stay small.
    const flip: number = prev && prev.qx * raw.qx + prev.qy * raw.qy + prev.qz * raw.qz + prev.qw * raw.qw < 0 ? -1 : 1;
    const p: Pose = { ...raw, qx: raw.qx * flip, qy: raw.qy * flip, qz: raw.qz * flip, qw: raw.qw * flip };
    const now = [p.x * POS, p.y * POS, p.z * POS, p.qx * ROT, p.qy * ROT, p.qz * ROT, p.qw * ROT].map(Math.round);
    now.forEach((v, i) => { out.push(v - last[i]); last[i] = v; });
    prev = p;
  }
  return out;
}

function decodeBody(stored: number[]): Float32Array {
  const out = new Float32Array(stored.length);
  const run = [0, 0, 0, 0, 0, 0, 0];
  stored.forEach((d, i) => { const k = i % STRIDE; run[k] += d; out[i] = run[k] / (k < 3 ? POS : ROT); });
  return out;
}

export function decode(file: BakedFile): Baked {
  const play = <K>(t: StoredTrack<K>): Track<K> => ({ key: t.key, frames: t.frames, bodies: t.bodies.map(decodeBody) });
  return { stumps: file.stumps.map(play), helmets: file.helmets.map(play), bats: (file.bats ?? []).map(play) };
}

/** Body `body` of a recording `ms` after it began: positions in between frames, turns slerped; held on its last frame. */
export function sample(track: Track<unknown>, body: number, ms: number): Pose {
  const data = track.bodies[body];
  const f = Math.min(track.frames - 1, Math.max(0, ms / 1000 * TRACK_HZ));
  const i = Math.min(track.frames - 2, Math.floor(f)), u = track.frames < 2 ? 0 : f - Math.max(0, i);
  const a = Math.max(0, i) * STRIDE, b = Math.min(track.frames - 1, Math.max(0, i) + 1) * STRIDE;
  const lerp = (k: number) => data[a + k] + (data[b + k] - data[a + k]) * u;
  const q = slerp([data[a + 3], data[a + 4], data[a + 5], data[a + 6]], [data[b + 3], data[b + 4], data[b + 5], data[b + 6]], u);
  return { x: lerp(0), y: lerp(1), z: lerp(2), qx: q[0], qy: q[1], qz: q[2], qw: q[3] };
}

export function slerp(a: number[], b: number[], t: number): number[] {
  let dot = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3];
  const s = dot < 0 ? -1 : 1; dot *= s;
  let wa = 1 - t, wb = t * s;
  if (dot < .9995) {
    const th = Math.acos(Math.min(1, dot)), sin = Math.sin(th);
    wa = Math.sin((1 - t) * th) / sin; wb = Math.sin(t * th) / sin * s;
  }
  const q = [0, 1, 2, 3].map(k => a[k] * wa + b[k] * wb);
  const n = Math.hypot(...q) || 1;
  return q.map(v => v / n);
}

/** A pose seen in a mirror across the middle stump (x turned round): what stump 0's recording is for a hit on stump 2. */
export function mirrored(p: Pose): Pose {
  return { x: -p.x, y: p.y, z: p.z, qx: p.qx, qy: -p.qy, qz: -p.qz, qw: p.qw };
}

/** The bodies of a wicket recording: the three stumps, then the two bails, as they stand from -x to +x. */
export const FALL_BODIES = { stumps: [0, 1, 2], bails: [3, 4] } as const;

export interface FallChoice { track: Track<FallKey>; mirror: boolean }

/**
 * The recording for the way `fallOf` said the wicket goes: the same fall, on
 * the same stump (or its mirror image), nearest in pace and in where across it
 * was hit. Null when none was baked for it, and the scene keeps its own falls.
 */
export function fallFor(baked: Baked, hit: WicketHit): FallChoice | null {
  // A hit on stump 2 is stump 0's seen in the mirror; for a splay, the pair as it stands from the struck one.
  const mirror = hit.struck === 2 || (hit.struck === 1 && hit.second === 2);
  const flip = (i: number | null) => i === null ? null : mirror ? 2 - i : i;
  const struck = flip(hit.struck)!, second = flip(hit.second), side = mirror ? -hit.side : hit.side;
  const yorker = hit.fall === 'uproot' && hit.yorker;
  let best: Track<FallKey> | null = null, score = Infinity;
  for (const t of baked.stumps) {
    const k = t.key;
    if (k.fall !== hit.fall || k.struck !== struck || k.second !== second || (k.fall === 'uproot' && k.yorker !== yorker)) continue;
    const s = Math.abs(k.pace - hit.pace) + .5 * Math.abs(k.side - side);
    if (s < score) { score = s; best = t; }
  }
  return best ? { track: best, mirror } : null;
}

/** Where body `i` of a chosen fall is `ms` after the ball hit, in the stage's frame, the mirror applied. */
export function fallPose(choice: FallChoice, i: number, ms: number): Pose {
  if (!choice.mirror) return sample(choice.track, i, ms);
  const from = i < 3 ? 2 - i : 7 - i;
  return mirrored(sample(choice.track, from, ms));
}

/**
 * Whether a blow on the helmet knocks it off: the one that fells him always;
 * of the rest, only a quick ball's (`HELMET_OFF.kph` and over), and one in
 * eight of those, off the delivery's own speed so a replay of the ball does
 * the same. The strap holds it, mostly: one in three had it off every other
 * over against the bouncers, and it stopped being a moment.
 */
export const HELMET_OFF = { kph: 140, share: 1 / 8 } as const;
export function helmetComesOff(felled: boolean, roll: number, kph: number): boolean {
  return felled || (kph >= HELMET_OFF.kph && roll < HELMET_OFF.share);
}

/**
 * The bat recording for a bat let go from `start`, its toe `tilt` off straight
 * down and pointing `yaw` round: the nearest in tilt, then how hard it went,
 * that never puts the bat through his stumps on its way down or where it lies.
 * The recordings were made on an empty field, so it is checked here, frame by
 * frame, the bat taken as points down its length; if every one touches them,
 * the one that touches them least.
 */
export function batFor(baked: Baked, tilt: number, push: number, start?: Pose, yaw = 0): Track<BatKey> | null {
  const near = [...baked.bats].sort((a, b) =>
    Math.abs(a.key.tilt - tilt) + .2 * Math.abs(a.key.push - push) - (Math.abs(b.key.tilt - tilt) + .2 * Math.abs(b.key.push - push)));
  if (!start) return near[0] ?? null;
  let best: Track<BatKey> | null = null, least = Infinity;
  for (const t of near) {
    const hits = stumpsHit(t, start, yaw);
    if (hits === 0) return t;
    if (hits < least) { least = hits; best = t; }
  }
  return best;
}
/** His stumps, as the bat must miss them: either side of the outer two, up to the bails, a stump's width either side of the crease. */
export const STUMPS_BOX = { x: .145 + .03, y: .8, z: .035 } as const;
/** How many of a bat's points, over every frame of `track` played from `start`, fall inside his stumps. */
export function stumpsHit(track: Track<BatKey>, start: Pose, yaw: number): number {
  let hits = 0;
  for (let f = 0; f < track.frames; f++) {
    const p = dropPose(track, f / TRACK_HZ * 1000, start, yaw);
    for (let a = .238; a >= -.834; a -= .06) {
      // The point `a` along the bat's own y, turned by its quaternion.
      const [x, y, z] = turnBy([0, a, 0], [p.qx, p.qy, p.qz, p.qw]);
      if (Math.abs(p.x + x) < STUMPS_BOX.x && p.y + y < STUMPS_BOX.y && Math.abs(p.z + z) < STUMPS_BOX.z) hits++;
    }
  }
  return hits;
}
function turnBy(v: number[], q: number[]): number[] {
  const r = mul(mul(q, [v[0], v[1], v[2], 0]), [-q[0], -q[1], -q[2], q[3]]);
  return [r[0], r[1], r[2]];
}

/** The helmet recording for a blow: nearest in the way he faced, then across, then pace. */
export function helmetFor(baked: Baked, yaw: number, across: number, pace: number): Track<HelmetKey> | null {
  let best: Track<HelmetKey> | null = null, score = Infinity;
  for (const t of baked.helmets) {
    const s = Math.abs(t.key.yaw - yaw) + 2 * Math.abs(t.key.across - across) + .3 * Math.abs(t.key.pace - pace);
    if (s < score) { score = s; best = t; }
  }
  return best;
}

/**
 * The helmet `ms` after the blow, moved from where the recording began to
 * where his head really was: turned about the vertical by how far his yaw is
 * off the recording's, slid across to his head, and its height off the
 * recording's eased away by the time it reaches the turf, so it lands on it.
 * `start` is where it was on his head; for the first tenth of a second its
 * turn is eased from his head's own into the recording's. The bat let go is
 * moved the same way (`dropPose`), from where it was in his hands.
 */
export function helmetPose(track: Track<{ yaw: number; height: number; lands: number }>, ms: number, start: Pose, yaw: number): Pose {
  const p = sample(track, 0, ms);
  const k = track.key, turn = yaw - k.yaw, c = Math.cos(turn), s = Math.sin(turn);
  const dx = p.x, dz = p.z;
  const landed = Math.min(1, ms / 1000 * TRACK_HZ / Math.max(1, k.lands));
  const y = p.y + (start.y - k.height) * (1 - landed);
  // The turn about the vertical, then the recording's own.
  const half = turn / 2, ry = [0, Math.sin(half), 0, Math.cos(half)];
  let q = mul(ry, [p.qx, p.qy, p.qz, p.qw]);
  const blend = Math.min(1, ms / 100);
  if (blend < 1) {
    // Off his head's own turn to the recording's start, carried along and let go.
    const first = sample(track, 0, 0), q0 = mul(ry, [first.qx, first.qy, first.qz, first.qw]);
    const offset = mul([start.qx, start.qy, start.qz, start.qw], [-q0[0], -q0[1], -q0[2], q0[3]]);
    q = mul(slerp(offset, [0, 0, 0, 1], blend), q);
  }
  return { x: start.x + c * dx + s * dz, y, z: start.z - s * dx + c * dz, qx: q[0], qy: q[1], qz: q[2], qw: q[3] };
}

export const dropPose = helmetPose;

function mul(a: number[], b: number[]): number[] {
  return [
    a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
    a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
    a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
    a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
  ];
}

/** Loaded once, when an innings asks for the baked physics; null until it has come. */
let loaded: Baked | null = null;
let loading: Promise<Baked | null> | null = null;
export function loadBaked(): Promise<Baked | null> {
  loading ??= import('./baked-physics.json')
    .then(m => (loaded = decode((m.default ?? m) as unknown as BakedFile)))
    .catch(() => null);
  return loading;
}
export const bakedNow = () => loaded;
