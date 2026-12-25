import { describe, expect, it } from 'vitest';
import { Vector3 } from 'three';
import { Batter, STRAIGHT_V2_MEETS_AT, STROKE_CONTACT_MS, STROKE_DURATION_MS } from '../src/entities/Batter';
import { GAME } from '../src/config/gameplay';

describe('the straight drive, version two, at a low ball', () => {
  it('keeps the toe out of the turf and meets the ball on the flat of the blade', () => {
    for (const y of [.10, .14, .37]) for (const x of [-.17, 0, .17]) {
      const where = `x=${x} y=${y}`, z = GAME.contactZ + STRAIGHT_V2_MEETS_AT;
      const batter = new Batter(); batter.prepare(1); batter.update(0);
      batter.swing('STRAIGHT', 0, x, y, z, false, false, false, false, 3);
      let last = batter.inspect();
      for (let t = 2; t <= STROKE_DURATION_MS; t += 2) {
        batter.update(t); const p = batter.inspect();
        expect(p.bladeTip[1], `${where} toe @${t}`).toBeGreaterThan(.02);
        for (const i of [0, 1]) {
          expect(new Vector3(...p.elbows[i]).distanceTo(new Vector3(...last.elbows[i])), `${where} elbow @${t}`).toBeLessThan(.032);
          expect(p.armLengths[i][1], where).toBeLessThan(.345); expect(p.legLengths[i][1], where).toBeLessThan(.445);
        }
        last = p;
      }
      batter.update(STROKE_CONTACT_MS); batter.root.updateMatrixWorld(true);
      const on = batter.bat.worldToLocal(new Vector3(x, y, z));
      expect(Math.abs(on.x), where).toBeLessThan(.01); expect(on.z, where).toBeGreaterThan(.045); expect(on.z, where).toBeLessThan(.065);
      // Between the toe and the middle.
      expect(on.y, where).toBeLessThan(-.43); expect(on.y, where).toBeGreaterThan(-.80);
    }
  });
});
