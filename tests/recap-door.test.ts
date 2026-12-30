import { describe, expect, it } from 'vitest';
import { RECAP_FROM, RECAP_LINE, RECAP_LIVE, RECAP_UNTIL, recapDoorOpen, recapEarned } from '../src/game/recap-door';
import { hasYear, type OwnYear } from '../src/game/recap-api';
import { RECAP_CUTOFFS, cleanRecap, foldInnings, type InningsFacts, type YearRecap } from '../src/game/recap';
import { RECAP_STORIES, storiesAt, updateAt } from '../src/game/whats-new';
import { storyHolds } from '../src/ui/WhatsNew';
import { recapCardMarkup, recapEarlyMarkup, recapStoryMarkup, splitTitle } from '../src/ui/RecapStory';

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
  it('are shut for players since the new name was announced, but for the switch', () => {
    // Shut on 30 December 2026: the notice of the game's new name took their place (`rename.ts`).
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
    expect(recapCardMarkup()).toMatch(/id="modes-recap-slot" class="ms-recap-slot hidden"/);
    expect(recapCardMarkup()).toContain('id="modes-recap"');
  });
  it('draws the Hindi inside the story\'s one scaled scene, with the sun and the batter', () => {
    const html = recapStoryMarkup({ story, bars: '', where: 'intro', opens: 'OPEN MY RECAP' });
    const scene = html.slice(html.indexOf('rd-scene'), html.indexOf('rd-ground'));
    for (const part of ['rd-sun', 'rd-batter', 'rds-hindi']) expect(scene).toContain(part);
  });
});

describe('the line a year crosses to be a recap', () => {
  const year = (innings: number, runs: number): OwnYear => ({
    year: 2026, totals: {}, standings: {},
    record: innings || runs ? { innings, modes: { classic: { runs: Math.ceil(runs / 2) }, super10: { runs: Math.floor(runs / 2) } } } as unknown as OwnYear['record'] : null,
  });
  it('is five innings and fifty runs, every mode added up', () => {
    expect(RECAP_LINE).toEqual({ innings: 5, runs: 50 });
    expect(recapEarned(year(5, 50).record)).toBe(true);
    expect(recapEarned(year(4, 400).record)).toBe(false);
    expect(recapEarned(year(40, 49).record)).toBe(false);
    expect(recapEarned(null)).toBe(false);
  });
  it('opens a recap only for a year past it, and none for a new player', () => {
    expect(hasYear(year(5, 50))).toBe(true);
    expect(hasYear(year(2, 18))).toBe(false);
    expect(hasYear(year(0, 0))).toBe(false);
    expect(hasYear(null)).toBe(false);
  });
});

describe('the line, judged at the end of 2 December and never again', () => {
  const facts = (runs: number): InningsFacts => ({ runs, balls: 20, fours: 0, sixes: 0, fifties: 0, hundreds: 0, won: false });
  const play = (held: YearRecap | null, runs: number, at: number) => foldInnings(held, 'classic', facts(runs), null, at);
  const many = (n: number, runs: number, at: number, held: YearRecap | null = null) => {
    let r = held;
    for (let i = 0; i < n; i++) r = play(r, runs, at + i * 60_000);
    return r!;
  };
  const cut = india(2026, 12, 3);

  it('is midnight at the end of 2 December 2026 in India', () => {
    expect(RECAP_CUTOFFS[2026]).toBe(cut);
  });
  it('counts everything played up to then: crossing it on the second still earns the recap', () => {
    const early = many(4, 15, india(2026, 11, 20));
    expect(recapEarned(early)).toBe(false);
    const crossed = play(early, 10, india(2026, 12, 2, 23));
    expect(crossed.earned).toBeUndefined();
    expect(recapEarned(crossed)).toBe(true);
  });
  it('keeps a player under it out for good, however much they play in December', () => {
    const under = many(3, 10, india(2026, 11, 25));
    const after = many(30, 60, india(2026, 12, 5), under);
    expect(after.earned).toBe(false);
    expect(after.innings).toBe(33);
    expect(recapEarned(after)).toBe(false);
  });
  it('keeps a player past it in, their December still counted on the posters', () => {
    const past = many(6, 20, india(2026, 10, 1));
    const after = many(2, 40, india(2026, 12, 10), past);
    expect(after.earned).toBe(true);
    expect(after.modes.classic?.runs).toBe(200);
    expect(recapEarned(after)).toBe(true);
  });
  it('gives a player whose first innings comes after it no recap this year', () => {
    const fresh = many(20, 50, india(2026, 12, 4));
    expect(fresh.earned).toBe(false);
    expect(recapEarned(fresh)).toBe(false);
  });
  it('is kept through the store\'s read', () => {
    expect(cleanRecap(JSON.parse(JSON.stringify(many(1, 5, india(2026, 12, 6)))))?.earned).toBe(false);
    expect(cleanRecap(JSON.parse(JSON.stringify(many(1, 5, india(2026, 11, 6)))))?.earned).toBeUndefined();
  });
  it('reads a record that took innings after it before the verdict was kept by the innings played up to then', () => {
    const late = (n: number) => {
      const r = { ...many(n, 20, india(2026, 11, 10)), last: india(2026, 12, 4) };
      return { ...r, innings: r.innings + 10, days: { ...r.days, '12-04': 10 } };
    };
    expect(recapEarned(late(5))).toBe(true);
    expect(recapEarned(late(3))).toBe(false);
  });
  it('leaves a year with no cutoff of its own to the line as it stands', () => {
    const next = many(5, 10, Date.UTC(2027, 11, 20));
    expect(next.earned).toBeUndefined();
    expect(recapEarned(next)).toBe(true);
  });
});

describe('not much yet', () => {
  it('draws one card for every player: no other state, no PLAY of its own, nothing about later', () => {
    const html = recapCardMarkup();
    expect(html).toContain('YOUR HITMAN<br>RECAP IS HERE');
    expect(html).not.toMatch(/modes-recap-play|is-early|COMES IN|NEXT YEAR/);
  });
  it('says the party has only started a few innings in, with the batter and PLAY NOW', () => {
    const html = recapEarlyMarkup('few');
    expect(html).toContain('अभी तो पार्टी');
    expect(html).toContain('rd-batter');
    expect(html).toMatch(/id="recap-early-play"[^>]*>PLAY NOW</);
    expect(html).toContain('id="recap-early-later"');
  });
  it('says get off the mark to a new player, the stumps waiting and no batter', () => {
    const html = recapEarlyMarkup('new');
    expect(html).toContain('खाता तो');
    expect(html).toContain('rd-stumps');
    expect(html).not.toContain('rd-batter');
    expect(html).toContain('PLAY YOUR FIRST INNINGS');
  });
  it('never names a target, nor says the recap comes later', () => {
    for (const kind of ['few', 'new'] as const) {
      const words = recapEarlyMarkup(kind).replace(/<[^>]+>/g, ' ');
      expect(words).not.toMatch(/\b5 innings|\b50 runs|\d+ more|next (year|december)|’27|later on|comes in|will come/i);
    }
  });
});
