import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { homeViewFor } from '../src/scene/homeView';
import { BLAST_FIELD, BLAST_FIELD_WIDE, TEST_FIELD, TEST_FIELD_WIDE } from '../src/scene/field';

/** Where a point lands across the picture, -1 to 1 edge to edge. */
function across(aspect: number, x: number, z: number) {
  const view = homeViewFor(aspect), camera = new THREE.PerspectiveCamera(view.fov, aspect, .1, 500);
  camera.position.set(...view.eye); camera.lookAt(...view.at); camera.updateMatrixWorld();
  return new THREE.Vector3(x, 1, z).project(camera).x;
}

describe("the game's view from behind the bat", () => {
  it('keeps the batter the size he was: no wider than 67 degrees up and down on any phone', () => {
    expect(homeViewFor(16 / 9).fov).toBeCloseTo(50, 6);
    expect(homeViewFor(2).fov).toBeCloseTo(50, 6);
    for (const aspect of [0.56, 9 / 16, 0.5, 402 / 874, 0.45]) expect(homeViewFor(aspect).fov).toBeCloseTo(67, 6);
  });

  it('has mid-on, mid-off, long-on and long-off well inside the picture, in Safari and saved to the home screen', () => {
    // Safari's page under its bars, the desktop column, and the iPhone's whole screen (402 by 874).
    for (const aspect of [0.56, 9 / 16, 0.5, 402 / 874, 0.45]) for (const man of [...BLAST_FIELD, ...TEST_FIELD]) {
      if (!/^(Mid|Long)-o/.test(man.name)) continue;
      expect(Math.abs(across(aspect, man.spot.x, man.spot.z)), `${man.name} at ${aspect}`).toBeLessThan(.88);
    }
  });

  it('spreads the field across a landscape picture and keeps every man in it', () => {
    for (const aspect of [4 / 3, 16 / 10, 16 / 9]) {
      for (const man of [...BLAST_FIELD_WIDE, ...TEST_FIELD_WIDE]) {
        expect(Math.abs(across(aspect, man.spot.x, man.spot.z)), `${man.name} at ${aspect}`).toBeLessThan(.9);
      }
      // Mid-on and mid-off stand further apart across the picture than the phone's field puts them.
      const gap = (field: typeof BLAST_FIELD) => {
        const on = field.find(m => m.name === 'Mid-on')!, off = field.find(m => m.name === 'Mid-off')!;
        return Math.abs(across(aspect, off.spot.x, off.spot.z) - across(aspect, on.spot.x, on.spot.z));
      };
      expect(gap(BLAST_FIELD_WIDE)).toBeGreaterThan(gap(BLAST_FIELD) * 1.4);
      // And the six spread edge to edge: the widest pair at least two thirds of the way out either side.
      const xs = BLAST_FIELD_WIDE.map(m => across(aspect, m.spot.x, m.spot.z));
      expect(Math.max(...xs)).toBeGreaterThan(.66); expect(Math.min(...xs)).toBeLessThan(-.66);
    }
  });
});
