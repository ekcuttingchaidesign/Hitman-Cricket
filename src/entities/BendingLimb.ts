import * as THREE from 'three';

/**
 * Where a shirt's short sleeve ends, as a share of the arm from the shoulder:
 * most of the way down the upper arm, clear of the elbow. The jersey switches
 * from shirt to skin at the same ring, so the two always agree.
 */
export const SLEEVE_HEM = 8;

/** One continuous surface over an existing two-segment IK chain.
 * Reuses buffers and vectors; bends the surface without visible joint balls.
 */
export class BendingLimb {
  readonly mesh: THREE.Mesh;
  private readonly rows = 20;
  private readonly first = new THREE.Vector3();
  private readonly second = new THREE.Vector3();
  private readonly binormal = new THREE.Vector3();
  private readonly tangent = new THREE.Vector3();
  private readonly across = new THREE.Vector3();
  private readonly point = new THREE.Vector3();
  private readonly angles: [number, number][];
  /** Where it was last aimed, kept until it is drawn: see `aim`. */
  private readonly aimed = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  private readonly facing = new THREE.Vector3();
  private faced = false;
  private readonly profile: number[][];

  /**
   * `sleeved`: an arm in a short sleeve. The sleeve keeps its own width down to
   * the hem and stands a little proud of the arm there, which then carries on
   * at the arm's own width: a hem, rather than one tube that thins from the
   * shoulder to the wrist and puts the shirt's edge across the elbow.
   */
  constructor(material: THREE.Material | THREE.Material[], private radii: [number, number, number], private readonly sides = 16,
    private readonly tailored = false, private readonly sleeved = false) {
    this.profile = [[0, radii[0]], [.15, radii[0] + .003], [.5, radii[1]], [.70, radii[1] + .003], [1, radii[2]]];
    const geometry = new THREE.BufferGeometry(), count = (this.rows + 1) * (this.sides + 1);
    geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(count * 3), 3).setUsage(THREE.DynamicDrawUsage));
    geometry.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(count * 3), 3).setUsage(THREE.DynamicDrawUsage));
    const uv = new Float32Array(count * 2);
    for (let row = 0; row <= this.rows; row++) for (let i = 0; i <= this.sides; i++) {
      const n = (row * (this.sides + 1) + i) * 2; uv[n] = i / this.sides; uv[n + 1] = row / this.rows;
    }
    geometry.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    const indices: number[] = [];
    for (let j = 0; j < this.rows; j++) for (let i = 0; i < this.sides; i++) {
      const a = j * (this.sides + 1) + i, b = a + this.sides + 1;
      indices.push(a, a + 1, b, a + 1, b + 1, b);
    }
    geometry.setIndex(indices);
    if (Array.isArray(material)) {
      const seam = (SLEEVE_HEM + 1) * this.sides * 6;
      geometry.addGroup(0, seam, 0); geometry.addGroup(seam, indices.length - seam, 1);
    }
    this.angles = Array.from({ length: this.sides + 1 }, (_, i) => [Math.cos(i / this.sides * Math.PI * 2), Math.sin(i / this.sides * Math.PI * 2)]);
    this.mesh = new THREE.Mesh(geometry, material);
    this.mesh.name = 'Continuous bending limb';
    this.mesh.castShadow = this.mesh.receiveShadow = true;
    geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 1, 0), 3);
  }

  /**
   * Note where the limb runs without bending the surface yet. The pose can be
   * set many times between frames — the tests set it thousands of times and
   * draw nothing — so the surface is built once, by `draw`, when it is wanted.
   */
  aim(a: THREE.Vector3, joint: THREE.Vector3, b: THREE.Vector3, reference?: THREE.Vector3) {
    this.aimed[0].copy(a); this.aimed[1].copy(joint); this.aimed[2].copy(b);
    this.faced = !!reference; if (reference) this.facing.copy(reference);
  }
  /** The surface, bent to where it was last aimed. */
  draw(roundJoint = false) { this.update(this.aimed[0], this.aimed[1], this.aimed[2], this.faced ? this.facing : undefined, roundJoint); }

  update(a: THREE.Vector3, joint: THREE.Vector3, b: THREE.Vector3, reference?: THREE.Vector3, roundJoint = false) {
    const u = this.first.subVectors(joint, a), v = this.second.subVectors(b, joint);
    const l1 = u.length(), l2 = v.length(), length = l1 + l2;
    u.multiplyScalar(1 / Math.max(l1, .00001)); v.multiplyScalar(1 / Math.max(l2, .00001));
    // Tight elbow bends need a circular arc wider than the sleeve opening.
    // The tangent points are radius * tan(angle / 2) from the IK joint.
    const angle = roundJoint ? u.angleTo(v) : 0;
    const halfTan = Math.tan(angle / 2);
    const bend = roundJoint ? Math.min(l1, l2, Math.max(.06, .078 * halfTan)) : Math.min(.085, l1 * .3, l2 * .3);
    const radiusOfBend = angle > .001 ? bend / halfTan : 0;
    this.binormal.crossVectors(u, reference ?? v);
    if (this.binormal.lengthSq() < .0001) {
      this.binormal.set(0, 0, 1).cross(u);
      if (this.binormal.lengthSq() < .0001) this.binormal.set(1, 0, 0).cross(u);
    }
    this.binormal.normalize();
    const positions = this.mesh.geometry.getAttribute('position'), normals = this.mesh.geometry.getAttribute('normal');
    // Written straight into the arrays: this runs for every limb of every
    // figure on every frame, and the attribute and vector helpers were most
    // of what it cost.
    const p = positions.array as Float32Array, n = normals.array as Float32Array;
    const b0x = this.binormal.x, b0y = this.binormal.y, b0z = this.binormal.z;
    for (let row = 0; row <= this.rows; row++) {
      const t = row / this.rows, d = t * length;
      if (d < l1 - bend) {
        this.point.copy(a).addScaledVector(u, d); this.tangent.copy(u);
      } else if (d > l1 + bend) {
        this.point.copy(joint).addScaledVector(v, d - l1); this.tangent.copy(v);
      } else {
        const f = (d - l1 + bend) / Math.max(2 * bend, .00001);
        if (radiusOfBend) {
          const c = Math.cos(f * angle), s = Math.sin(f * angle);
          const inward = this.across.copy(v).addScaledVector(u, -u.dot(v)).normalize();
          this.point.copy(joint).addScaledVector(u, radiusOfBend * s - bend).addScaledVector(inward, radiusOfBend * (1 - c));
          this.tangent.copy(u).multiplyScalar(c).addScaledVector(inward, s);
        } else {
          this.point.copy(joint).addScaledVector(u, -bend * (1 - f) ** 2).addScaledVector(v, bend * f * f);
          this.tangent.copy(u).multiplyScalar(1 - f).addScaledVector(v, f).normalize();
        }
      }
      // Each ring square to its own stretch of the limb. The binormal is square
      // to the upper segment only; laid across a lower segment that bends out
      // of that plane, the ring stood at a slant and the forearm came out flat.
      const along = b0x * this.tangent.x + b0y * this.tangent.y + b0z * this.tangent.z;
      let bx = b0x - along * this.tangent.x, by = b0y - along * this.tangent.y, bz = b0z - along * this.tangent.z;
      if (roundJoint) {
        // Rotate the rings through the bend. Projection alone can flip the seam
        // when the forearm points along the upper arm's binormal.
        const shift = along / Math.max(1e-6, 1 + u.dot(this.tangent));
        bx = b0x - shift * (u.x + this.tangent.x);
        by = b0y - shift * (u.y + this.tangent.y);
        bz = b0z - shift * (u.z + this.tangent.z);
      }
      const bl = Math.sqrt(bx * bx + by * by + bz * bz) || 1; bx /= bl; by /= bl; bz /= bl;
      this.across.set(by * this.tangent.z - bz * this.tangent.y, bz * this.tangent.x - bx * this.tangent.z, bx * this.tangent.y - by * this.tangent.x).normalize();
      let radius = t < .5 ? THREE.MathUtils.lerp(this.radii[0], this.radii[1], t * 2)
        : THREE.MathUtils.lerp(this.radii[1], this.radii[2], (t - .5) * 2);
      let slope = 2 * (t < .5 ? this.radii[1] - this.radii[0] : this.radii[2] - this.radii[1]);
      if (this.tailored) {
        // Smooth thigh, knee and calf sections keep the knee shaped without
        // a sharp change of slope or a separate spherical joint.
        const k = t < .15 ? 0 : t < .5 ? 1 : t < .7 ? 2 : 3;
        const [from, r0] = this.profile[k], [to, r1] = this.profile[k + 1];
        const u = (t - from) / (to - from), eased = u * u * (3 - 2 * u);
        radius = r0 + (r1 - r0) * eased;
        slope = (r1 - r0) * 6 * u * (1 - u) / (to - from);
      }
      if (this.sleeved) {
        // To the hem the sleeve, its opening a touch wider than the arm under it;
        // from the next ring on, the bare arm, tapering from the elbow to the wrist.
        const hem = SLEEVE_HEM / this.rows, opening = this.radii[1] * 1.12, arm = this.radii[1] * .84;
        if (t <= hem + 1e-6) { radius = THREE.MathUtils.lerp(this.radii[0], opening, t / hem); slope = (opening - this.radii[0]) / hem; }
        else { const u = (t - hem) / (1 - hem); radius = THREE.MathUtils.lerp(arm, this.radii[2], u); slope = (this.radii[2] - arm) / (1 - hem); }
      }
      slope /= Math.max(length, .00001);
      const { x: px, y: py, z: pz } = this.point, { x: ax, y: ay, z: az } = this.across;
      const tx = -slope * this.tangent.x, ty = -slope * this.tangent.y, tz = -slope * this.tangent.z;
      for (let i = 0; i <= this.sides; i++) {
        const [c, s] = this.angles[i], at = (row * (this.sides + 1) + i) * 3;
        const rx = ax * c + bx * s, ry = ay * c + by * s, rz = az * c + bz * s;
        p[at] = px + rx * radius; p[at + 1] = py + ry * radius; p[at + 2] = pz + rz * radius;
        const nx = rx + tx, ny = ry + ty, nz = rz + tz, inverse = 1 / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1);
        n[at] = nx * inverse; n[at + 1] = ny * inverse; n[at + 2] = nz * inverse;
      }
    }
    positions.needsUpdate = normals.needsUpdate = true;
  }
}
