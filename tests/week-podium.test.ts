import { describe, expect, it } from 'vitest';
import { PULL_CLOCK } from '../src/entities/pull';
import { studyTime } from '../src/entities/studyClock';
import type { WeekBoardRow } from '../src/game/week-view';
import { STILL_STROKES } from '../src/game/recap-render';
import { PODIUM_POSES, plinthInk, weekPodiumMarkup } from '../src/ui/WeekPodium';

const row = (place: number, extra: Partial<WeekBoardRow> = {}): WeekBoardRow =>
  ({ place, handle: `h${place}`, name: `Bat ${place}`, avatar: 0, points: 100 - place, sub: '', you: false, crowns: 0, crowned: false, look: { kit: 'crimson', bat: 'rage' }, ...extra });

describe('the weekly board’s podium', () => {
  it('stands the leader in pull version three where the owner stopped it, second in cover drive version three', () => {
    expect(PODIUM_POSES[1]).toMatchObject({ shot: 'PULL_V3' });
    expect(studyTime(PULL_CLOCK, PODIUM_POSES[1].age!)).toBe(864);
    expect(PODIUM_POSES[2]).toMatchObject({ shot: 'COVER', age: 225 });
    expect(STILL_STROKES).toEqual(expect.arrayContaining(['PULL_V3', 'COVER']));
  });
  it('puts each in the kit and bat of their week, and opens their profile', () => {
    const html = weekPodiumMarkup([row(1), row(2, { look: { kit: 'gold', bat: 'boom' } }), row(3)], false);
    expect(html).toContain('data-figure="1|crimson|rage"');
    expect(html).toContain('data-figure="2|gold|boom"');
    expect(html).toContain('data-handle="h2"');
    expect(html).not.toContain('is-open');
  });
  it('draws a player with no kit on record in what he is built in', () => {
    expect(weekPodiumMarkup([row(1, { look: null })], false)).toContain('data-figure="1|home|plain"');
  });
  it('leaves a grey plinth with a spot where nobody stands, and no spot while it is asking', () => {
    expect(weekPodiumMarkup([row(1)], false).match(/wst-spot/g)).toHaveLength(2);
    const asking = weekPodiumMarkup([], true);
    expect(asking.match(/is-open/g)).toHaveLength(3);
    expect(asking).not.toContain('wst-spot');
  });
  it('says YOU for the player, crowns the holder alone, and escapes a name', () => {
    const html = weekPodiumMarkup([row(1, { name: '<b>' }), row(2, { you: true }), row(3, { crowned: true })], false);
    expect(html).toContain('<b>YOU</b>');
    expect(html).toContain('data-mine');
    expect(html).toContain('&lt;B&gt;');
    expect(html.match(/wst-crown/g)).toHaveLength(1);
  });
  it('numbers a dark plinth in cream and a light one in ink', () => {
    expect(plinthInk('#0A4A3E')).toBe('#f5efe6');
    expect(plinthInk('#F2A31B')).toBe('#14100ce0');
  });
});
