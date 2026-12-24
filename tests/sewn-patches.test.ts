import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { jerseyGeometry, sewnPatch } from '../src/entities/garment';

describe('The placket, badge and number', () => {
  it('lie on the round of the shirt, nowhere standing off it or sinking in', () => {
    const shirt = new THREE.Mesh(jerseyGeometry(16, 24), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }));
    const ray = new THREE.Raycaster();
    for (const [x, y, w, h, side] of [[0, .105, .024, .06, 1], [0, .112, .017, .045, 1], [-.087, .015, .035, .043, 1], [-.055, -.04, .028, .125, -1], [.055, -.04, .028, .125, -1]] as const) {
      const p = sewnPatch(x, y, w, h, side).getAttribute('position'), index = sewnPatch(x, y, w, h, side).index!;
      const at = new THREE.Vector3(), corner = new THREE.Vector3(); let stands = 0, sinks = 0;
      const off = (v: THREE.Vector3) => {
        ray.set(new THREE.Vector3(v.x, v.y, side), new THREE.Vector3(0, 0, -side));
        return (v.z - ray.intersectObject(shirt)[0].point.z) * side;
      };
      for (let i = 0; i < p.count; i++) stands = Math.max(stands, off(at.fromBufferAttribute(p, i)));
      // Between its points too, but for the hem that is turned under.
      for (let i = 0; i < index.count; i += 3) {
        at.set(0, 0, 0); let hem = false;
        for (let k = 0; k < 3; k++) { corner.fromBufferAttribute(p, index.getX(i + k)); hem ||= off(corner) < 0; at.addScaledVector(corner, 1 / 3); }
        if (!hem) sinks = Math.min(sinks, off(at) - .001);
      }
      // The boxes stood 17 mm clear at the placket's top.
      expect(stands).toBeLessThan(.0055);
      expect(sinks).toBeGreaterThan(-.001);
    }
  });
});
