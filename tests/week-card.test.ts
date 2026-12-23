import { describe, expect, it, vi } from 'vitest';

vi.mock('../src/config/board', () => ({ avatarSrc: (n: number) => `avatars/${n}.webp` }));

import { isPale, lifted, mix, weekCard } from '../src/game/WeekCard';
import { weekEndView, type WeekEndView } from '../src/game/week-view';
import type { PlayerWeek } from '../src/server/week-store';
import type { WeekResult } from '../src/game/week-race';

const result: WeekResult = {
  week: '2026-12-14', winner: 'hr', name: 'Riya', avatar: 1, points: 454, days: 3, look: null, reason: null, ranked: 12, crownable: 4, at: 0,
  podium: [
    { handle: 'hr', name: 'Riya', avatar: 1, points: 454, days: 3 }, { handle: 'hk', name: 'Kabir', avatar: 2, points: 423, days: 3 },
    { handle: 'hm', name: 'Meera', avatar: 3, points: 269, days: 1 },
  ],
};
const card = (handle: string, name: string, place: number, points: number, extra: Partial<PlayerWeek> = {}) => {
  const mine = { week: result.week, points, place, of: 12, days: 3, crowns: 0, top3: 0, ...extra } as PlayerWeek;
  return weekCard(weekEndView({ result, mine, you: { handle, name, avatar: 4, look: null } }) as WeekEndView);
};

describe('the week as a picture to send', () => {
  it('the Slogger’s: first, the crown counted, and the two beside', () => {
    const view = card('hr', 'Riya', 1, 454, { crowns: 2 })!;
    expect(view).toMatchObject({ kind: 'winner', label: 'WEEK 51 · 14–20 DEC', figure: '1', suffix: 'ST', name: 'RIYA', stat: '454 PTS · 3 DAYS · 2ND CROWN' });
    expect(view.sides.map(one => one.name)).toEqual(['Kabir', 'Meera']);
    expect(view.words).toBe('Slogger of the Week on Hitman Cricket, 454 pts. Beat me this week: https://hitmancricket.in');
  });
  it('a first crown says so, even before the count has caught up', () => {
    expect(card('hr', 'Riya', 1, 454, { crowns: 1 })!.stat).toBe('454 PTS · 3 DAYS · FIRST CROWN');
    expect(card('hr', 'Riya', 1, 454)!.stat).toBe('454 PTS · 3 DAYS · FIRST CROWN');
  });
  it('second and third say their own place and nothing of who won', () => {
    const view = card('hk', 'Kabir', 2, 423, { top3: 2 })!;
    expect(view).toMatchObject({ kind: 'podium', figure: '2', suffix: 'ND', stat: '423 PTS · 3 DAYS · TOP 3 ×2', sides: [] });
    expect(JSON.stringify(view)).not.toContain('Riya');
    expect(view.words).toMatch(/^2nd in the Weekly Slogger on Hitman Cricket, 423 pts\./);
    expect(card('hm', 'Meera', 3, 269, { days: 1, top3: 1 })!.stat).toBe('269 PTS · 1 DAY · FIRST TOP 3');
  });
  it('fourth onwards has none', () => {
    expect(card('hx', 'Dev', 4, 248)).toBeNull();
    expect(card('hx', 'Dev', 23, 96)).toBeNull();
  });
  it('carries no handle, only the site', () => {
    expect(JSON.stringify(card('hr', 'Riya', 1, 454))).not.toMatch(/"h[rkm]"|handle/);
  });
});

describe('its colours', () => {
  it('mix, and tell a pale kit from a deep one', () => {
    expect(mix('#000000', '#ffffff', .5)).toBe('#808080');
    expect([isPale('#F6EEE2'), isPale('#E8A53B'), isPale('#C51C25'), isPale('#2F5A88')]).toEqual([true, true, false, false]);
  });
  it('lift a dark kit off the card’s black in its own hue, and leave a bright one', () => {
    expect(lifted('#0F5A3C')).toBe('#1ca56e');
    expect(lifted('#C51C25')).toBe('#C51C25');
  });
});
