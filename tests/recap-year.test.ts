import { describe, expect, it } from 'vitest';
import { readOwnYear, yearStanding } from '../src/server/recap-year';
import { memoryRecap } from '../src/server/recap-store';
import { emptyRecap, foldInnings, recapEarned, withCareers } from '../src/game/recap';
import { emptyBlast, emptyMarathon, emptySuper10, emptySurvive } from '../src/game/career';

/** A board of `n` players ranked by runs, best first: player `p<i>` at place i + 1 with `1000 - i` runs. */
function board(n: number) {
  const ids = Array.from({ length: n }, (_, i) => `p${i}`);
  const runs = (id: string) => 1000 - Number(id.slice(1));
  return {
    async standing(id: string) {
      const at = ids.indexOf(id);
      return at < 0 ? { rank: null, score: null, total: n } : { rank: at + 1, score: runs(id), total: n };
    },
    async slice(start: number, count: number) { return ids.slice(start, start + count).map(id => ({ id, score: runs(id) })); },
    async rows(asked: string[]) { return asked.map(id => (ids.includes(id) ? { runs: runs(id), name: id, avatar: 0, at: 0 } : null)); },
  };
}

describe('a player\'s year: where their best stands', () => {
  it('gives the place, the field and their best', async () => {
    expect(await yearStanding(board(1000), 'p40')).toMatchObject({ place: 41, of: 1000, best: 960 });
  });

  it('gives the runs at the foot of the next slice up', async () => {
    // Place 400 of 1000 is in the top half (Club Level); State Level ends at place 250, on 751 runs.
    expect((await yearStanding(board(1000), 'p399'))?.bars).toEqual({ state: 751 });
    // Place 700 is in neither: Club Level ends at place 500.
    expect((await yearStanding(board(1000), 'p699'))?.bars).toEqual({ club: 501 });
    // Place 50 is State Level: World Class ends at place 100.
    expect((await yearStanding(board(1000), 'p149'))?.bars).toEqual({ world: 901 });
  });

  it('has no step above the top tenth', async () => {
    expect((await yearStanding(board(1000), 'p10'))?.bars).toBeUndefined();
  });

  it('gives no runs to go on a board not ranked by runs', async () => {
    expect((await yearStanding(board(1000), 'p699', false))?.bars).toBeUndefined();
  });

  it('is nothing for a player not on the board', async () => {
    expect(await yearStanding(board(10), 'nobody')).toBeNull();
  });
});

describe('a player\'s year: the answer', () => {
  const id = 'abcdefgh-abcdefghijklmn';
  const boards = { classic: board(500), survive: board(10), team: board(10), super10: board(10) };

  it('refuses an id that is not one, or a year out of range', async () => {
    const recap = memoryRecap();
    expect(await readOwnYear({ recap, boards }, 'nope', 2026)).toBeNull();
    expect(await readOwnYear({ recap, boards }, id, 1999)).toBeNull();
    expect(await readOwnYear({ recap, boards }, id, 'x')).toBeNull();
  });

  it('answers a player with no year yet with no record and no places', async () => {
    const recap = memoryRecap();
    await recap.add(2026, { innings: 4 });
    expect(await readOwnYear({ recap, boards }, id, 2026)).toEqual({ year: 2026, record: null, totals: { innings: 4 }, standings: {} });
  });
});

describe("a player's year: the careers laid over it", () => {
  const id = 'abcdefgh-abcdefghijklmn';
  const boards = { classic: board(500), survive: board(10), team: board(10), super10: board(10) };
  const at = Date.UTC(2026, 10, 20, 8);
  const facts = (runs: number, sixes: number, fours: number) => ({ runs, balls: 30, fours, sixes, fifties: 0, hundreds: 0, won: false });
  // Recorded since 13 October: one Marathon innings and one Blast.
  const recorded = () => foldInnings(foldInnings(null, 'marathon', facts(300, 10, 30), null, at), 'classic', facts(90, 6, 5), null, at + 1000);
  const store = (career: unknown) => ({ async read() { return career === null ? null : { career, name: 'Ayush', avatar: 0 } as never; } });
  const careers = {
    classic: store({ ...emptyBlast(), innings: 120, runs: 9000, balls: 3000, sixes: 500, fours: 700, highest: 180, hundreds: 4 }),
    survive: store(null),
    marathon: store({ ...emptyMarathon(), innings: 40, runs: 29505, balls: 20000, sixes: 1286, fours: 3335, highest: 846, fifties: 30, hundreds: 9 }),
    super10: store({ ...emptySuper10(), innings: 6, runs: 700, balls: 360, sixes: 40, fours: 60, highest: 160, hundreds: 4 }),
  };

  it('adds every mode the careers kept since September, not the record\'s since October', async () => {
    const recap = memoryRecap();
    await recap.write(2026, id, recorded());
    const year = await readOwnYear({ recap, boards, careers }, id, 2026);
    const modes = year!.record!.modes;
    expect(modes.classic).toMatchObject({ innings: 120, runs: 9000, sixes: 500, fours: 700, best: 180, hundreds: 4 });
    expect(modes.marathon).toMatchObject({ innings: 40, runs: 29505, sixes: 1286, fours: 3335, best: 846, fifties: 30 });
    expect(modes.super10).toMatchObject({ innings: 6, runs: 700, best: 160 });
    expect(modes.survive).toBeUndefined();
    expect(year!.record!.innings).toBe(166);
  });

  it('keeps the record where it has more than the career', () => {
    const record = foldInnings(null, 'survive', facts(40, 1, 3), null, at);
    const out = withCareers(record, { survive: { ...emptySurvive(), innings: 0, runs: 0, balls: 0, fours: 0, sixes: 0 } }, 2026)!;
    expect(out.modes.survive).toMatchObject({ innings: 1, runs: 40 });
  });

  it('moves the line for nobody: who has a recap is judged on the record as it was', () => {
    const one = foldInnings(null, 'classic', facts(20, 0, 2), null, at);
    expect(recapEarned(one, 2026)).toBe(false);
    const out = withCareers(one, { classic: { innings: 50, runs: 4000, balls: 2000, fours: 300, sixes: 100 } }, 2026)!;
    expect(out.modes.classic?.runs).toBe(4000);
    expect(recapEarned(out, 2026)).toBe(false);
  });

  it('lays nothing over another year, or over no record', () => {
    const record = recorded();
    expect(withCareers(record, { marathon: { innings: 40, runs: 29505, balls: 1, fours: 1, sixes: 1 } }, 2027)).toBe(record);
    expect(withCareers(null, { marathon: { innings: 40, runs: 29505, balls: 1, fours: 1, sixes: 1 } }, 2026)).toBeNull();
    expect(emptyRecap(at).innings).toBe(0);
  });
});
