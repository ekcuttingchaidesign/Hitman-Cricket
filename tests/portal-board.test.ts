import { describe, expect, it } from 'vitest';
import { beforeEach, vi } from 'vitest';
import { BLAST_BOARD, BOARDS, LIST_FULL, bestOn, boardOrder, boardOf, daysLeft, dockOf, noteScore, noteShown, onBoard, readBoardHeld, standingOf, weekOf, type BoardEntry } from '../src/game/portal-board';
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

describe("the boards' dock", () => {
  const blast = { mode: 'CLASSIC' as const, name: 'Blast' };
  const s10 = { mode: 'SUPER10' as const, name: 'Super10' };
  const board = [264, 231, 219, 187, 183, 180, 178, 176, 120].map((score, at) => ({ rank: at + 1, score }));
  it('says the place, the gap to the row above and the week', () => {
    expect(dockOf(blast, 'weekly', board, 8, 120, 'resets in 6 days')).toEqual({ rank: 9, line: 'You are #9 on the Blast board', detail: '120 runs · 56 behind #8 · this week', score: 120 });
  });
  it('says level with the row above at the same score', () => {
    const level = [{ rank: 1, score: 200 }, { rank: 2, score: 150 }, { rank: 3, score: 150 }];
    expect(dockOf(blast, 'weekly', level, 2, 150, 'x').detail).toBe('150 runs · Level with #2 · this week');
  });
  it('at the top, how far clear it is', () => {
    expect(dockOf(blast, 'weekly', board, 0, 264, 'x').detail).toBe('264 runs · 33 runs clear of #2 · this week');
  });
  it("places a best the rows do not carry yet by the scores above it", () => {
    expect(dockOf(blast, 'weekly', board.slice(0, 8), -1, 200, 'x')).toMatchObject({ rank: 4, line: 'You are #4 on the Blast board', score: 200 });
  });
  it('with nothing batted, says how to get on and when the week turns', () => {
    expect(dockOf(s10, 'weekly', board, -1, 0, 'resets in 6 days')).toEqual({ rank: null, line: 'Not on the Super10 board yet', detail: 'Bat a Super10 to get on · resets in 6 days', score: null });
  });
  it('all time knows nothing of the week, and while asked says so', () => {
    expect(dockOf(blast, 'permanent', board, -1, 120, 'x')).toMatchObject({ rank: null, line: 'Not on the Blast board yet' });
    expect(dockOf(blast, 'weekly', null, -1, 120, 'resets in 2 days')).toEqual({ rank: null, line: 'Finding your place', detail: 'resets in 2 days', score: null });
  });
});

describe('a score of 0 on a board (v24 QA, FN-10)', () => {
  const row = (id: string, score: number, rank: number) => ({ id, name: id, photo: '', score, rank });
  it('is no place on it: a duck is passed over, so the board and the tile agree', () => {
    const rows = onBoard([row('a', 10, 1), row('me', 0, 2), row('b', 0, 3)]);
    expect(rows.map(r => r.id)).toEqual(['a']);
    expect(standingOf(rows, bestOn(rows, 0, 'me'), null).rank).toBeNull();
  });
  it("counts the player's own row, found by the platform's id, as their best", () => {
    const rows = onBoard([row('a', 40, 1), row('me', 25, 2), row('b', 12, 3)]);
    expect(bestOn(rows, 0, 'me')).toBe(25);
    expect(standingOf(rows, bestOn(rows, 0, 'me'), null).rank).toBe(2);
    expect(bestOn(rows, 30, 'me')).toBe(30);
    expect(bestOn(rows, 5, null)).toBe(5);
  });
});

describe('a tie on a board (v25 QA, FN-10)', () => {
  const row = (id: string, score: number, rank: number) => ({ id, name: id, photo: '', score, rank });
  it('stands the player behind a row level with them, however the platform hands the two back', () => {
    // Teal Gull made 2 first, the player matched it: the board stands them #1 and the player #2.
    // The platform's order of a tie changes from read to read (v28 QA), so it decides nothing.
    for (const board of [[row('gull', 2, 1), row('me', 2, 2)], [row('me', 2, 1), row('gull', 2, 2)]])
      expect(standingOf(board, 2, null, 'SUPER10', 'me')).toMatchObject({ rank: 2, line: 'Score 3 to take #1' });
  });
  it('stands a best not posted yet behind every score level with it', () => {
    expect(standingOf([row('gull', 2, 1)], 2, null, 'SUPER10', 'me')).toMatchObject({ rank: 2, line: 'Score 3 to take #1' });
    expect(standingOf([row('a', 9, 1), row('b', 5, 2), row('c', 5, 3)], 5, null, 'CLASSIC', 'me').rank).toBe(4);
    expect(standingOf([row('a', 9, 1), row('b', 4, 2)], 5, null, 'CLASSIC', 'me').rank).toBe(2);
  });
  it('says the same on the dock while the post is on its way', () => {
    const blast = BOARDS[0];
    const list = [{ rank: 1, score: 2 }];
    expect(dockOf(blast, 'weekly', list, -1, 2, 'x', 'me')).toMatchObject({ rank: 2, detail: '2 runs · Score 3 to take #1 · this week' });
  });
});

describe('one order for the tile and the board (v27 QA, FN-10)', () => {
  const row = (id: string, score: number, rank: number) => ({ id, name: id, photo: '', score, rank });
  it('numbers the rows by where they stand, never by the platform\'s dense rank', () => {
    // The platform gave both 6s rank 3; the board drew two #3s.
    const rows = [row('a', 20, 1), row('b', 9, 2), row('me', 6, 3), row('mosquito', 6, 3), row('c', 4, 4)];
    expect(boardOrder(rows).map(r => [r.id, r.place])).toEqual([['a', 1], ['b', 2], ['me', 3], ['mosquito', 4], ['c', 5]]);
  });
  it('gives the tile the place the board draws, whichever way the platform orders a tie', () => {
    for (const rows of [
      [row('a', 2, 1), row('b', 2, 1), row('me', 1, 2), row('impala', 1, 2)],
      [row('a', 2, 1), row('b', 2, 1), row('impala', 1, 2), row('me', 1, 2)],
    ]) {
      const drawn = boardOrder(rows).find(r => r.id === 'me')!.place;
      expect(standingOf(rows, bestOn(rows, 1, 'me'), null, 'SUPER10', 'me').rank).toBe(drawn);
    }
  });
});

describe('a tie is held by who held it (v28 QA, FN-10)', () => {
  const row = (id: string, score: number, rank: number) => ({ id, name: id, photo: '', score, rank });
  it('puts the player behind every row level with them, whichever way the platform hands it back', () => {
    // v28: Ivory and Purple on 6 at #4 and #5; a new 6 came back first of the three and the board said #4.
    const top = [row('a', 30, 1), row('b', 20, 2), row('c', 9, 3)];
    for (const tie of [
      [row('me', 6, 4), row('purple', 6, 4), row('ivory', 6, 4)],
      [row('purple', 6, 4), row('me', 6, 4), row('ivory', 6, 4)],
      [row('ivory', 6, 4), row('purple', 6, 4), row('me', 6, 4)],
    ]) {
      const rows = [...top, ...tie, row('d', 4, 5)];
      const drawn = boardOrder(rows, 'me');
      expect(drawn.map(r => r.id)).toEqual(['a', 'b', 'c', 'ivory', 'purple', 'me', 'd']);
      expect(standingOf(rows, bestOn(rows, 6, 'me'), null, 'CLASSIC', 'me').rank).toBe(6);
    }
  });
  it('keeps the others in a tie in one order from read to read', () => {
    const one = boardOrder([row('ivory', 6, 4), row('purple', 6, 4)]);
    const two = boardOrder([row('purple', 6, 4), row('ivory', 6, 4)]);
    expect(one.map(r => r.id)).toEqual(two.map(r => r.id));
  });
  it('says what passes the row level with them', () => {
    const rows = [row('jade', 1, 3), row('me', 1, 3), row('ivory', 1, 3)];
    expect(standingOf(rows, 1, null, 'SUPER10', 'me')).toMatchObject({ rank: 3, line: 'Score 2 to take #2' });
  });
});
