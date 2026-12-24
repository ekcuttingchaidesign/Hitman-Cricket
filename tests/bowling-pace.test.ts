import { describe, expect, it } from 'vitest';
import { Bowler, DEATH_ACTION_V2, EXPRESS_ACTION_V3, LEFT_ARM_ACTION, PACE_ACTION, SEAM_ACTION, SLING_ACTION_V2, SPIN_ACTION_V3, SPIN_ACTION_V4, type ActionStyle } from '../src/entities/Bowler';
import { seamFlight } from '../src/entities/fastBowling';
import { GAME } from '../src/config/gameplay';
import { MARATHON_PLAN, SUPER10_PLAN, DeliveryGenerator } from '../src/game/DeliveryGenerator';
import { ballPosition, drawnAt } from '../src/game/DeliveryTrajectory';
import { SeededRandom } from '../src/game/SeededRandom';

const QUICKS = { fast: SEAM_ACTION, 'left-armer': LEFT_ARM_ACTION, sling: SLING_ACTION_V2, express: EXPRESS_ACTION_V3, death: DEATH_ACTION_V2 };
const bowling = (style: ActionStyle) => { const b = new Bowler(); b.action(style); return b; };

/** When each boot comes down for the last time before the ball: the back one, then the front. */
function strides(style: ActionStyle) {
  const b = bowling(style), down: number[] = [], was = [true, true];
  for (let t = -b.lead; t < GAME.runupMs; t += 2) {
    b.animate(t);
    b.figure.inspect().feet.forEach((f, i) => { const on = f[1] < .085; if (on && !was[i]) down.push(t); was[i] = on; });
  }
  return down;
}

describe('How quick the fast bowlers look', () => {
  // The owner found the actions off the clips slow beside the ones they replaced.
  const old = strides(PACE_ACTION);
  for (const [name, style] of Object.entries(QUICKS)) it(`${name}: a delivery stride as quick as the old action's, and quick feet running in`, () => {
    const down = strides(style), [back, front] = down.slice(-2);
    expect(GAME.runupMs - back).toBeLessThan((GAME.runupMs - old.at(-2)!) * 1.25);
    expect(GAME.runupMs - front).toBeLessThan(105);
    const steps = down.slice(0, -2).map((t, i) => down[i + 1] - t);
    expect(Math.min(...steps)).toBeLessThan(125);
  });
});

describe('The ball in the air', () => {
  const styles = { ...QUICKS, 'leg-spinner': SPIN_ACTION_V3, 'off-spinner': SPIN_ACTION_V4 };
  for (const [name, style] of Object.entries(styles)) it(`${name}: on the game's own path as soon as it is out of the hand, swinging as it always did`, () => {
    const b = bowling(style);
    for (const plan of [undefined, MARATHON_PLAN, SUPER10_PLAN]) {
      const balls = new DeliveryGenerator(new SeededRandom(11), plan);
      for (let n = 0; n < 60; n++) for (const round of [false, true]) {
        const d = { ...balls.next(0), round };
        b.round(round); const hand = b.releaseOrigin();
        for (let k = .08; k <= 1; k += .04) expect(seamFlight(d, k, hand)).toEqual(round ? drawnAt(d, k, hand.x) : ballPosition(d, k));
      }
    }
  });
});
