import * as THREE from 'three';
import { muted, muting } from '../scene/mute';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/**
 * A figure's small hard parts — his head and cap, his hands, his boots, the
 * trim on his shirt — in one mesh, moved by the rig's own groups as bones.
 *
 * Each was a draw call of its own, and one more in the shadow's: eight a man
 * besides his clothes, and with the men in the field that was over half of
 * every call the game made. Their colours are in their vertices, so every
 * figure on the ground shares the one material.
 */
/** What a part is painted off: the material it would have worn, whose colour, roughness and greying it takes. */
export type Paint = THREE.MeshStandardMaterial;
/** `role` is what it is dressed as, or null for what no kit repaints. */
interface Part { role: string | null; from: number; count: number; own: Paint }

/** How much of its own colour a part glows with: the kits' under the floodlights, nothing by day. */
export const partsGlow = { value: 0 };
let shared: THREE.MeshStandardMaterial | null = null;
export function partsMaterial() {
  if (shared) return shared;
  const material = shared = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 });
  material.onBeforeCompile = shader => {
    shader.uniforms.uPartsGlow = partsGlow; shader.uniforms.uMute = muting;
    shader.vertexShader = `attribute vec2 finish;\nvarying vec2 vFinish;\n${shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvFinish = finish;')}`;
    shader.fragmentShader = `varying vec2 vFinish;\nuniform float uPartsGlow;\n${muted(shader.fragmentShader, 'uMute * vFinish.y')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vFinish.x;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vColor * uPartsGlow;')}`;
  };
  material.customProgramCacheKey = () => 'joined-parts';
  // It greys itself, part by part, where the material the part stands for
  // would have: the men in the field keep a new kit's colours in a batter's
  // moment while their skin goes with the ground.
  material.userData.mutable = true;
  return material;
}

const plain = (material: THREE.Material): material is THREE.MeshStandardMaterial => material instanceof THREE.MeshStandardMaterial
  && !material.map && !material.transparent && !material.metalness && !material.vertexColors;

export class JoinedParts {
  readonly mesh: THREE.SkinnedMesh;
  private parts: Part[] = [];
  /** The meshes that went into it, off the figure now. */
  readonly taken: THREE.Mesh[] = [];
  /** Joins every plain part hung on `groups` as they stand; anything hidden, moving or of a material of its own is left. */
  constructor(root: THREE.Object3D, groups: readonly THREE.Object3D[]) {
    const pieces: THREE.BufferGeometry[] = [];
    let from = 0;
    const inverse = new THREE.Matrix4(), here = new THREE.Matrix4();
    groups.forEach((group, bone) => {
      group.updateMatrixWorld(true); inverse.copy(group.matrixWorld).invert();
      const found: THREE.Mesh[] = [];
      const walk = (object: THREE.Object3D) => {
        if (!object.visible || object.userData.moving) return;
        if (object instanceof THREE.Mesh && !Array.isArray(object.material) && plain(object.material)) found.push(object);
        for (const child of object.children) walk(child);
      };
      for (const child of group.children) walk(child);
      for (const mesh of found) {
        const geometry = (mesh.geometry as THREE.BufferGeometry).clone();
        geometry.clearGroups();
        // Indexed, all of them, or a ball's corners are each worked out six times over: the rounded boxes have none, so theirs counts up.
        if (!geometry.index) geometry.setIndex(Array.from({ length: geometry.getAttribute('position').count }, (_, i) => i));
        for (const name of Object.keys(geometry.attributes)) if (name !== 'position' && name !== 'normal') geometry.deleteAttribute(name);
        geometry.applyMatrix4(here.multiplyMatrices(inverse, mesh.matrixWorld));
        const count = geometry.getAttribute('position').count, index = new Uint16Array(count * 4), weight = new Float32Array(count * 4);
        for (let v = 0; v < count; v++) { index[v * 4] = bone; weight[v * 4] = 1; }
        geometry.setAttribute('skinIndex', new THREE.BufferAttribute(index, 4)); geometry.setAttribute('skinWeight', new THREE.BufferAttribute(weight, 4));
        const material = mesh.material as THREE.MeshStandardMaterial;
        this.parts.push({ role: mesh.userData.role ?? null, from, count, own: material });
        pieces.push(geometry); this.taken.push(mesh); from += count;
      }
    });
    const geometry = mergeGeometries(pieces); pieces.forEach(piece => piece.dispose());
    this.mesh = new THREE.SkinnedMesh(geometry, partsMaterial());
    this.mesh.name = 'Joined parts'; this.mesh.castShadow = this.mesh.receiveShadow = true;
    // Where he is is the rig's to say (`around`), not something to work out from every vertex.
    this.mesh.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, .95, 0), REACH);
    // The groups are the bones, as they stand in the world: nothing to undo.
    this.mesh.bind(new THREE.Skeleton(groups as THREE.Bone[], groups.map(() => new THREE.Matrix4())), new THREE.Matrix4());
    this.mesh.userData.standsFor = [...new Set(this.taken.map(mesh => mesh.material as THREE.Material))];
    for (const mesh of this.taken) mesh.removeFromParent();
    root.add(this.mesh);
    this.paint(() => null);
  }
  /** Where his hips are, in his own frame: everything he has is within reach of them. */
  around(hips: THREE.Vector3) { this.mesh.boundingSphere!.center.copy(hips); }
  /**
   * Every part repainted, `of` saying what a role is painted now. A new
   * buffer, never the old one written over: an update to one already on the
   * GPU was lost on an iPhone, and kept the pads in the guard before.
   */
  paint(of: (role: string) => Paint | null) {
    const old = this.mesh.geometry, geometry = new THREE.BufferGeometry();
    geometry.setIndex(old.index);
    for (const name of Object.keys(old.attributes)) if (name !== 'color' && name !== 'finish') geometry.setAttribute(name, old.attributes[name]);
    const total = old.getAttribute('position').count, colour = new Float32Array(total * 3), finish = new Float32Array(total * 2);
    for (const part of this.parts) {
      const { color, roughness, userData } = (part.role && of(part.role)) || part.own, greys = userData.mutable ? 1 : 0;
      for (let v = part.from; v < part.from + part.count; v++) { color.toArray(colour, v * 3); finish[v * 2] = roughness; finish[v * 2 + 1] = greys; }
    }
    geometry.setAttribute('color', new THREE.BufferAttribute(colour, 3)); geometry.setAttribute('finish', new THREE.BufferAttribute(finish, 2));
    this.mesh.geometry = geometry; old.dispose();
  }
}
/** The furthest any of him is from his hips: an arm at full stretch over his head. */
const REACH = 1.5;
