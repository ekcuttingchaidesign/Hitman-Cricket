import { describe, expect, it } from 'vitest';
import { readOwnYear, yearStanding } from '../src/server/recap-year';
import { memoryRecap } from '../src/server/recap-store';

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
