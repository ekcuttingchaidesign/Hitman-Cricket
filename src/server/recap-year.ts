import { isPlayerId, type BoardStore } from './board-store.js';
import type { RecapStore } from './recap-store.js';
import type { CareerStore } from './career-store.js';
import type { BlastCareer, CareerMode, MarathonCareer, Super10Career, SurviveCareer } from '../game/career.js';
import { withCareers, type CareerFigures, type YearRecap } from '../game/recap.js';

/**
 * A player's own year, for the recap (`recapPosters` in `src/game/recap-view.ts`
 * says what it is made into): their record, the year's totals for everybody,
 * and where their best stands on each mode's board. Answered by
 * `/api/profile?recap=<year>&player=<id>`, inside the profile function: the
 * Hobby plan stops a deployment at twelve functions, and this is the
 * thirteenth thing. Only ever the asking player's own year, by their id.
 */

/** Where a best stands, for the you-against-everyone poster: `Standing` in `recap-view.ts`. */
export interface YearStanding {
  place: number;
  of: number;
  best?: number;
  /** The runs it takes to stand in the next slice up, where there is one and the board ranks by runs. */
  bars?: Partial<Record<'world' | 'state' | 'club', number>>;
}

export interface OwnYear {
  year: number;
  record: YearRecap | null;
  totals: Record<string, number>;
  standings: Partial<Record<CareerMode, YearStanding>>;
}

type RunsBoard = Pick<BoardStore<{ runs: number }>, 'standing' | 'slice' | 'rows'>;

/** The slices the poster draws, best first, by the share of the field each holds: the top tenth, quarter and half. */
const SLICES = [['world', .1], ['state', .25], ['club', .5]] as const;

/**
 * One board's standing for the poster: the place and the field, the player's
 * best runs, and the runs that stand at the foot of the next slice up — the
 * last place inside it — so the poster can say how far away it is. `byRuns` is
 * false for a board ranked on something else first (Survival ranks surviving
 * before runs), where runs to go would be a wrong sum, so it gets no bar.
 */
export async function yearStanding(board: RunsBoard, id: string, byRuns = true): Promise<YearStanding | null> {
  const standing = await board.standing(id);
  if (standing.rank === null || standing.total < 1) return null;
  const place = standing.rank, of = standing.total;
  const [own] = await board.rows([id]);
  const out: YearStanding = { place, of, ...(own ? { best: own.runs } : {}) };
  if (!byRuns || !own) return out;
  // The slice they are in is the first whose cut-off they are inside; the one above it is the next step.
  const inside = SLICES.findIndex(([, share]) => place <= Math.floor(of * share));
  const next = inside === -1 ? SLICES[SLICES.length - 1] : inside > 0 ? SLICES[inside - 1] : null;
  if (!next) return out;
  const last = Math.floor(of * next[1]);
  if (last < 1 || last >= place) return out;
  const [at] = await board.slice(last - 1, 1);
  const [row] = at ? await board.rows([at.id]) : [null];
  return row ? { ...out, bars: { [next[0]]: row.runs } } : out;
}

/** The careers a year can be laid over (`withCareers`), one store a mode. */
export interface YearCareers {
  classic: Pick<CareerStore<BlastCareer>, 'read'>;
  survive: Pick<CareerStore<SurviveCareer>, 'read'>;
  marathon: Pick<CareerStore<MarathonCareer>, 'read'>;
  super10: Pick<CareerStore<Super10Career>, 'read'>;
}

/** Each mode's career as the year's record counts it: the best is an innings total, as the record's is. */
async function careerFigures(careers: YearCareers, id: string): Promise<Partial<Record<CareerMode, CareerFigures | null>>> {
  const read = <C>(store: Pick<CareerStore<C>, 'read'>) => store.read(id).then(held => held?.career ?? null).catch(() => null);
  const [classic, survive, marathon, super10] = await Promise.all([
    read(careers.classic), read(careers.survive), read(careers.marathon), read(careers.super10),
  ]);
  const base = (c: { innings: number; runs: number; balls: number; fours: number; sixes: number }) =>
    ({ innings: c.innings, runs: c.runs, balls: c.balls, fours: c.fours, sixes: c.sixes });
  return {
    classic: classic && { ...base(classic), best: classic.highest, hundreds: classic.hundreds },
    survive: survive && { ...base(survive), wins: survive.wins },
    marathon: marathon && { ...base(marathon), best: marathon.highest, fifties: marathon.fifties, hundreds: marathon.hundreds },
    super10: super10 && { ...base(super10), best: super10.highest, hundreds: super10.hundreds },
  };
}

/** The years the recap can be asked for. */
const YEARS = { from: 2025, to: 2100 };

/** The player's own year, or null for an id or year that is not one. */
export async function readOwnYear(
  stores: { recap: RecapStore; boards: Record<'classic' | 'survive' | 'team' | 'super10', RunsBoard>; careers?: YearCareers },
  playerId: unknown, year: unknown,
): Promise<OwnYear | null> {
  const y = Number(year);
  if (!isPlayerId(playerId) || !Number.isInteger(y) || y < YEARS.from || y > YEARS.to) return null;
  const { recap, boards } = stores;
  const [held, careers, totals, classic, super10, marathon, survive] = await Promise.all([
    recap.read(y, playerId),
    stores.careers ? careerFigures(stores.careers, playerId) : Promise.resolve({}),
    recap.readTotals(y).catch(() => ({})),
    yearStanding(boards.classic, playerId).catch(() => null),
    yearStanding(boards.super10, playerId).catch(() => null),
    yearStanding(boards.team, playerId).catch(() => null),
    yearStanding(boards.survive, playerId, false).catch(() => null),
  ]);
  const record = withCareers(held, careers, y);
  const standings: OwnYear['standings'] = {};
  for (const [mode, one] of [['classic', classic], ['super10', super10], ['marathon', marathon], ['survive', survive]] as const) {
    if (one) standings[mode] = one;
  }
  return { year: y, record, totals, standings };
}
