import { describe, expect, it } from 'vitest';
import { NEW_ADDRESS, NEW_NAME, RENAME_FROM, RENAME_UNTIL, careerModeToShow, renameOn } from '../src/game/rename';
import { KNOCKOUT_STORIES, RECAP_STORIES, RENAME_STORIES, storiesAt, updateAt } from '../src/game/whats-new';
import { storiesMarkup, storyHolds } from '../src/ui/WhatsNew';
import { noticeCardMarkup } from '../src/ui/RenameStory';
import { cardMarkup } from '../src/ui/StatsSheet';
import { statsFacts } from '../src/game/StatsCard';
import { emptyBlast } from '../src/game/career';

const INDIA = 5.5 * 3600_000;
const india = (y: number, m: number, d: number, h = 0) => Date.UTC(y, m - 1, d, h) - INDIA;
const JANUARY = india(2027, 1, 5);
const draw = (at: number, where: 'intro' | 'board' | 'card' = 'intro', career = '') =>
  storiesMarkup({ at, where, holdMs: 7000, stories: RENAME_STORIES, renameCard: () => career });

describe('the January update', () => {
  it('stands from 30 December to the end of January, in India', () => {
    expect(RENAME_FROM).toBe(india(2026, 12, 30));
    expect(RENAME_UNTIL).toBe(india(2027, 2, 1));
    expect(renameOn(RENAME_FROM - 1)).toBe(false);
    expect(renameOn(RENAME_FROM)).toBe(true);
    expect(renameOn(RENAME_UNTIL - 1)).toBe(true);
    expect(renameOn(RENAME_UNTIL)).toBe(false);
  });
  it('is the update while it stands, and Super Knockout again after it', () => {
    expect(updateAt(JANUARY, true, null, false)).toBe('rename');
    expect(storiesAt(JANUARY, true, null, false)).toBe(RENAME_STORIES);
    expect(storiesAt(RENAME_UNTIL, true, null, false)).toBe(KNOCKOUT_STORIES);
  });
  it('is never told on the Pages builds, and any day by name', () => {
    expect(updateAt(JANUARY, false, null, false)).toBe('cams');
    expect(updateAt(india(2026, 6, 1), true, 'rename', false)).toBe('rename');
  });
  it('has taken the recap’s place in what is left of December', () => {
    expect(updateAt(india(2026, 12, 30, 12), true, null)).toBe('rename');
    // Asked for by its own switch, the recap still opens its doors.
    expect(storiesAt(JANUARY, true, null, true)).toBe(RECAP_STORIES);
  });
});

describe('its story', () => {
  it('is three cards: the name, the address, and what stays, which holds with GOT IT', () => {
    expect(RENAME_STORIES.map(one => one.rename)).toEqual(['name', 'address', 'stays']);
    expect(RENAME_STORIES.map((_, at) => storyHolds(at, RENAME_STORIES))).toEqual([false, false, true]);
    expect(draw(2)).toContain('GOT IT');
    for (const at of [0, 1]) expect(draw(at)).not.toContain('GOT IT');
  });
  it('says it is the important January update on every card, with a way on, back and out', () => {
    for (const [at, one] of RENAME_STORIES.entries()) {
      expect(one.eyebrow).toBe('IMPORTANT JANUARY UPDATE');
      const html = draw(at);
      for (const id of ['whatsnew-back', 'whatsnew-next', 'whatsnew-done']) expect(html).toContain(`id="${id}"`);
      expect(html).toContain(one.title);
    }
  });
  it('spells the new name and address out in words, never only in a picture', () => {
    expect(RENAME_STORIES[0].body?.replaceAll('\u00a0', ' ')).toContain(NEW_NAME);
    // On one line, whole, wherever the sentence breaks.
    expect(RENAME_STORIES[0].body).toContain(NEW_NAME.replaceAll(' ', '\u00a0'));
    expect(RENAME_STORIES[1].body).toContain(NEW_ADDRESS);
    // Typed a letter at a time, so what is drawn is read back without its tags.
    const bar = /class="rn-address"[^>]*>(.*?)<\/b>/s.exec(draw(1))?.[1] ?? '';
    expect(bar.replace(/<[^>]+>/g, '')).toBe(NEW_ADDRESS);
  });
  it('puts the player’s own career card on the last, with only its logo changed', () => {
    const facts = statsFacts('classic', { ...emptyBlast(), runs: 2140, innings: 20 }, { name: 'Kabir', avatar: 0 });
    const own = cardMarkup(facts, { name: 'Kabir', avatar: 0 }, false, '<i class="mine"></i>');
    expect(own).toContain('<i class="mine"></i>');
    expect(own).not.toContain('st-card-logo');
    const html = draw(2, 'intro', own);
    expect(html).toContain('Kabir');
    expect(html).toContain('2,140');
  });
  it('closes from the card and the board, and skips on the way to an innings', () => {
    expect(draw(0, 'card')).toMatch(/id="whatsnew-done"[^>]*aria-label="Close"/);
    expect(draw(0, 'board')).toMatch(/id="whatsnew-done"[^>]*aria-label="Close"/);
    expect(draw(0, 'intro')).toMatch(/id="whatsnew-done"[^>]*aria-label="Skip"/);
  });
});

describe('its card on Choose a mode', () => {
  it('is one key, hidden until the game puts it up, titled IMPORTANT JANUARY UPDATE', () => {
    const html = noticeCardMarkup();
    expect(html).toMatch(/id="modes-notice" class="ms-notice hidden"/);
    expect(html.match(/<button/g)).toHaveLength(1);
    expect(html).toContain('IMPORTANT<br>JANUARY UPDATE');
    expect(html).toContain('SEE WHAT CHANGES');
    // Read out, it says the whole of it, the logo's name included.
    expect(html).toMatch(new RegExp(`aria-label="[^"]*${NEW_NAME}`));
  });
});

describe('whose career the last card shows', () => {
  it('is the mode batted most, and the Blast for a new player', () => {
    expect(careerModeToShow({ classic: 3, survive: 9, marathon: 1 })).toBe('survive');
    expect(careerModeToShow({ classic: 4, survive: 4, marathon: 4 })).toBe('classic');
    expect(careerModeToShow({ classic: 0, survive: 0, marathon: 0 })).toBe('classic');
  });
});
