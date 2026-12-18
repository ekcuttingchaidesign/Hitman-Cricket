import { describe, expect, it } from 'vitest';
import { nudgeMarkup } from '../src/ui/SwipeHint';
import { portalCardMarkup } from '../src/ui/PortalModes';

const rot = (markup: string) => Number(markup.match(/--rot:(-?\d+)deg/)?.[1]);
const drop = (markup: string) => Number(markup.match(/--drop:(\d+)/)?.[1]);

describe("a starter ball's swipe on a touch screen (v30)", () => {
  it('turns the track to the swipe: up, up-right and left', () => {
    expect(rot(nudgeMarkup(0))).toBe(-90);
    expect(rot(nudgeMarkup(45))).toBe(-45);
    expect(rot(nudgeMarkup(-90))).toBe(-180);
  });
  it('sets an upright swipe lower, so it never runs into the words over it', () => {
    expect(drop(nudgeMarkup(0))).toBe(30);
    expect(drop(nudgeMarkup(-90))).toBe(0);
    expect(drop(nudgeMarkup(45))).toBeGreaterThan(0);
  });
});

describe("the mode screen's daily challenge tile (v30)", () => {
  const view = (done: boolean) => ({ challenge: { short: 'Lose no wicket', done, left: '13h left', line: done ? 'Next in 13h' : 'In one Blast innings', picture: '' }, board: null, unlock: null }) as never;
  it('says what it is on top, and keeps the time under the line', () => {
    const markup = portalCardMarkup(view(false));
    expect(markup).toContain('<span class="pm-t-top">Daily challenge</span>');
    expect(markup).toContain('In one Blast innings<i class="pm-t-when">13h left</i>');
  });
  it('says it is done once it is, with no time left on it', () => {
    const markup = portalCardMarkup(view(true));
    expect(markup).toContain('<span class="pm-t-top">Done today</span>');
    expect(markup).not.toContain('pm-t-when');
  });
});
