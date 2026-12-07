import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { GAME } from '../src/config/gameplay';
import { STUMP_XS } from '../src/scene/wicket';
import { fallOf } from '../src/scene/stumpsDown';
import file from '../src/scene/baked-physics.json';
import {
  TRACK_HZ, HELMET_OFF, batFor, stumpsHit, decode, dropPose, encodeBody, fallFor, fallPose, helmetComesOff, helmetFor, helmetPose, mirrored, sample,
  type BakedFile, type Pose,
} from '../src/scene/physicsTracks';

const baked = decode(file as unknown as BakedFile);
const H = GAME.stumpHeight;
/** Where a stump's top is, off its foot's pose. */
const topOf = (p: Pose) => new THREE.Vector3(0, H, 0).applyQuaternion(new THREE.Quaternion(p.qx, p.qy, p.qz, p.qw)).add(new THREE.Vector3(p.x, p.y, p.z));
/** How far a pose is turned off upright, radians. */
const tilt = (p: Pose) => new THREE.Vector3(0, 1, 0).applyQuaternion(new THREE.Quaternion(p.qx, p.qy, p.qz, p.qw)).angleTo(new THREE.Vector3(0, 1, 0));
const ends = (frames: number) => (frames - 1) / TRACK_HZ * 1000;

describe('the baked physics, as stored', () => {
  it('reads back what it wrote, to the millimetre and the ten-thousandth', () => {
    const poses: Pose[] = [0, 1, 2, 3].map(i => {
      const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(i * .9, -i * .4, i * 1.7));
      // Flipped every other frame: the same turn, stored on one side.
      const s = i % 2 ? -1 : 1;
      return { x: i * .123, y: 1 - i * .25, z: -i * .9, qx: q.x * s, qy: q.y * s, qz: q.z * s, qw: q.w * s };
    });
    const t = decode({ hz: TRACK_HZ, stumps: [{ key: { fall: 'clip', struck: 0, second: null, pace: 0, yorker: false, side: 0 }, frames: 4, bodies: [encodeBody(poses)] }], helmets: [], bats: [] }).stumps[0];
    poses.forEach((p, f) => {
      const got = sample(t, 0, f / TRACK_HZ * 1000);
      expect(Math.abs(got.x - p.x) + Math.abs(got.y - p.y) + Math.abs(got.z - p.z)).toBeLessThan(.002);
      const same = Math.abs(got.qx * p.qx + got.qy * p.qy + got.qz * p.qz + got.qw * p.qw);
      expect(same).toBeGreaterThan(.9999);
    });
  });

  it('is small enough to fetch when the switch asks for it', () => {
    expect(JSON.stringify(file).length).toBeLessThan(600_000);
  });
});

describe('the wicket going, as the engine baked it', () => {
  it('has a recording for every way the rules can send the wicket', () => {
    for (let x = -.2; x <= .2; x += .01) for (const y of [.05, .15, .3, .5, .72]) for (let kph = 70; kph <= 165; kph += 9.5)
      for (const yorker of [true, false]) for (const playedOn of [false, true]) for (const spun of [false, true]) {
        const hit = fallOf(x, y, kph, yorker, playedOn, spun);
        expect(fallFor(baked, hit), `${hit.fall} on ${hit.struck}/${hit.second} at ${kph}`).not.toBeNull();
      }
  });

  it('starts every recording on the wicket as it stands, so the swap to the loose stumps is not seen', () => {
    for (const t of baked.stumps) {
      STUMP_XS.forEach((x, i) => {
        const p = sample(t, i, 0);
        expect(Math.hypot(p.x - x, p.y, p.z)).toBeLessThan(.004);
        expect(tilt(p)).toBeLessThan(.02);
      });
      [-.073, .073].forEach((x, i) => {
        const p = sample(t, 3 + i, 0);
        expect(Math.hypot(p.x - x, p.y - (H + .02), p.z)).toBeLessThan(.004);
      });
    }
  });

  it('keeps everything on top of the turf', () => {
    for (const t of baked.stumps) for (let ms = 0; ms <= ends(t.frames); ms += 1000 / TRACK_HZ) {
      for (const i of [0, 1, 2]) {
        const p = sample(t, i, ms);
        expect(Math.min(p.y, topOf(p).y), `${t.key.fall} stump ${i} at ${ms}`).toBeGreaterThan(-.035);
      }
      for (const i of [3, 4]) expect(sample(t, i, ms).y).toBeGreaterThan(-.01);
    }
  });

  it('takes only the bails on a clip, the stumps left standing in their holes', () => {
    for (const t of baked.stumps.filter(t => t.key.fall === 'clip')) {
      const end = ends(t.frames);
      for (const i of [0, 1, 2]) {
        const p = sample(t, i, end);
        expect(Math.hypot(p.x - STUMP_XS[i], p.y, p.z)).toBeLessThan(.01);
        expect(tilt(p)).toBeLessThan(.03);
      }
      // At least the bail it hit is off, and down on the turf.
      expect(Math.min(sample(t, 3, end).y, sample(t, 4, end).y), JSON.stringify(t.key)).toBeLessThan(.2);
    }
  });

  it('leans the stump knocked back as far as the rules say, and leaves it in its hole', () => {
    for (const t of baked.stumps.filter(t => t.key.fall === 'lean')) {
      const p = sample(t, t.key.struck, ends(t.frames));
      const want = Math.hypot(.32 + .3 * t.key.pace, t.key.side * .18);
      expect(Math.abs(tilt(p) - want), JSON.stringify(t.key)).toBeLessThan(.04);
      expect(Math.hypot(p.x - STUMP_XS[t.key.struck], p.y, p.z)).toBeLessThan(.01);
      // Back towards the keeper.
      expect(topOf(p).z).toBeLessThan(-.15);
      for (const i of [0, 1, 2]) if (i !== t.key.struck) expect(tilt(sample(t, i, ends(t.frames)))).toBeLessThan(.03);
    }
  });

  it('splays two stumps back and apart, the third standing', () => {
    for (const t of baked.stumps.filter(t => t.key.fall === 'splay')) {
      const end = ends(t.frames), pair = [t.key.struck, t.key.second!];
      for (const i of pair) expect(tilt(sample(t, i, end))).toBeGreaterThan(.3);
      const [a, b] = pair.map(i => topOf(sample(t, i, end)).x - STUMP_XS[i]);
      // Each away from the gap between them.
      expect(Math.sign(a - b)).toBe(Math.sign(STUMP_XS[pair[0]] - STUMP_XS[pair[1]]));
      const third = [0, 1, 2].find(i => !pair.includes(i))!;
      expect(tilt(sample(t, third, end))).toBeLessThan(.03);
    }
  });

  it('sends an uprooted stump out of its hole and down on the turf, the others standing', () => {
    for (const t of baked.stumps.filter(t => t.key.fall === 'uproot')) {
      const end = ends(t.frames), p = sample(t, t.key.struck, end);
      // Out of the ground and away towards the keeper, a metre to six and a half.
      const gone = Math.hypot(p.x - STUMP_XS[t.key.struck], p.z);
      expect(gone, JSON.stringify(t.key)).toBeGreaterThan(.6); expect(gone).toBeLessThan(6.5);
      expect(Math.max(p.y, topOf(p).y)).toBeLessThan(.12);
      // In the air on the way.
      let highest = 0;
      for (let ms = 0; ms < end; ms += 1000 / TRACK_HZ) highest = Math.max(highest, sample(t, t.key.struck, ms).y);
      expect(highest).toBeGreaterThan(.05);
      for (const i of [0, 1, 2]) if (i !== t.key.struck) expect(Math.hypot(sample(t, i, end).x - STUMP_XS[i], sample(t, i, end).z)).toBeLessThan(.02);
    }
  });

  it('plays a hit on the third stump as the first stump’s, seen in the mirror', () => {
    const hit = fallOf(STUMP_XS[2] + .01, .4, 140, false);
    const choice = fallFor(baked, hit)!;
    expect(choice.mirror).toBe(true); expect(choice.track.key.struck).toBe(0);
    for (const ms of [0, 120, 600]) {
      const want = mirrored(sample(choice.track, 0, ms)), got = fallPose(choice, 2, ms);
      expect(got.x).toBeCloseTo(want.x, 6); expect(got.qy).toBeCloseTo(want.qy, 6);
      // The bails change places too.
      expect(fallPose(choice, 3, ms).x).toBeCloseTo(-sample(choice.track, 4, ms).x, 6);
    }
  });

  it('picks the recording for the same fall, nearest in pace', () => {
    for (const kph of [80, 115, 150]) {
      const hit = fallOf(0, .1, kph, true);
      const k = fallFor(baked, hit)!.track.key;
      expect(k.fall).toBe('uproot'); expect(k.yorker).toBe(true); expect(k.struck).toBe(1);
      expect(Math.abs(k.pace - hit.pace)).toBeLessThan(.25);
    }
  });
});

describe('the helmet knocked off, as the engine baked it', () => {
  const start: Pose = { x: .3, y: 1.48, z: 1.2, qx: 0, qy: 0, qz: 0, qw: 1 };

  it('comes off for the blow that fells him, and for one in eight of the rest, off a quick ball only', () => {
    expect(helmetComesOff(true, .99, 120)).toBe(true);
    expect(helmetComesOff(false, .1, 145)).toBe(true);
    expect(helmetComesOff(false, .2, 145)).toBe(false);
    expect(helmetComesOff(false, .05, 135)).toBe(false);
    expect(HELMET_OFF.share).toBe(1 / 8);
  });

  it('starts on his head as it was, and comes to rest on the turf a little way off', () => {
    for (const t of baked.helmets) {
      const yaw = t.key.yaw + .1;
      const first = helmetPose(t, 0, start, yaw);
      expect(Math.hypot(first.x - start.x, first.y - start.y, first.z - start.z)).toBeLessThan(.01);
      expect(Math.abs(first.qw)).toBeGreaterThan(.999);
      const end = helmetPose(t, ends(t.frames), start, yaw);
      // Resting: its middle about a helmet's height off the turf.
      expect(end.y, JSON.stringify(t.key)).toBeGreaterThan(.05); expect(end.y).toBeLessThan(.3);
      const off = Math.hypot(end.x - start.x, end.z - start.z);
      expect(off).toBeGreaterThan(.05); expect(off).toBeLessThan(3);
      for (let ms = 0; ms <= ends(t.frames); ms += 1000 / TRACK_HZ) expect(helmetPose(t, ms, start, yaw).y).toBeGreaterThan(.03);
    }
  });

  it('picks the recording made nearest the way his head was turned', () => {
    for (const yaw of [-.8, -.3, 0, .5, .95]) {
      const t = helmetFor(baked, yaw, .04, 1)!;
      expect(Math.abs(t.key.yaw - yaw)).toBeLessThanOrEqual(.25);
    }
  });
});

describe('the bat let go as he goes down, as the engine baked it', () => {
  // About where his bat is on the jolt: a little off his hip, the toe down and out.
  const start: Pose = { x: .3, y: .84, z: .1, qx: -.38, qy: 0, qz: 0, qw: .92 };

  it('has one for every tilt a bat can be let go at', () => {
    expect(baked.bats.length).toBeGreaterThanOrEqual(8);
    for (const tilt of [0, .5, 1, 1.5, 2, 2.4]) expect(Math.abs(batFor(baked, tilt, .7)!.key.tilt - tilt)).toBeLessThanOrEqual(.3);
  });

  it('starts in his hands as it was, falls, and lies flat on the turf near him', () => {
    for (const t of baked.bats) {
      const yaw = .4;
      const first = dropPose(t, 0, start, yaw);
      expect(Math.hypot(first.x - start.x, first.y - start.y, first.z - start.z)).toBeLessThan(.01);
      const end = dropPose(t, ends(t.frames), start, yaw);
      // Lying on its back or its face: its origin a few centimetres off the turf.
      expect(end.y, JSON.stringify(t.key)).toBeGreaterThan(.01); expect(end.y).toBeLessThan(.08);
      const flat = Math.abs(new THREE.Vector3(0, 1, 0).applyQuaternion(new THREE.Quaternion(end.qx, end.qy, end.qz, end.qw)).y);
      expect(flat, JSON.stringify(t.key)).toBeLessThan(.15);
      expect(Math.hypot(end.x - start.x, end.z - start.z)).toBeLessThan(1.2);
    }
  });

  it('never goes through his stumps when a recording that misses them can be had', () => {
    // Let go just in front of his stumps, the toe pointing every way round.
    const near: Pose = { ...start, x: .2, z: .45 };
    let clear = 0;
    for (let yaw = -Math.PI; yaw < Math.PI; yaw += .4) {
      const picked = batFor(baked, .9, .7, near, yaw)!;
      const any = baked.bats.some(t => stumpsHit(t, near, yaw) === 0);
      if (any) { expect(stumpsHit(picked, near, yaw), `yaw ${yaw.toFixed(1)}`).toBe(0); clear++; }
    }
    expect(clear).toBeGreaterThan(10);
    // And it does see a bat laid through them.
    const through: Pose = { x: 0, y: .1, z: 0, qx: Math.SQRT1_2, qy: 0, qz: 0, qw: Math.SQRT1_2 };
    expect(stumpsHit(baked.bats[0], { ...through, qx: 0, qz: Math.SQRT1_2 }, 0)).toBeGreaterThan(0);
  });
});

