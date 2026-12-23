import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { SECTORS, sectorOf } from '../src/scene/crowd';
import { buildGround } from '../src/scene/grounds';
import { SHADE, Shade } from '../src/scene/shade';
import { paintless } from './paintless';

const GROUNDS = ['stadium', 'pavilion', 'canopy', 'arena'] as const;
const built = (name: typeof GROUNDS[number], fine: boolean) => {
  paintless();
  const world = new THREE.Group(), lights = buildGround(name, world, { rich: true, fine })!;
  const crowd: THREE.InstancedMesh[] = [], scenery: THREE.Mesh[] = [];
  world.traverse(o => { if (o instanceof THREE.InstancedMesh) crowd.push(o); else if (o instanceof THREE.Mesh) scenery.push(o); });
  world.updateMatrixWorld(true);
  return { world, lights, crowd, scenery };
};
const places = (meshes: THREE.InstancedMesh[]) => {
  const all: string[] = [], m = new THREE.Matrix4();
  for (const mesh of meshes) for (let i = 0; i < mesh.count; i++) { mesh.getMatrixAt(i, m); all.push([m.elements[12], m.elements[13], m.elements[14]].map(n => n.toFixed(2)).join()); }
  return all.sort();
};

describe('the crowd in sections', () => {
  it.each(GROUNDS)('seats exactly who was there before, at the %s', name => {
    const before = built(name, false), now = built(name, true);
    expect(now.crowd.length).toBeLessThanOrEqual(SECTORS);
    expect(places(now.crowd)).toEqual(places([before.crowd[0]]));
  });

  it('leaves out nobody a camera can see, up on their feet or not, wherever it looks from', () => {
    const { crowd } = built('stadium', true), frustum = new THREE.Frustum(), at = new THREE.Vector3(), m = new THREE.Matrix4();
    let left = 0, looked = 0;
    for (const [x, y, z] of [[0, 2.9, -5], [0, 9, 30], [16, 2, 0], [-16, 2, 12], [0, 14, -20]]) for (let a = 0; a < Math.PI * 2; a += .4) for (const fov of [20, 67]) {
      const camera = new THREE.PerspectiveCamera(fov, .46, .1, 180);
      camera.position.set(x, y, z); camera.lookAt(x + Math.sin(a) * 10, y + 1, z + Math.cos(a) * 10); camera.updateMatrixWorld();
      frustum.setFromProjectionMatrix(m.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
      const m2 = new THREE.Matrix4();
      for (const mesh of crowd) {
        // The first frame draws every one, so its buffers are there; after it the sphere decides.
        const drawn = frustum.intersectsSphere(mesh.boundingSphere!);
        if (drawn) { looked++; continue; }
        for (let i = 0; i < mesh.count; i++) {
          mesh.getMatrixAt(i, m2); at.setFromMatrixPosition(m2);
          for (const up of [0, .5, 1.5]) if (frustum.containsPoint(at.clone().setY(at.y + up))) left++;
        }
      }
    }
    expect(left).toBe(0);
    expect(looked).toBeGreaterThan(0);
  });

  it('draws every section once, wherever the camera looks, and then only what it sees', () => {
    const { crowd } = built('canopy', true);
    for (const mesh of crowd) {
      expect(mesh.frustumCulled).toBe(false);
      (mesh.onAfterRender as () => void)();
      expect(mesh.frustumCulled).toBe(true);
    }
  });

  it('sends only the stands that got up to the GPU again, and sits them back where they were', () => {
    const { crowd, lights } = built('stadium', true), before = places(crowd);
    const sent = crowd.map(mesh => mesh.instanceMatrix.version);
    const cheer = lights.createCrowd!(false);
    cheer.trigger('hit-six', 1000); cheer.update(1800);
    const up = crowd.filter((mesh, i) => mesh.instanceMatrix.version > sent[i]);
    expect(up.length).toBeGreaterThan(0);
    expect(up.length).toBeLessThanOrEqual(SECTORS / 2);
    expect(places(crowd)).not.toEqual(before);
    cheer.reset();
    expect(places(crowd)).toEqual(before);
  });

  it('centres a section straight behind the bowler', () => {
    expect(sectorOf(0, 49)).toBe(0);
    expect(sectorOf(3, 49)).toBe(0);
    expect(sectorOf(-3, 49)).toBe(0);
    expect(sectorOf(0, -30)).toBe(SECTORS / 2);
  });
});

describe('the shade in the stands', () => {
  it('is none in the open, and more the further under something', () => {
    const shade = new Shade(), deck = new THREE.BoxGeometry(12, .3, 5).translate(0, 4, 30);
    shade.add(deck);
    const open = shade.at(0, 1, 10, 0, 1, 0), edge = shade.at(0, 2, 27.6, 0, 1, 0), under = shade.at(0, 2, 30, 0, 1, 0);
    expect(open).toBe(1);
    expect(edge).toBeLessThan(open);
    expect(under).toBeLessThan(edge);
    expect(under).toBeGreaterThanOrEqual(SHADE.least);
  });

  it('darkens the back rows under a roof and not the front ones', () => {
    const { crowd } = built('stadium', true), m = new THREE.Matrix4(), rows = { front: [] as number[], back: [] as number[] };
    const shades = crowd[0].geometry.getAttribute('seatShade');
    for (let i = 0; i < crowd[0].count; i++) {
      crowd[0].getMatrixAt(i, m);
      const y = m.elements[13];
      if (y > 5.3 && y < 5.7) rows.front.push(shades.getX(i)); else if (y > 7.4) rows.back.push(shades.getX(i));
    }
    const mean = (all: number[]) => all.reduce((a, b) => a + b, 0) / all.length;
    expect(mean(rows.front)).toBeGreaterThan(.88);
    expect(mean(rows.back)).toBeLessThan(.7);
  });

  it('leaves the lamps and the lit ceilings as bright as they say', () => {
    const { lights } = built('canopy', true);
    for (const material of [lights.lamps, ...lights.warm!]) expect(material.vertexColors).toBe(false);
  });

  it('costs no more draws than the ground did', () => {
    for (const name of GROUNDS) expect(built(name, true).scenery.length).toBe(built(name, false).scenery.length);
  });
});
