import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/**
 * The people in the stands, cut into sections round the ground so only the
 * ones the camera is looking at are drawn.
 *
 * They were two instanced meshes, bodies and heads, for the whole ring: a
 * phone sees a tenth of it, and all six thousand of them went through the GPU
 * every frame, half of everything it drew. Three.js drops a mesh the camera
 * cannot see, so each section is a mesh of its own, tested against whichever
 * camera is drawing: a replay from midwicket gets the stands behind midwicket
 * on its first frame, and nothing here knows a replay is on.
 */

/** How many sections the ring is cut into: a phone's picture takes in three or four. */
export const SECTORS = 16;
/** How far a body gets out of its seat: the wave stretches him half as tall again and lifts him, and a celebration does too. */
const RISES = 1.6;
const CENTRE_Z = 10;

/** What a celebration moves people through, however they are drawn (`CrowdCelebration`). */
export interface Seating { place(seat: number, matrix: THREE.Matrix4): void; moved(): void }

/** The crowd as it was: two meshes, the whole ring in each. */
export function wholeCrowd(bodies: THREE.InstancedMesh, heads: THREE.InstancedMesh): Seating {
  for (const mesh of [bodies, heads]) mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  return {
    place(seat, matrix) { bodies.setMatrixAt(seat, matrix); heads.setMatrixAt(seat, matrix); },
    moved() { bodies.instanceMatrix.needsUpdate = heads.instanceMatrix.needsUpdate = true; },
  };
}

/** Which section a place on the ground is in, the first one centred straight behind the bowler. */
export function sectorOf(x: number, z: number) {
  const round = Math.atan2(x, z - CENTRE_Z) / (Math.PI * 2);
  return ((Math.round(round * SECTORS) % SECTORS) + SECTORS) % SECTORS;
}

const SKIN = new THREE.Color(0xe0b692);
/** How bright a body is at the seat and at the shoulders: the row in front and his own lap keep the light off the one, and the other catches it. */
const LAP = .62, SHOULDERS = 1.14;

/**
 * One spectator, body and head in one geometry so a section is one draw. The
 * shirt is the seat's own colour and the head is not: `shirt` says which.
 * Welded, since the faces are shaded flat whatever their corners share.
 */
function spectator() {
  const body = new THREE.CylinderGeometry(.23, .27, .43, 6).scale(1, 1, .78);
  // Seated, nobody's underside is ever seen: the last group is the bottom cap.
  const sides = body.groups[2].start, index = Array.from(body.index!.array).slice(0, sides);
  body.setIndex(index); body.clearGroups();
  const head = new THREE.IcosahedronGeometry(.15, 0).translate(0, .32, 0);
  const parts = [body, head].map((geometry, i) => {
    const flat = geometry.index ? geometry.toNonIndexed() : geometry;
    // The faces are shaded flat whatever their corners' normals, so the corners are joined up again after.
    flat.deleteAttribute('uv'); flat.deleteAttribute('normal');
    const at = flat.getAttribute('position'), colour = new Float32Array(at.count * 3), shirt = new Float32Array(at.count).fill(i === 0 ? 1 : 0);
    for (let v = 0; v < at.count; v++) {
      const up = THREE.MathUtils.clamp((at.getY(v) + .215) / .43, 0, 1), shade = i === 0 ? THREE.MathUtils.lerp(LAP, SHOULDERS, up) : 1;
      (i === 0 ? new THREE.Color(shade, shade, shade) : SKIN).toArray(colour, v * 3);
    }
    flat.setAttribute('color', new THREE.BufferAttribute(colour, 3)); flat.setAttribute('shirt', new THREE.BufferAttribute(shirt, 1));
    return flat;
  });
  const joined = mergeGeometries(parts), whole = mergeVertices(joined);
  whole.computeVertexNormals(); joined.dispose();
  [body, head, ...parts].forEach(g => g.dispose());
  return whole;
}

/** The shirt takes the seat's colour and the head keeps its own; both take the shade of where the seat is, a head the less, being up out of it. */
function dressed(material: THREE.MeshStandardMaterial) {
  const before = material.onBeforeCompile, key = material.customProgramCacheKey.bind(material);
  material.onBeforeCompile = (shader, renderer) => {
    before.call(material, shader, renderer);
    shader.vertexShader = `attribute float shirt;\nattribute float seatShade;\n${shader.vertexShader.replace('#include <color_vertex>',
      'vColor = color * mix(vec3(1.0), instanceColor, shirt) * mix(1.0, seatShade, .5 + .5 * shirt);')}`;
  };
  material.customProgramCacheKey = () => `${key()}|seated`;
  return material;
}

/**
 * Everybody in `seats`, in their `colours`, each darkened by `shades` (nought
 * to one, how much of the sky their seat sees). `material` is the caller's,
 * so a crowd that moves (`crowdLife.ts`) has its movement in it already.
 */
export function sectionedCrowd(world: THREE.Object3D, seats: readonly THREE.Matrix4[], colours: readonly number[], shades: Float32Array, material: THREE.MeshStandardMaterial): Seating {
  const geometry = spectator(), sections = Array.from({ length: SECTORS }, () => [] as number[]);
  seats.forEach((seat, i) => sections[sectorOf(seat.elements[12], seat.elements[14])].push(i));
  dressed(material);
  // Where each seat is: which mesh, and which of the people in it.
  const mesh: THREE.InstancedMesh[] = new Array(seats.length), slot = new Uint32Array(seats.length), touched = new Set<THREE.InstancedMesh>();
  const colour = new THREE.Color();
  sections.forEach((people, sector) => {
    if (!people.length) return;
    // The people of a section share one body: only the shade is the section's own.
    const body = new THREE.BufferGeometry();
    body.setIndex(geometry.index);
    for (const name of Object.keys(geometry.attributes)) body.setAttribute(name, geometry.attributes[name]);
    body.setAttribute('seatShade', new THREE.InstancedBufferAttribute(Float32Array.from(people, i => shades[i]), 1));
    const crowd = new THREE.InstancedMesh(body, material, people.length);
    crowd.name = `Crowd ${sector}`;
    crowd.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    people.forEach((i, n) => { crowd.setMatrixAt(n, seats[i]); crowd.setColorAt(n, colour.setHex(colours[i])); mesh[i] = crowd; slot[i] = n; });
    crowd.computeBoundingSphere(); crowd.boundingSphere!.radius += RISES;
    // Drawn once wherever the camera looks, so its buffers are on the GPU
    // before a replay turns to it, and from then on only when it is seen.
    crowd.frustumCulled = false;
    crowd.onAfterRender = () => { crowd.frustumCulled = true; crowd.onAfterRender = () => {}; };
    world.add(crowd);
  });
  return {
    place(seat, matrix) { mesh[seat].setMatrixAt(slot[seat], matrix); touched.add(mesh[seat]); },
    // Only the stands somebody got up in go to the GPU again.
    moved() { for (const one of touched) one.instanceMatrix.needsUpdate = true; touched.clear(); },
  };
}
