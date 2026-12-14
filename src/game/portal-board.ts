import { gameStore } from './store.js';

/**
 * The portal's leaderboard: the Blast's best innings of the week, kept by
 * Playgama's Bridge (its SaaS leaderboard `blast_best`, read through
 * `readBoard` in `bridge.ts`). The week is the Bridge's own, Monday 00:00 UTC.
 *
 * What the game keeps of it is small and on the device: the player's best
 * this week, so a place can be worked out without asking who the player is
 * (a portal's guest has no name), and the place last shown, so the tile can
 * say how far it moved.
 */
export const BLAST_BOARD = 'blast_best';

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
  /** The player's best Blast innings this week, nought before the first. */
  best: number;
  /** The place the tile last showed, null when it showed none. */
  shown: number | null;
}

const KEY = 'ss-board';
export function readBoardHeld(now = new Date()): BoardHeld {
  const week = weekOf(now), fresh: BoardHeld = { week, best: 0, shown: null };
  try {
    const raw = JSON.parse(gameStore.getItem(KEY) ?? 'null') as Partial<BoardHeld> | null;
    if (!raw || raw.week !== week) return fresh;
    return { week, best: Number.isFinite(raw.best) ? Math.max(0, Math.floor(raw.best!)) : 0, shown: typeof raw.shown === 'number' && raw.shown > 0 ? Math.floor(raw.shown) : null };
  } catch { return fresh; }
}
function write(held: BoardHeld) { try { gameStore.setItem(KEY, JSON.stringify(held)); } catch { /* Played on, kept nowhere. */ } }

/** A finished Blast innings: the week's best moves if it beat it. Returns what is held now. */
export function noteScore(score: number, now = new Date()): BoardHeld {
  const held = readBoardHeld(now);
  const next = { ...held, best: Math.max(held.best, Math.max(0, Math.floor(score))) };
  write(next);
  return next;
}
/** The place the tile has now shown, for the next look to measure from. */
export function noteShown(rank: number | null, now = new Date()) { write({ ...readBoardHeld(now), shown: rank }); }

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
export function standingOf(entries: readonly BoardEntry[], best: number, shown: number | null): Standing {
  const scores = entries.map(entry => entry.score).filter(score => Number.isFinite(score)).sort((a, b) => b - a);
  if (best <= 0) return { rank: null, moved: 0, line: scores.length ? 'Bat a Blast to get on' : 'Be the first on it' };
  const lowest = scores[scores.length - 1];
  if (scores.length >= LIST_FULL && best < lowest) return { rank: null, moved: 0, line: `Score ${lowest + 1} to get on` };
  const ahead = scores.filter(score => score > best);
  const rank = ahead.length + 1;
  const moved = shown ? shown - rank : 0;
  if (rank === 1) {
    // Everybody else: the list less one row at the player's own score, which is theirs.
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
