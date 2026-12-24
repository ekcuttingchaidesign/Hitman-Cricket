import { describe, expect, it } from 'vitest';
import { Vector3 } from 'three';
import { Bowler, DEATH_ACTION_V2, EXPRESS_ACTION_V3, LEFT_ARM_ACTION, SEAM_ACTION, SLING_ACTION_V2, SPIN_ACTION_V3, SPIN_ACTION_V4 } from '../src/entities/Bowler';
import { Cricketer, standPose } from '../src/entities/Cricketer';
import type { ConnectedTrousers } from '../src/entities/ConnectedTrousers';

const cloth = (figure: Cricketer) => {
  figure.drape();
  return (figure as unknown as { garments: { trousers: ConnectedTrousers } }).garments.trousers.mesh.geometry.getAttribute('position');
};
/** One column down a leg, from the jersey's hem: `ConnectedTrousers`' own layout. */
const down = (p: ReturnType<typeof cloth>, leg: number, column: number, waist: number) => [
  waist, 24 + waist, ...[0, 1, 2, 3, 4, 5, 6].map(row => 51 + leg * 320 + row * 16 + column),
].map(id => new Vector3().fromBufferAttribute(p, id));
const bends = (line: Vector3[]) => line.slice(2).map((v, i) => v.clone().sub(line[i + 1]).angleTo(line[i + 1].clone().sub(line[i])) * 180 / Math.PI);

describe('The trousers below the belt', () => {
  it('fall from the belt to the thigh with no ledge or fold, front, back and sides', () => {
    const man = new Cricketer(undefined, { connected: true }); man.apply(standPose(man.root));
    const p = cloth(man);
    // Leg one's columns run from the front round its outside to the back.
    for (const [column, waist] of [[0, 0], [3, 21], [6, 18], [9, 15], [12, 12]]) {
      const line = down(p, 0, column, waist);
      // At the belt, where a ledge of up to 46 degrees stood; and all the way
      // down, but for the middle, where the legs part and the cloth goes under him.
      expect(bends(line)[0]).toBeLessThan(13);
      expect(Math.max(...bends(line))).toBeLessThan(column % 12 ? 20 : 32);
      for (let i = 1; i < line.length; i++) expect(line[i].y).toBeLessThan(line[i - 1].y);
    }
  });

  it('keep a raised thigh as thick at the hip as along it, with no pinch', () => {
    for (const style of [LEFT_ARM_ACTION, SEAM_ACTION, SLING_ACTION_V2, SPIN_ACTION_V3, SPIN_ACTION_V4, DEATH_ACTION_V2, EXPRESS_ACTION_V3]) {
      const b = new Bowler(); b.action(style);
      for (let ms = 0; ms <= 1500; ms += 20) {
        b.animate(ms);
        const p = cloth(b.figure);
        for (const leg of [0, 1]) for (const row of [2, 3, 4, 5, 6]) {
          // Across the ring, the narrowest way through it.
          const at = (i: number) => new Vector3().fromBufferAttribute(p, 51 + leg * 320 + (row - 1) * 16 + i);
          const across = [0, 2, 4, 6].map(i => at(i).distanceTo(at(i + 8)));
          expect(Math.min(...across)).toBeGreaterThan(.13);
        }
      }
    }
  });
});
