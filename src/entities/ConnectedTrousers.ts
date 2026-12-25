import * as THREE from 'three';
import type { BendingLimb } from './BendingLimb';
import { updateGarmentNormals } from './ConnectedJersey';
import { setPrint } from './kitPrint';

/**
 * How many rows down each leg the trousers take to become the leg: the hip
 * and the seat live here, so they are blended on a curve rather than in a
 * straight line, which left a slab behind him and a corner at each hip.
 */
const SEAT_ROWS = 4;
/** How far the seat stands out behind the line from hip to thigh, at its fullest. */
const SEAT = .034;
/** And the hips past the thigh at the sides, so the leg grows out of them. */
const HIP = .018;
/** How far the seat's curve hangs from the opening before it turns, as a share of the way to the thigh. */
const FALL = .7;
/**
 * How far forward of straight down the thigh points, in degrees: the seat's
 * swell is whole up to the first and gone by the second, eased between. He
 * stands at 13 in his guard, and the cover drive's finish holds the front
 * thigh at 27 to 29 (the straight drive's at 33), where any swell left turns
 * forward under him as a point at the bottom of the seat. As wide as that gap
 * allows, so the seat settles over the frames a stride takes rather than in
 * one.
 */
const SEAT_TUCK: readonly [number, number] = [15, 27];
/**
 * The columns of the seat that run down its middle, the same seam on each
 * leg: leg one's 12 and 13 are leg two's 0 and 15, from the back of the
 * waist and the back of the crotch. The second hangs below the first, and
 * the strip between them, on the middle on both legs, hung under the seat as
 * a fin seen edge on from behind as a line down it; so down the seat the
 * second is laid on the first.
 */
const SEAM_PAIRS: readonly (readonly [number, number])[] = [[12, 0], [13, 15]];
/** The two rings down the leg the thigh's direction is read between. */
const THIGH_RINGS: readonly [number, number] = [SEAT_ROWS + 1, 10];

/**
 * The body-shaped cut (`shaped`): over this many rows the cloth turns from the
 * hips to the thigh. Each row is the leg as it hangs, turned that much of the
 * way to where the thigh points, so a raised thigh keeps its thickness at the
 * root and the seat runs into it as one curve.
 */
const TURN_ROWS = 6;
/** How much of each row's middle seam the two legs share, front and behind, from the opening down. */
const SHARED = [1, .7, .3], BEHIND = [1, 1, 1, .5];
/** The fullness of the seat behind, a gentle one: whole on a leg hanging or trailing. */
const ROUND = .016;
/** How much sooner the near side of a moving thigh turns than its middle, and how much later the cloth between the legs. */
const LEAD = .6, WEB = .9;
/** How high across the hips the legs' openings are cut, from the hip. */
const OPENING = -.005;
/** How high the jersey's hem is above the hip, stood up straight. */
const HEM = .123;
/** Each leg's columns on the middle of him, front then behind (the back's are `SEAM_PAIRS`). */
const FRONT_PAIRS: readonly (readonly [number, number])[] = [[0, 12], [15, 13]];
/** Where a leg hangs straight down from, and the way it hangs: the tube's own line (`Cricketer`), in the hips' frame. */
const HANG = [-1, 1].map(side => new THREE.Vector3(side * .04, -.453, 0).normalize());

/** One trouser surface: waist, tailored rise, crotch and both bending legs. */
export class ConnectedTrousers {
  readonly mesh: THREE.Mesh;
  private loops: number[][] = [];
  private p = new THREE.Vector3();
  private q = new THREE.Vector3();
  private ref = new THREE.Vector3();
  /** How far each leg's seat is tucked away, 0 to 1, as last drawn. */
  readonly tucked = [0, 0];
  private top = new THREE.Vector3();
  private low = new THREE.Vector3();
  private inverse = new THREE.Quaternion();
  private offset(i: number) { return 51 + i * 320; }
  /** The middle of one ring of a leg, in the hips' own frame. */
  private ring(source: THREE.BufferAttribute | THREE.InterleavedBufferAttribute, row: number, into: THREE.Vector3, hips: THREE.Vector3) {
    into.set(0, 0, 0);
    for (let i = 0; i < 16; i++) into.add(this.q.fromBufferAttribute(source, row * 17 + i));
    return into.divideScalar(16).sub(hips).applyQuaternion(this.inverse);
  }
  private readonly way = new THREE.Vector3();
  private readonly side = new THREE.Vector3();
  private readonly over = new THREE.Vector3();
  private readonly turn = new THREE.Quaternion();
  private readonly part = new THREE.Quaternion();
  /** `shaped`: cut as a body, hips to thigh in one curve (`shape`). */
  constructor(material: THREE.Material, private readonly shaped = false) {
    const indices: number[] = [], count = 691;
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(count * 3), 3).setUsage(THREE.DynamicDrawUsage));
    geometry.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(count * 3), 3).setUsage(THREE.DynamicDrawUsage));
    const uv = new Float32Array(count * 2);
    for (let i = 0; i < 24; i++) {
      const next = (i + 1) % 24;
      indices.push(i, i + 24, next, next, i + 24, next + 24);
      uv[i * 2] = uv[(i + 24) * 2] = i / 24; uv[i * 2 + 1] = .12;
    }
    // Half a waist plus the shared crotch seam makes each closed leg opening.
    this.loops = [
      [...Array.from({ length: 13 }, (_, i) => 24 + (24 - i) % 24), 50, 49, 48],
      [...Array.from({ length: 13 }, (_, i) => 24 + 12 - i), 48, 49, 50],
    ];
    for (let leg = 0; leg < 2; leg++) {
      const at = (row: number, i: number) => row === 0 ? this.loops[leg][i % 16] : this.offset(leg) + (row - 1) * 16 + i % 16;
      for (let row = 0; row < 20; row++) for (let i = 0; i < 16; i++) {
        const a = at(row, i), b = at(row + 1, i), c = at(row, i + 1), d = at(row + 1, i + 1);
        indices.push(a, c, b, c, d, b);
        uv[b * 2] = i / 16; uv[b * 2 + 1] = (row + 1) / 20;
      }
    }
    geometry.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); geometry.setIndex(indices);
    // Where each vertex is round its leg, for a kit's print (`kitPrint.ts`),
    // the hip at the top: the second leg turned round, so the outside of
    // each is the same place on the texture. The waist and the seat have
    // none: the seat's rows are laid from the waist's opening, whose order
    // round is not the leg's, and the top of the leg's bolt came out as a
    // stripe across the back of the seat.
    const print = new THREE.BufferAttribute(new Float32Array(count * 4), 4);
    for (let leg = 0; leg < 2; leg++) for (let row = SEAT_ROWS + 1; row <= 20; row++) for (let i = 0; i < 16; i++) {
      setPrint(print, this.offset(leg) + (row - 1) * 16 + i, (leg ? -1 : 1) * i / 16 * Math.PI * 2, 1 - row / 20, 0);
    }
    geometry.setAttribute('kitPrint', print);
    geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 1, 0), 3);
    this.mesh = new THREE.Mesh(geometry, material); this.mesh.name = 'Continuous tailored trousers';
    this.mesh.castShadow = this.mesh.receiveShadow = true;
  }
  /**
   * Which way round a leg's rings lie. Given the thigh's own line the way is
   * turned with it, or the tube wrings itself as the thigh comes up: sixty
   * degrees of twist by the time it is level, a pinch at the top of the leg.
   */
  reference(leg: number, hips: THREE.Object3D, start?: THREE.Vector3, knee?: THREE.Vector3) {
    if (this.shaped && start && knee) {
      this.way.subVectors(knee, start).normalize().applyQuaternion(this.inverse.copy(hips.quaternion).invert());
      this.turn.setFromUnitVectors(HANG[leg], this.way);
      return this.ref.set(leg === 0 ? .065 : -.065, 0, leg === 0 ? .122 : -.122).applyQuaternion(this.turn).applyQuaternion(hips.quaternion);
    }
    return this.ref.set(leg === 0 ? .065 : -.065, 0, leg === 0 ? .122 : -.122).applyQuaternion(hips.quaternion);
  }
  /** The body-shaped cut, fitted to the pose. */
  private shape(hips: THREE.Object3D, legs: BendingLimb[], torso: THREE.Object3D) {
    const positions = this.mesh.geometry.getAttribute('position');
    const place = (id: number, v: THREE.Vector3) => { v.applyQuaternion(hips.quaternion).add(hips.position); positions.setXYZ(id, v.x, v.y, v.z); };
    this.inverse.copy(hips.quaternion).invert();
    for (let i = 0; i < 24; i++) {
      const angle = i / 24 * Math.PI * 2, s = Math.sin(angle), c = Math.cos(angle);
      // The top is the jersey's hem, wherever his chest has taken it.
      this.p.set(s * .164, -.337, c * .124).applyQuaternion(torso.quaternion).add(torso.position);
      positions.setXYZ(i, this.p.x, this.p.y, this.p.z);
      // Across the hips, following the hem a little so a bend of the back has no corner to it.
      this.q.copy(this.p).sub(hips.position).applyQuaternion(this.inverse);
      this.p.set(s * .176, OPENING, c * (c < 0 ? .142 : .124));
      this.p.x += (this.q.x - s * .164) * .3; this.p.z += (this.q.z - c * .124) * .3;
      this.p.y += Math.min(0, this.q.y - HEM) * .3;
      place(24 + i, this.p);
    }
    // The seam under him, hung just inside the opening's own middle, front and
    // behind, wherever a bend has taken it: left where he stands, it stuck out as a tab.
    for (const [id, from] of [[48, 24], [50, 36]]) {
      this.p.fromBufferAttribute(positions, from).sub(hips.position).applyQuaternion(this.inverse);
      this.p.y -= .008; this.p.z *= .98;
      place(id, this.p);
    }
    place(49, this.p.set(0, -.11, 0));
    for (let leg = 0; leg < 2; leg++) {
      const source = legs[leg].mesh.geometry.getAttribute('position'), outside = leg ? 1 : -1;
      const start = this.ring(source, 0, this.top, hips.position), next = this.ring(source, 1, this.low, hips.position);
      const step = this.way.subVectors(next, start).length();
      this.way.divideScalar(step || 1);
      this.turn.setFromUnitVectors(HANG[leg], this.way);
      const forward = THREE.MathUtils.radToDeg(Math.atan2(this.way.z, -this.way.y));
      this.tucked[leg] = THREE.MathUtils.smoothstep(forward, 0, 60);
      // The ring's own axes as the leg hangs (`BendingLimb.update`).
      const hang = HANG[leg];
      this.side.crossVectors(hang, this.over.set(leg === 0 ? .065 : -.065, 0, leg === 0 ? .122 : -.122)).normalize();
      this.over.crossVectors(this.side, hang).normalize();
      for (let row = 1; row <= 20; row++) {
        const id = this.offset(leg) + (row - 1) * 16;
        if (row >= TURN_ROWS) {
          for (let i = 0; i < 16; i++) { this.p.fromBufferAttribute(source, row * 17 + i); positions.setXYZ(id + i, this.p.x, this.p.y, this.p.z); }
          continue;
        }
        const t = row / TURN_ROWS, s = t * t * (3 - 2 * t);
        // How far down the tube this row lies: evenly from the opening, which is below the tube's own top.
        const down = THREE.MathUtils.lerp((start.y - OPENING) / -hang.y, TURN_ROWS * step, t);
        const radius = this.p.fromBufferAttribute(source, row * 17).sub(this.q.fromBufferAttribute(source, row * 17 + 8)).length() / 2;
        for (let i = 0; i < 16; i++) {
          const angle = i / 16 * Math.PI * 2;
          // The leg as it hangs, flat against the other one where they meet.
          this.p.copy(hang).multiplyScalar(down).add(start)
            .addScaledVector(this.over, Math.cos(angle) * radius).addScaledVector(this.side, Math.sin(angle) * radius);
          this.p.x = outside * Math.max(.002, this.p.x * outside);
          // Down out of the opening, upright where it leaves it and along the leg where it arrives.
          this.q.fromBufferAttribute(positions, this.loops[leg][i]).sub(hips.position).applyQuaternion(this.inverse);
          this.p.set(THREE.MathUtils.lerp(this.q.x, this.p.x, s), this.p.y + (this.q.y - OPENING) * (1 - s) * (1 - s), THREE.MathUtils.lerp(this.q.z, this.p.z, s));
          // The side the thigh is going to turns first, a crease at the hip rather than a dip along the
          // thigh; the far side follows it round; and the cloth between the legs goes last, so that
          // it stays one web with the other leg's until they part.
          const across = Math.hypot(this.p.x, this.p.z) || 1, front = this.p.z / across, inner = Math.max(0, 1 - Math.abs(this.p.x) / (.6 * across));
          const lead = Math.min(1, t * (1 + LEAD * front * THREE.MathUtils.clamp(forward / 30, 0, 1) * (1 - t))) ** (1 + WEB * inner);
          this.part.identity().slerp(this.turn, lead * lead * (3 - 2 * lead));
          const behind = Math.max(0, -front);
          this.p.z -= ROUND * Math.sin(t * Math.PI) ** 2 * behind * behind * (1 - this.tucked[leg]);
          place(id + i, this.p.sub(start).applyQuaternion(this.part).add(start));
        }
      }
    }
    this.share(positions);
    positions.needsUpdate = true; updateGarmentNormals(this.mesh.geometry);
    this.share(this.mesh.geometry.getAttribute('normal'), true);
  }
  /** The middle seam, front and behind: one line at the top, let go by degrees as the legs part. */
  private share(attribute: THREE.BufferAttribute | THREE.InterleavedBufferAttribute, unit = false) {
    const pull = (leg: number, row: number, column: number, much: number) => {
      const id = this.offset(leg) + row * 16 + column;
      this.p.fromBufferAttribute(attribute, id).lerp(this.top, much);
      if (unit) this.p.normalize();
      attribute.setXYZ(id, this.p.x, this.p.y, this.p.z);
    };
    const middle = (row: number, a: number, b: number) => {
      this.top.fromBufferAttribute(attribute, this.offset(0) + row * 16 + a);
      this.top.add(this.q.fromBufferAttribute(attribute, this.offset(1) + row * 16 + b)).multiplyScalar(.5);
      if (unit) this.top.normalize();
    };
    SHARED.forEach((much, row) => {
      for (const [a, b] of FRONT_PAIRS) { middle(row, a, b); pull(0, row, a, much); pull(1, row, b, much); }
    });
    // Behind, the strip inside each leg is laid on the seam as well (`SEAM_PAIRS`), or it shows as a slit.
    BEHIND.forEach((much, row) => {
      middle(row, SEAM_PAIRS[0][0], SEAM_PAIRS[0][1]);
      for (const [a, b] of SEAM_PAIRS) { pull(0, row, a, much); pull(1, row, b, much); }
    });
    attribute.needsUpdate = true;
  }
  update(hips: THREE.Object3D, legs: BendingLimb[], torso: THREE.Object3D, lunge?: number) {
    if (this.shaped) { this.shape(hips, legs, torso); return; }
    const positions = this.mesh.geometry.getAttribute('position');
    // As the chest rotates over the planted knee, slide the top ring around
    // the oval hem so its columns stay above the corresponding hip.
    let shift = 0;
    if (lunge) {
      const relative = this.inverse.copy(torso.quaternion).invert().multiply(hips.quaternion);
      shift = lunge * 2 * Math.atan2(relative.y,relative.w);
    }
    const set = (id: number, x: number, y: number, z: number) => {
      this.p.set(x, y, z).applyQuaternion(hips.quaternion).add(hips.position);
      positions.setXYZ(id, this.p.x, this.p.y, this.p.z);
    };
    for (let ring = 0; ring < 2; ring++) for (let i = 0; i < 24; i++) {
      const angle = i / 24 * Math.PI * 2;
      if (ring === 0) {
        // Follow the actual jersey hem through twists and bends. A waist tied
        // only to the pelvis lets the shirt poke through the back of the pants.
        this.p.set(Math.sin(angle+shift) * .164, -.337, Math.cos(angle+shift) * .124)
          .applyQuaternion(torso.quaternion).add(torso.position);
        positions.setXYZ(i, this.p.x, this.p.y, this.p.z);
      } else {
        // Below the shirt's hem, so the cloth falls from it rather than folding
        // back up; and deeper behind than in front, the top of the seat.
        const z = Math.cos(angle);
        set(24 + i, Math.sin(angle) * .17, -.02, z * (z < 0 ? .15 : .122));
      }
    }
    this.inverse.copy(hips.quaternion).invert();
    // How far each seat is tucked away, from where the thigh points: once for
    // the whole leg. Read off each column's own pair of points instead, the
    // reading followed the hips turning over the thigh rather than the thigh
    // lifting, so it tucked a thigh hanging behind him and threw the swell
    // off and on in a frame while the leg hardly moved.
    for (let leg = 0; leg < 2; leg++) {
      const source = legs[leg].mesh.geometry.getAttribute('position');
      this.ring(source, THIGH_RINGS[0], this.top, hips.position);
      this.ring(source, THIGH_RINGS[1], this.low, hips.position);
      const forward = THREE.MathUtils.radToDeg(Math.atan2(this.low.z - this.top.z, this.top.y - this.low.y));
      this.tucked[leg] = THREE.MathUtils.smoothstep(forward, SEAT_TUCK[0], SEAT_TUCK[1]);
    }
    // The crotch seam: front, under, and behind, where it is set low and well
    // back so the seat is whole at the top and parts only lower down.
    set(48, 0, -.055, .085); set(49, 0, -.098, 0); set(50, 0, -.085, -.125);
    // Both thighs out in front of him at once: down in a squat.
    const squat = Math.min(this.tucked[0], this.tucked[1]);
    for (let leg = 0; leg < 2; leg++) {
      const source = legs[leg].mesh.geometry.getAttribute('position');
      const outside = leg === 0 ? -1 : 1;
      // A thigh out in front tucks the swell away, but not both at once: down
      // in a squat the seat is fuller, not flatter. Tucked both sides, the two
      // halves folded in on the seam behind and opened a split down the seat.
      const room = 1 - this.tucked[leg] * (1 - squat);
      for (let row = 1; row <= 20; row++) for (let i = 0; i < 16; i++) {
        if (row <= SEAT_ROWS) {
          // From the opening to the leg, worked in the hips' own frame so that
          // behind him is behind him however he turns.
          const t = row / (SEAT_ROWS + 1);
          const opening = this.loops[leg][i];
          // The centre of the seam has no horizontal bearing. Recover its exact
          // local position so rounding near zero cannot flip the fold on return.
          if (lunge !== undefined && opening === 49) this.p.set(0,-.098,0);
          else this.p.fromBufferAttribute(positions, opening).sub(hips.position).applyQuaternion(this.inverse);
          this.q.fromBufferAttribute(source, (SEAT_ROWS + 1) * 17 + i).sub(hips.position).applyQuaternion(this.inverse);
          // Behind and at the sides the cloth falls from the hip before it
          // turns into the thigh. Straight from the opening to a thigh raised
          // in front, as in the sweep's front leg, the seat folded forward
          // under the hem and left a gap there to see into from behind. So a
          // curve whose first handle hangs straight down from the opening,
          // furthest behind and not at all in front.
          const fall = FALL * (1 - this.p.z / (Math.hypot(this.p.x, this.p.z) || 1)) / 2 * this.p.distanceTo(this.q);
          this.p.multiplyScalar((1 - t) ** 2 + 2 * t * (1 - t)).addScaledVector(this.q, t * t);
          this.p.y -= 2 * t * (1 - t) * fall;
          // Rounded out behind, fullest halfway down, and a little at the
          // outside of each hip; nothing in front or between the legs.
          const swell = Math.sin(t ** .7 * Math.PI);
          const behind = Math.max(0, -this.p.z) / (Math.hypot(this.p.x, this.p.z) || 1);
          const side = Math.max(0, this.p.x * outside) / (Math.hypot(this.p.x, this.p.z) || 1);
          this.p.z -= SEAT * swell * behind * behind * room;
          this.p.x += outside * HIP * swell * side * side;
          this.p.applyQuaternion(hips.quaternion).add(hips.position);
        } else this.p.fromBufferAttribute(source, row * 17 + i);
        if (lunge && leg === 0 && row <= 6) {
          // With the thigh horizontal, continue its slope into the seat
          // instead of hanging the top edge down and then doubling back up.
          const t = row / 7;
          this.top.fromBufferAttribute(positions,this.loops[leg][i]);
          this.low.fromBufferAttribute(source,7*17+i);
          this.q.fromBufferAttribute(source,8*17+i).sub(this.low);
          this.top.lerp(this.low,t+t*t*(1-t)).addScaledVector(this.q,-7*t*t*(1-t));
          this.p.lerp(this.top,lunge);
        }
        positions.setXYZ(this.offset(leg) + (row - 1) * 16 + i, this.p.x, this.p.y, this.p.z);
      }
    }
    // The seam down the middle of the seat is one seam, but each leg has its
    // own copy of it, led away to its own thigh: a centimetre apart and lit
    // at an angle to each other from just under the waistband, a split up
    // the seat. So the two are one, the same place and the same light, all
    // the way down the seat: the halves part at the thighs, between the legs.
    // Let go any higher, the parting opened a slit at the foot of the seat.
    this.seam(positions);
    positions.needsUpdate = true; updateGarmentNormals(this.mesh.geometry);
    this.seam(this.mesh.geometry.getAttribute('normal'), true);
  }
  /** Make each leg's copy of the seat's middle seam one: the same place, and the same light. */
  private seam(attribute: THREE.BufferAttribute | THREE.InterleavedBufferAttribute, unit = false) {
    for (let row = 1; row <= SEAT_ROWS; row++) {
      const [a, b] = SEAM_PAIRS[0], one = this.offset(0) + (row - 1) * 16 + a, two = this.offset(1) + (row - 1) * 16 + b;
      this.p.fromBufferAttribute(attribute, one).add(this.q.fromBufferAttribute(attribute, two));
      if (unit) this.p.normalize(); else this.p.multiplyScalar(.5);
      for (const [c, d] of SEAM_PAIRS) {
        attribute.setXYZ(this.offset(0) + (row - 1) * 16 + c, this.p.x, this.p.y, this.p.z);
        attribute.setXYZ(this.offset(1) + (row - 1) * 16 + d, this.p.x, this.p.y, this.p.z);
      }
    }
    attribute.needsUpdate = true;
  }
}
