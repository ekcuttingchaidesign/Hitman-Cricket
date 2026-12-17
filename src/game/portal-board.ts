import { gameStore } from './store.js';

/**
 * The portal's leaderboards: a mode's best innings of the week, kept by
 * Playgama's Bridge (its SaaS leaderboards, read through `readBoard` in
 * `bridge.ts`). Three modes have one, each its own (`BOARDS`): the Blast's
 * total, Super10's team total and the Test Marathon's team total; Test
 * Survival is a solo challenge, with no board (the owner's call, 15 Dec 2026).
 * The week is the Bridge's own, Monday 00:00 UTC.
 *
 * What the game keeps of them is small and on the device, a board at a time:
 * the player's best this week, so a place can be worked out without asking
 * who the player is (a portal's guest has no name), and the place last shown,
 * so the tile can say how far it moved.
 */
export type BoardMode = 'CLASSIC' | 'SUPER10' | 'MARATHON';
export interface BoardDef { mode: BoardMode; id: string; name: string }
/** The boards, in the owner's order of the modes. Their ids are the console's and never change. */
export const BOARDS: readonly BoardDef[] = [
  { mode: 'CLASSIC', id: 'blast_best', name: 'Blast' },
  { mode: 'SUPER10', id: 'super10_best', name: 'Super10' },
  { mode: 'MARATHON', id: 'marathon_best', name: 'Marathon' },
];
export const BLAST_BOARD = 'blast_best';
/** A mode's board, or null for a mode with none (Test Survival). */
export function boardOf(mode: string | null | undefined): BoardDef | null {
  return BOARDS.find(board => board.mode === mode) ?? null;
}

export interface BoardEntry { id: string; name: string; photo: string; score: number; rank: number }

/** The Monday a moment's week began on, UTC, as YYYY-MM-DD. */
export function weekOf(now: Date): string {
  const day = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  day.setUTCDate(day.getUTCDate() - ((day.getUTCDay() + 6) % 7));
  return day.toISOString().slice(0, 10);
}

/** How long until the week turns over, in whole days, at least one. */
export function daysLeft(now: Date): number {
  const next = new Date(`${weekOf(now)}T00:00:00Z`).getTime() + 7 * 86_400_000;
  return Math.max(1, Math.ceil((next - now.getTime()) / 86_400_000));
}

export interface BoardHeld {
  week: string;
  /** The player's best innings on this board this week, nought before the first. */
  best: number;
  /** The place the tile last showed, null when it showed none. */
  shown: number | null;
}

const KEY = 'ss-board';
type Kept = { week: string; boards: Record<string, { best: number; shown: number | null }> };
function readAll(week: string): Kept {
  const fresh: Kept = { week, boards: {} };
  try {
    const raw = JSON.parse(gameStore.getItem(KEY) ?? 'null') as (Partial<Kept> & { best?: number; shown?: number | null }) | null;
    if (!raw || raw.week !== week) return fresh;
    // Kept before there was more than one board: that was the Blast's.
    const boards = raw.boards ?? { [BLAST_BOARD]: { best: raw.best ?? 0, shown: raw.shown ?? null } };
    const clean: Kept['boards'] = {};
    for (const [id, one] of Object.entries(boards)) {
      clean[id] = {
        best: Number.isFinite(one?.best) ? Math.max(0, Math.floor(one.best)) : 0,
        shown: typeof one?.shown === 'number' && one.shown > 0 ? Math.floor(one.shown) : null,
      };
    }
    return { week, boards: clean };
  } catch { return fresh; }
}
function write(kept: Kept) { try { gameStore.setItem(KEY, JSON.stringify(kept)); } catch { /* Played on, kept nowhere. */ } }

export function readBoardHeld(board: string, now = new Date()): BoardHeld {
  const week = weekOf(now), one = readAll(week).boards[board];
  return { week, best: one?.best ?? 0, shown: one?.shown ?? null };
}

/** A finished innings on a board's mode: the week's best moves if it beat it. Returns what is held now. */
export function noteScore(board: string, score: number, now = new Date()): BoardHeld {
  const week = weekOf(now), kept = readAll(week), was = kept.boards[board] ?? { best: 0, shown: null };
  kept.boards[board] = { ...was, best: Math.max(was.best, Math.max(0, Math.floor(score))) };
  write(kept);
  return { week, ...kept.boards[board] };
}
/** The place the tile has now shown for a board, for the next look to measure from. */
export function noteShown(board: string, rank: number | null, now = new Date()) {
  const week = weekOf(now), kept = readAll(week);
  kept.boards[board] = { best: kept.boards[board]?.best ?? 0, shown: rank };
  write(kept);
}

/** "a Blast", "a Super10", "a Marathon": what the way onto a board says to bat. */
const a = (mode: BoardMode) => `a ${boardOf(mode)!.name}`;

/**
 * A board's rows as the game shows and counts them: a score of 0 is no place
 * on a board. A duck was posted and stood at #1 on an empty week while the
 * tile, which knows a best of 0 is nothing, said UNRANKED (Playgama QA of v24,
 * FN-10). Nothing of 0 is posted now, and a row of 0 already there is passed over.
 */
export function onBoard<T extends { score: number }>(entries: readonly T[]): T[] {
  return entries.filter(entry => Number.isFinite(entry.score) && entry.score > 0);
}

/**
 * A board's rows as the game draws them: best first, each numbered by where it
 * stands, never by the platform's `rank`. That one is dense, a tie sharing a
 * place (two players on 6 both #3, the next on 4 #4), and it orders a tie as it
 * likes: v27's QA saw two #3s on the Blast's week and the tile saying #4 beside
 * a row numbered #2 in Super10. One order, numbered one to the end, is what the
 * tile counts in too (`standingOf`).
 *
 * A tie is held by whoever held it: the player (`me`, the platform's id) stands
 * behind every row level with them, so a score has to be beaten to be passed.
 * The platform handed a new 6 back first of three and the board put it ahead of
 * the two already there (v28's QA, FN-10). It says nothing of when a score was
 * made, so the others in a tie go by id: the same order on every read and every
 * device, where the platform's own changed from one read to the next.
 */
export function boardOrder<T extends { score: number; id?: string }>(rows: readonly T[], me: string | null = null): (T & { place: number })[] {
  const last = (row: T) => (me && row.id === me ? 1 : 0);
  return [...rows].filter(row => Number.isFinite(row.score))
    .sort((a, b) => b.score - a.score || last(a) - last(b) || String(a.id ?? '').localeCompare(String(b.id ?? '')))
    .map((row, at) => ({ ...row, place: at + 1 }));
}

/** The player's best on a board: the device's, or their own row's where the platform's id finds a higher one. */
export function bestOn(entries: readonly Pick<BoardEntry, 'id' | 'score'>[], held: number, me: string | null): number {
  const own = me ? entries.find(entry => entry.id === me) : undefined;
  return Math.max(held, own && own.score > 0 ? own.score : 0);
}

export interface Standing {
  /** The place, or null: no score this week, or below the list the board gives. */
  rank: number | null;
  /** Places gained since the last look (lost, when negative); nought when either is unknown. */
  moved: number;
  /** What it takes next, in a line. */
  line: string;
}

/** A list this long is taken to be cut off: a best below its last score has no place on it. */
export const LIST_FULL = 10;

/**
 * Where a best stands among the board's entries. The player's own row may or
 * may not be among them yet (a post takes a moment), so the place is counted
 * from the scores above theirs, never looked up by id.
 */
export function standingOf(entries: readonly (Pick<BoardEntry, 'score'> & { id?: string })[], best: number, shown: number | null, mode: BoardMode = 'CLASSIC', me: string | null = null): Standing {
  const scores = entries.map(entry => entry.score).filter(score => Number.isFinite(score)).sort((a, b) => b - a);
  if (best <= 0) return { rank: null, moved: 0, line: scores.length ? `Bat ${a(mode)} to get on` : 'Be the first on it' };
  const lowest = scores[scores.length - 1];
  if (scores.length >= LIST_FULL && best < lowest) return { rank: null, moved: 0, line: `Score ${lowest + 1} to get on` };
  // A tie goes to whoever held it: with the platform's id the player stands
  // behind every row level with them, posted or not, as the board draws them
  // (`boardOrder`; Playgama QA of v25 and v28, FN-10). With no id, a level row
  // may be theirs.
  const order = boardOrder(entries, me);
  const own = me ? order.findIndex(entry => entry.id === me && entry.score === best) : -1;
  const ahead = !me ? scores.filter(score => score > best)
    : own >= 0 ? order.slice(0, own).map(entry => entry.score)
    : scores.filter(score => score >= best);
  const rank = ahead.length + 1;
  const moved = shown ? shown - rank : 0;
  if (rank === 1) {
    // Everybody else: the list less one row at the player's own score, which is theirs.
    // (With an id, nobody level with them stands behind them at #1.)
    const others = [...scores];
    const mine = others.indexOf(best);
    if (mine >= 0) others.splice(mine, 1);
    if (!others.length) return { rank, moved, line: 'First on the board' };
    const clear = best - others[0];
    return { rank, moved, line: clear > 0 ? `${clear} ${clear === 1 ? 'run' : 'runs'} clear of #2` : 'Level with #2' };
  }
  const above = ahead[ahead.length - 1];
  return { rank, moved, line: `Score ${above + 1} to take #${rank - 1}` };
}

/** What the boards' dock (and the wide strip) says: where the player is, or what gets them on. */
export interface Dock { rank: number | null; line: string; detail: string; score: number | null }

/**
 * The dock's line for a board as drawn: `rows` best first (null while asked
 * for), `mine` the player's own row among them (-1 for none), `best` their
 * best this week as the device keeps it. A best the rows do not carry yet (a
 * post takes a moment) is placed by the scores above it, as the tile's is,
 * and with the platform's id (`me`) behind any score level with it.
 */
export function dockOf(board: Pick<BoardDef, 'mode' | 'name'>, tab: 'weekly' | 'permanent', rows: readonly { rank: number; score: number }[] | null, mine: number, best: number, reset: string, me: string | null = null): Dock {
  const not = `Not on the ${board.name} board yet`, when = tab === 'weekly' ? 'this week' : 'all time';
  if (!rows) return { rank: null, line: best > 0 && tab === 'weekly' ? 'Finding your place' : not, detail: tab === 'weekly' ? reset : 'All time', score: null };
  if (mine >= 0 && rows[mine]) {
    const row = rows[mine], above = rows[mine - 1];
    const gap = above ? above.score - row.score : 0;
    const next = !above ? standingOf(rows, row.score, null, board.mode).line
      : gap > 0 ? `${gap} behind #${above.rank}` : `Level with #${above.rank}`;
    return { rank: row.rank, line: `You are #${row.rank} on the ${board.name} board`, detail: `${row.score} runs · ${next} · ${when}`, score: row.score };
  }
  // With an id and no row of theirs yet, a row level with their best was there first (`standingOf`).
  const standing = standingOf(rows, tab === 'weekly' ? best : 0, null, board.mode, me);
  if (standing.rank !== null) return { rank: standing.rank, line: `You are #${standing.rank} on the ${board.name} board`, detail: `${best} runs · ${standing.line} · ${when}`, score: best };
  return { rank: null, line: not, detail: tab === 'weekly' ? `${standing.line} · ${reset}` : standing.line, score: tab === 'weekly' && best > 0 ? best : null };
}
