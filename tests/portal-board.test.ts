import { describe, expect, it } from 'vitest';
import { LIST_FULL, daysLeft, standingOf, weekOf, type BoardEntry } from '../src/game/portal-board';

const rows = (...scores: number[]): BoardEntry[] => scores.map((score, i) => ({ id: `p${i}`, name: `P${i}`, photo: '', score, rank: i + 1 }));

describe("the portal's leaderboard", () => {
  it('starts its week on Monday, UTC', () => {
    expect(weekOf(new Date('2026-12-14T00:00:00Z'))).toBe('2026-12-14');
    expect(weekOf(new Date('2026-12-16T23:59:00Z'))).toBe('2026-12-14');
    expect(weekOf(new Date('2026-12-20T23:59:59Z'))).toBe('2026-12-14');
    expect(weekOf(new Date('2026-12-21T00:00:00Z'))).toBe('2026-12-21');
    expect(daysLeft(new Date('2026-12-14T00:00:01Z'))).toBe(7);
    expect(daysLeft(new Date('2026-12-20T23:00:00Z'))).toBe(1);
  });

  it('gives no place before a score, and says the way on', () => {
    expect(standingOf(rows(90, 60), 0, null)).toEqual({ rank: null, moved: 0, line: 'Bat a Blast to get on' });
    expect(standingOf([], 0, null).line).toBe('Be the first on it');
  });

  it('counts the place from the scores above, whether or not the player is listed yet', () => {
    expect(standingOf(rows(142, 130, 119), 124, null)).toMatchObject({ rank: 3, line: 'Score 131 to take #2' });
    expect(standingOf(rows(142, 130, 124, 119), 124, null)).toMatchObject({ rank: 3, line: 'Score 131 to take #2' });
  });

  it('says how far clear the top is', () => {
    expect(standingOf(rows(150, 143), 150, null)).toMatchObject({ rank: 1, line: '7 runs clear of #2' });
    expect(standingOf(rows(150, 149), 150, null).line).toBe('1 run clear of #2');
    expect(standingOf(rows(150, 150), 150, null).line).toBe('Level with #2');
    expect(standingOf(rows(150), 150, null).line).toBe('First on the board');
    expect(standingOf([], 80, null)).toMatchObject({ rank: 1, line: 'First on the board' });
  });

  it('measures the move from the place last shown', () => {
    expect(standingOf(rows(142, 130), 124, 6).moved).toBe(3);
    expect(standingOf(rows(142, 130), 124, 1).moved).toBe(-2);
    expect(standingOf(rows(142, 130), 124, null).moved).toBe(0);
  });

  it('has no place under a list that is cut off', () => {
    const full = rows(...Array.from({ length: LIST_FULL }, (_, i) => 200 - i * 10));
    expect(standingOf(full, 40, 4)).toEqual({ rank: null, moved: 0, line: 'Score 111 to get on' });
    expect(standingOf(full, 115, null).rank).toBe(10);
  });
});
