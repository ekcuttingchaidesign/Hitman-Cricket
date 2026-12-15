import { describe, expect, it } from 'vitest';
import { beforeEach, vi } from 'vitest';
import { BLAST_BOARD, BOARDS, LIST_FULL, boardOf, daysLeft, noteScore, noteShown, readBoardHeld, standingOf, weekOf, type BoardEntry } from '../src/game/portal-board';
import { gameStore } from '../src/game/store';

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

  it('says the way on in the mode the board is for', () => {
    expect(standingOf(rows(90), 0, null, 'SUPER10').line).toBe('Bat a Super10 to get on');
    expect(standingOf(rows(90), 0, null, 'MARATHON').line).toBe('Bat a Marathon to get on');
  });

  it('has a board for the Blast, Super10 and the Marathon, and none for Survival', () => {
    expect(BOARDS.map(board => board.id)).toEqual(['blast_best', 'super10_best', 'marathon_best']);
    expect(boardOf('SUPER10')?.id).toBe('super10_best');
    expect(boardOf('SURVIVE')).toBeNull();
    expect(boardOf(null)).toBeNull();
  });
});

describe("what the device keeps of the boards", () => {
  const store = new Map<string, string>();
  beforeEach(() => {
    store.clear();
    vi.spyOn(gameStore, 'getItem').mockImplementation(key => store.get(key) ?? null);
    vi.spyOn(gameStore, 'setItem').mockImplementation((key, value) => { store.set(key, value); });
  });
  const monday = new Date('2026-12-14T10:00:00Z'), nextWeek = new Date('2026-12-21T10:00:00Z');

  it("keeps each board's best apart, and only a better innings moves it", () => {
    noteScore('blast_best', 90, monday);
    noteScore('super10_best', 180, monday);
    noteScore('blast_best', 60, monday);
    expect(readBoardHeld('blast_best', monday).best).toBe(90);
    expect(readBoardHeld('super10_best', monday).best).toBe(180);
    expect(readBoardHeld('marathon_best', monday)).toEqual({ week: '2026-12-14', best: 0, shown: null });
  });

  it('keeps the place shown beside the best, a board at a time', () => {
    noteScore('blast_best', 90, monday);
    noteShown('blast_best', 7, monday);
    noteShown('marathon_best', 3, monday);
    expect(readBoardHeld('blast_best', monday)).toEqual({ week: '2026-12-14', best: 90, shown: 7 });
    expect(readBoardHeld('marathon_best', monday).shown).toBe(3);
  });

  it('starts every board again when the week turns', () => {
    noteScore('blast_best', 90, monday);
    expect(readBoardHeld('blast_best', nextWeek).best).toBe(0);
  });

  it("reads what was kept when the Blast's was the only board as the Blast's", () => {
    store.set('ss-board', JSON.stringify({ week: '2026-12-14', best: 77, shown: 4 }));
    expect(readBoardHeld(BLAST_BOARD, monday)).toEqual({ week: '2026-12-14', best: 77, shown: 4 });
    expect(readBoardHeld('super10_best', monday).best).toBe(0);
  });
});
