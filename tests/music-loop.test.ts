import { describe, expect, it } from 'vitest';
import { loopedAt } from '../src/game/Audio';

describe('a music loop', () => {
  const loop = { start: .25, end: 23.664626 };
  const span = loop.end - loop.start;

  it('plays straight through until the loop end', () => {
    expect(loopedAt(0, 24, loop)).toBe(0);
    expect(loopedAt(10, 24, loop)).toBe(10);
  });

  it('comes back to the loop start, never to the file start, once past the end', () => {
    expect(loopedAt(loop.end, 24, loop)).toBeCloseTo(loop.start, 9);
    expect(loopedAt(loop.end + 1, 24, loop)).toBeCloseTo(loop.start + 1, 9);
    expect(loopedAt(loop.start + 3 * span + 2, 24, loop)).toBeCloseTo(loop.start + 2, 9);
  });

  it('loops the whole file where a track has no loop of its own', () => {
    expect(loopedAt(30, 24)).toBe(6);
  });
});
