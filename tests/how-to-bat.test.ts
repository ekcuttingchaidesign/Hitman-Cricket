import { describe, expect, it } from 'vitest';
import { howToBatMarkup } from '../src/ui/SwipeHint';

/** The stroke named on the chip whose keys are these, off the portal pause sheet's wagon wheel. */
const strokeAt = (markup: string, letters: string) => {
  const chip = markup.split('<span class="ph-chip').find(part => part.includes(`<small class="ph-k">${letters}</small>`));
  return chip?.match(/<b>([^<]+)<\/b>/)?.[1];
};

describe("the portal pause sheet's How to bat", () => {
  it('puts all eight strokes round the ground, straight drive lit', () => {
    const markup = howToBatMarkup(false);
    expect(markup.match(/class="ph-chip/g)).toHaveLength(8);
    expect(markup).toContain('class="ph-ground"');
    expect(markup).toMatch(/ph-chip is-lit[^>]*>.*?<b>Straight drive<\/b>/);
  });

  it('names a right-hander\'s strokes where the keys point', () => {
    const markup = howToBatMarkup(false);
    expect(strokeAt(markup, 'W + D')).toBe('Cover drive');
    expect(strokeAt(markup, 'D')).toBe('Cut');
    expect(strokeAt(markup, 'S + D')).toBe('Late cut');
    expect(strokeAt(markup, 'A + S')).toBe('Hook');
    expect(strokeAt(markup, 'A')).toBe('Pull');
    expect(strokeAt(markup, 'A + W')).toBe('On drive');
    expect(strokeAt(markup, 'S')).toBe('Block');
  });

  it('swaps a left-hander\'s strokes over, the keys staying where they point', () => {
    const markup = howToBatMarkup(true);
    expect(strokeAt(markup, 'W + D')).toBe('On drive');
    expect(strokeAt(markup, 'A + W')).toBe('Cover drive');
    expect(strokeAt(markup, 'D')).toBe('Pull');
    expect(strokeAt(markup, 'A')).toBe('Cut');
    expect(strokeAt(markup, 'W')).toBe('Straight drive');
  });
});
