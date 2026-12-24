import { describe, expect, it } from 'vitest';
import { Vector3 } from 'three';
import { Bowler, DEATH_ACTION, DEATH_ACTION_V2, EXPRESS_ACTION, EXPRESS_ACTION_V3, LEFT_ARM_ACTION, PACE_ACTION, SEAM_ACTION, SLING_ACTION_V2, SPIN_ACTION_V2, SPIN_ACTION_V3, SPIN_ACTION_V4 } from '../src/entities/Bowler';
import { GAME } from '../src/config/gameplay';

/** A bent arm that straightens as the ball goes is a throw: fifteen degrees of it is the law's limit. */
describe('Every bowler\'s arm', () => {
  for (const [name, style, i, spin] of [
    ['fast v1', SEAM_ACTION, 1, false], ['fast v2', LEFT_ARM_ACTION, 0, false], ['sling v1', EXPRESS_ACTION, 1, false], ['sling v2', SLING_ACTION_V2, 1, false], ['express v3', EXPRESS_ACTION_V3, 1, false],
    ['death', DEATH_ACTION, 1, false], ['death v2', DEATH_ACTION_V2, 1, false], ['spin v1', PACE_ACTION, 1, true], ['spin v2', SPIN_ACTION_V2, 1, true], ['spin v3', SPIN_ACTION_V3, 1, true], ['spin v4', SPIN_ACTION_V4, 1, true],
  ] as const) it(`${name}: is straight from below the shoulder to the release, and never straightens into it`, () => {
    const b = new Bowler(); b.spinner(spin); b.action(style);
    let least = 180, most = 0, below = false;
    for (let ms = GAME.runupMs; ms >= 600; ms -= 2) {
      b.animate(ms);
      const p = b.figure.inspect(), v = (k: 'shoulders' | 'elbows' | 'hands') => new Vector3(...p[k][i]);
      const elbow = v('elbows'), angle = v('shoulders').sub(elbow).angleTo(v('hands').sub(elbow)) * 180 / Math.PI;
      least = Math.min(least, angle); most = Math.max(most, angle);
      if (v('hands').y < v('shoulders').y - .1) { below = true; break; }
    }
    expect(below).toBe(true);
    expect(least).toBeGreaterThan(160);
    expect(most - least).toBeLessThan(5);
  });
});
