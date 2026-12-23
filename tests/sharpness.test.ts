import { describe, expect, it } from 'vitest';
import { SHARP, Sharpness } from '../src/scene/sharpness';

/** An over's worth of frames at one pace. */
const play = (sharp: Sharpness, gap: number, frames = 150) => { for (let i = 0; i < frames; i++) sharp.frame(gap); };

describe('how sharp the ground is drawn', () => {
  it('is two on a phone that keeps its frames up, and stays there', () => {
    const sharp = new Sharpness(3);
    expect(sharp.ratio).toBe(SHARP.high);
    for (let ball = 0; ball < 30; ball++) { play(sharp, 16.7); expect(sharp.next()).toBe(SHARP.high); }
  });

  it('goes back to one and a half on a phone too slow for two, and says so', () => {
    let found = 0;
    const sharp = new Sharpness(3, { found: () => found++ });
    play(sharp, 28); expect(sharp.next()).toBe(SHARP.low);
    expect(found).toBe(0);
    play(sharp, 17); expect(sharp.next()).toBe(SHARP.low);
    expect(found).toBe(1);
    for (let ball = 0; ball < 10; ball++) { play(sharp, 17); expect(sharp.next()).toBe(SHARP.low); }
    expect(found).toBe(1);
  });

  it('counts dropped frames, not only a slow average', () => {
    const sharp = new Sharpness(3);
    for (let i = 0; i < 160; i++) sharp.frame(i % 6 ? 16.7 : 33.4);
    expect(sharp.next()).toBe(SHARP.low);
  });

  it('is two again where smaller was no quicker: a phone held at thirty to save its battery', () => {
    let found = 0;
    const sharp = new Sharpness(3, { found: () => found++ });
    play(sharp, 33.3); expect(sharp.next()).toBe(SHARP.low);
    play(sharp, 33.3); expect(sharp.next()).toBe(SHARP.high);
    // And never tried again this visit.
    for (let ball = 0; ball < 10; ball++) { play(sharp, 33.3); expect(sharp.next()).toBe(SHARP.high); }
    expect(found).toBe(0);
  });

  it('judges nothing on a few frames, or on a page that was put away', () => {
    const sharp = new Sharpness(3);
    play(sharp, 40, SHARP.frames - 1); sharp.frame(9000); expect(sharp.next()).toBe(SHARP.high);
  });

  it('draws a full meter\'s ball at one and a half, whose flash is read back off the GPU', () => {
    const sharp = new Sharpness(3);
    expect(sharp.next(true)).toBe(SHARP.low);
    expect(sharp.next(false)).toBe(SHARP.high);
  });

  it('starts low where the phone was found slow, and holds what the link asks for', () => {
    expect(new Sharpness(3, { slow: true }).ratio).toBe(SHARP.low);
    const held = new Sharpness(3, { held: 2 }); play(held, 60); expect(held.next()).toBe(2);
  });

  it('is never more than the screen has', () => {
    expect(new Sharpness(1).ratio).toBe(1);
    expect(new Sharpness(1.75).ratio).toBe(1.75);
    expect(new Sharpness(1.25).next(true)).toBe(1.25);
  });
});
