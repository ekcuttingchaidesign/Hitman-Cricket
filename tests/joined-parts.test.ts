import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { Cricketer, KIT, keepingPose } from '../src/entities/Cricketer';
import { partsMaterial } from '../src/entities/joinedParts';

const dressed = (join: boolean, prepare: (man: Cricketer) => void = () => {}) => {
  const man = new Cricketer(KIT, { connected: true }); prepare(man); if (join) man.join();
  return man;
};
const joinedOf = (man: Cricketer) => man.root.getObjectByName('Joined parts') as THREE.SkinnedMesh;
const calls = (man: Cricketer) => { let n = 0; man.root.traverseVisible(o => { if (o instanceof THREE.Mesh) n += Array.isArray(o.material) ? o.material.length : 1; }); return n; };
/** The box round the parts that are neither clothes nor rig, as they are drawn. */
const box = (man: Cricketer) => {
  man.root.updateMatrixWorld(true);
  const all = new THREE.Box3(), at = new THREE.Vector3(), joined = joinedOf(man);
  joined?.skeleton.update();
  man.root.traverseVisible(o => {
    if (!(o instanceof THREE.Mesh) || Array.isArray(o.material) || o.userData.role === 'trousers') return;
    for (let v = 0; v < o.geometry.getAttribute('position').count; v++) all.expandByPoint(o.localToWorld((o as THREE.Mesh).getVertexPosition(v, at)));
  });
  return all;
};

describe('a figure\'s small parts, joined', () => {
  it('takes a fielder from fifteen draws to four', () => {
    expect(calls(dressed(false))).toBeGreaterThanOrEqual(15);
    expect(calls(dressed(true))).toBeLessThanOrEqual(4);
  });

  it.each([['a fielder', () => {}], ['the bowler', (m: Cricketer) => m.bareHead()], ['the keeper', (m: Cricketer) => m.keep()]] as const)('keeps every part of %s where the rig puts it', (_, prepare) => {
    const plain = dressed(false, prepare), joined = dressed(true, prepare);
    for (const pose of [(m: Cricketer) => m.apply(m.stand()), (m: Cricketer) => m.catchAt(1), (m: Cricketer) => m.apply(keepingPose(m.root))]) {
      pose(plain); pose(joined);
      const a = box(plain), b = box(joined);
      for (const end of ['min', 'max'] as const) expect(a[end].distanceTo(b[end])).toBeLessThan(.002);
      // And inside the sphere the camera's edge is judged by.
      const sphere = joinedOf(joined).boundingSphere!;
      expect(b.clone().expandByScalar(-.02).getBoundingSphere(new THREE.Sphere()).radius).toBeLessThan(sphere.radius);
      for (const corner of [b.min, b.max]) expect(Math.abs(corner.y - sphere.center.y)).toBeLessThan(sphere.radius);
    }
  });

  it('is repainted by a change of kit in a buffer of its own, the sole left dark', () => {
    const man = dressed(true), mesh = joinedOf(man), before = mesh.geometry.getAttribute('color');
    const seen = () => { const c = mesh.geometry.getAttribute('color'), out = new Set<number>(); for (let v = 0; v < c.count; v++) out.add(new THREE.Color(c.getX(v), c.getY(v), c.getZ(v)).getHex()); return out; };
    man.dress({ ...KIT, cap: 0x123456, shoe: 0x992222 });
    expect(mesh.geometry.getAttribute('color')).not.toBe(before);
    expect(seen().has(0x123456)).toBe(true);
    expect(seen().has(0x992222)).toBe(true);
    expect(seen().has(KIT.cap)).toBe(KIT.cap === KIT.shirt);
    expect(seen().has(0x3d4046)).toBe(true);
  });

  it('greys in a batter\'s moment only where the material a part stands for would', () => {
    const man = dressed(true), stands = joinedOf(man).userData.standsFor as THREE.MeshStandardMaterial[];
    const greyed = () => {
      const { color, finish } = joinedOf(man).geometry.attributes, out = new Map<number, number>();
      for (let v = 0; v < color.count; v++) out.set(new THREE.Color(color.getX(v), color.getY(v), color.getZ(v)).getHex(), finish.getY(v));
      return out;
    };
    // As the scene does it once it is built, on the kit he was built in.
    for (const material of stands) material.userData.mutable = true;
    man.repaint();
    expect(greyed().get(KIT.skin)).toBe(1);
    expect(greyed().get(KIT.cap)).toBe(1);
    // And a kit made fresh for an innings keeps its colours, his skin going as it did.
    man.dress({ ...KIT, cap: 0x13579b, shoe: 0x2468ac });
    expect(greyed().get(0x13579b)).toBe(0);
    expect(greyed().get(0x2468ac)).toBe(0);
    expect(greyed().get(KIT.skin)).toBe(1);
    for (const material of stands) delete material.userData.mutable;
  });

  it('is one material for every man, which greys itself', () => {
    expect(joinedOf(dressed(true)).material).toBe(partsMaterial());
    expect(joinedOf(dressed(true, m => m.keep())).material).toBe(partsMaterial());
    expect(partsMaterial().userData.mutable).toBe(true);
  });

  it('leaves the plain figure as it is', () => {
    const man = new Cricketer(KIT); man.join();
    expect(joinedOf(man)).toBeUndefined();
  });
});
