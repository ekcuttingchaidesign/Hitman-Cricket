import * as THREE from 'three';

/**
 * How much of the sky each part of the stands sees, worked out once as a
 * ground is built and kept in its vertices: under a deck, at the back of a
 * step and behind a wall it is darker. The lights know nothing of what stands
 * in their way out there (the stands are past the edge of the shadow map), so
 * a stand was as bright under its roof as in front of it, and read as flat.
 * It costs nothing a frame.
 *
 * What is in the way is kept as a grid of cells, not as triangles: looking
 * along a ray is then a few array reads, and a whole ground is a few tens of
 * milliseconds.
 */
/** A cell's side, how far a ray looks, and how far off the surface it starts, in metres. */
const CELL = .4, REACH = 4.8, OFF = .5;
/** The box the stands stand in, the middle of the ground at z = 10. */
const HALF = 60, TOP = 18, CENTRE_Z = 10;
/** Past this far from the middle there are only trees and towers, in the open and left as they are. */
const STANDS = 52;
const N = Math.ceil(HALF * 2 / CELL), H = Math.ceil(TOP / CELL);
/** The darkest anything is drawn, and how much of the shade is kept: a corner is in shade, not in a hole. */
export const SHADE = { least: .48, strength: .75 } as const;
/** The rays: spread evenly over a sphere, those on a surface's own side used. */
const RAYS = Array.from({ length: 20 }, (_, i) => {
  const y = 1 - (i + .5) / 20 * 2, r = Math.sqrt(1 - y * y), a = i * Math.PI * (3 - Math.sqrt(5));
  return [Math.cos(a) * r, y, Math.sin(a) * r] as const;
});

export class Shade {
  private cells = new Uint8Array(N * N * H);
  private fill(x: number, y: number, z: number) {
    const i = Math.floor((x + HALF) / CELL), j = Math.floor(y / CELL), k = Math.floor((z - CENTRE_Z + HALF) / CELL);
    if (i >= 0 && j >= 0 && k >= 0 && i < N && j < H && k < N) this.cells[(j * N + k) * N + i] = 1;
  }
  private full(x: number, y: number, z: number) {
    // The ground is under everything.
    if (y < 0) return true;
    const i = Math.floor((x + HALF) / CELL), j = Math.floor(y / CELL), k = Math.floor((z - CENTRE_Z + HALF) / CELL);
    return i >= 0 && k >= 0 && j < H && i < N && k < N && this.cells[(j * N + k) * N + i] === 1;
  }
  /** Puts `geometry` in the way, over every cell its faces go through. */
  add(geometry: THREE.BufferGeometry) {
    const at = geometry.getAttribute('position'), index = geometry.index, count = index ? index.count : at.count;
    const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
    for (let t = 0; t < count; t += 3) {
      a.fromBufferAttribute(at, index ? index.getX(t) : t); b.fromBufferAttribute(at, index ? index.getX(t + 1) : t + 1); c.fromBufferAttribute(at, index ? index.getX(t + 2) : t + 2);
      b.sub(a); c.sub(a);
      const u = Math.max(1, Math.ceil(b.length() / CELL * 1.3)), v = Math.max(1, Math.ceil(c.length() / CELL * 1.3));
      for (let i = 0; i <= u; i++) for (let j = 0; j <= v; j++) {
        const p = i / u, q = j / v;
        if (p + q > 1.001) break;
        this.fill(a.x + b.x * p + c.x * q, a.y + b.y * p + c.y * q, a.z + b.z * p + c.z * q);
      }
    }
  }
  /** How lit a point facing `(nx, ny, nz)` is, from `SHADE.least` to one. */
  at(x: number, y: number, z: number, nx: number, ny: number, nz: number) {
    const ox = x + nx * OFF, oy = y + ny * OFF, oz = z + nz * OFF;
    let open = 0, all = 0;
    for (const [dx, dy, dz] of RAYS) {
      const facing = dx * nx + dy * ny + dz * nz;
      if (facing <= .08) continue;
      all += facing;
      let lit = 1;
      for (let t = CELL; t < REACH; t += CELL) if (this.full(ox + dx * t, oy + dy * t, oz + dz * t)) { lit = t / REACH; break; }
      open += facing * lit;
    }
    return Math.max(SHADE.least, 1 - SHADE.strength * (1 - open / all));
  }
  /** `geometry`'s own shade, into its vertices' colours. */
  bake(geometry: THREE.BufferGeometry) {
    const at = geometry.getAttribute('position'), normal = geometry.getAttribute('normal'), colour = new Float32Array(at.count * 3);
    for (let v = 0; v < at.count; v++) colour.fill(Math.hypot(at.getX(v), at.getZ(v) - CENTRE_Z) > STANDS || at.getY(v) > TOP ? 1 : this.at(at.getX(v), at.getY(v), at.getZ(v), normal.getX(v), normal.getY(v), normal.getZ(v)), v * 3, v * 3 + 3);
    geometry.setAttribute('color', new THREE.BufferAttribute(colour, 3));
  }
}
