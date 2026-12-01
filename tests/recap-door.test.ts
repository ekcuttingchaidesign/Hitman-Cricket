import { describe, expect, it } from 'vitest';
import { RECAP_FROM, RECAP_LIVE, RECAP_UNTIL, recapDoorOpen } from '../src/game/recap-door';
import { RECAP_STORIES, storiesAt, updateAt } from '../src/game/whats-new';
import { storyHolds } from '../src/ui/WhatsNew';
import { recapCardMarkup, recapStoryMarkup, splitTitle } from '../src/ui/RecapStory';

const INDIA = 5.5 * 3600_000;
const india = (y: number, m: number, d: number, h = 0) => Date.UTC(y, m - 1, d, h) - INDIA;

describe('the year recap\'s doors', () => {
  it('are December in India, from midnight on the first to midnight on the first of January', () => {
    expect(RECAP_FROM).toBe(india(2026, 12, 1));
    expect(RECAP_UNTIL).toBe(india(2027, 1, 1));
    expect(recapDoorOpen(india(2026, 11, 30, 23), true, false)).toBe(false);
    expect(recapDoorOpen(india(2026, 12, 1), true, false)).toBe(true);
    expect(recapDoorOpen(india(2026, 12, 31, 23), true, false)).toBe(true);
    expect(recapDoorOpen(india(2027, 1, 1), true, false)).toBe(false);
  });
  it('stay shut until the recap reads the player\'s own year, but for the switch', () => {
    expect(RECAP_LIVE).toBe(false);
    expect(recapDoorOpen(india(2026, 12, 10), false, false)).toBe(false);
    expect(recapDoorOpen(india(2026, 6, 10), false, true)).toBe(true);
  });
  it('make the recap the update while they are open, ahead of Super Knockout', () => {
    const december = india(2026, 12, 10);
    expect(updateAt(december, true, null, true)).toBe('recap');
    expect(storiesAt(december, true, null, true)).toBe(RECAP_STORIES);
    expect(updateAt(december, true, null, false)).toBe('knockout');
    expect(updateAt(december, true, 'recap', false)).toBe('recap');
  });
});

describe('the recap\'s story card', () => {
  const [story] = RECAP_STORIES;
  it('is one card that holds, OPEN MY RECAP over LATER', () => {
    expect(RECAP_STORIES).toHaveLength(1);
    expect(storyHolds(0, RECAP_STORIES)).toBe(true);
    const html = recapStoryMarkup({ story, bars: '', where: 'intro', opens: 'OPEN MY RECAP' });
    for (const id of ['whatsnew-open', 'whatsnew-later', 'whatsnew-done', 'whatsnew-back', 'whatsnew-next']) expect(html).toContain(`id="${id}"`);
    expect(html).toContain('OPEN MY RECAP');
    expect(html).toContain('>LATER<');
    expect(recapStoryMarkup({ story, bars: '', where: 'board', opens: 'OPEN MY RECAP' })).toContain('>CLOSE<');
  });
  it('says देखो वो आ गया! and shows nothing of the player\'s recap', () => {
    const html = recapStoryMarkup({ story, bars: '', where: 'intro', opens: 'OPEN MY RECAP' });
    expect(html).toContain('देखो वो');
    expect(html).toContain('आ गया!');
    expect(html).not.toMatch(/rc-poster|data-hero/);
  });
  it('breaks the headline where the design does', () => {
    expect(splitTitle('YOUR HITMAN RECAP IS HERE.')).toEqual(['YOUR HITMAN', 'RECAP IS HERE.']);
  });
  it('draws the card hidden, for the game to show in December', () => {
    expect(recapCardMarkup()).toMatch(/id="modes-recap" class="ms-recap hidden"/);
  });
  it('draws the Hindi inside the story\'s one scaled scene, with the sun and the batter', () => {
    const html = recapStoryMarkup({ story, bars: '', where: 'intro', opens: 'OPEN MY RECAP' });
    const scene = html.slice(html.indexOf('rd-scene'), html.indexOf('rd-ground'));
    for (const part of ['rd-sun', 'rd-batter', 'rds-hindi']) expect(scene).toContain(part);
  });
});
