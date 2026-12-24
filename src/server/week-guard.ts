import { isWeekMode, type WeekMode } from '../game/week-race.js';
import { isPlayerId } from './board-store.js';
import { recordWeekInnings, type WeekPost, type WeekStore } from './week-store.js';

/**
 * The Weekly Slogger's referee: an innings is worth points only if the store
 * saw it start, and long enough ago for the balls it says were bowled.
 *
 * The browser tells the store as an innings begins (`POST /api/live` with
 * `start`), and the store writes down the time by its own clock. When the
 * innings is counted, that start is taken, once, and held against the balls
 * faced. A request made up by hand has no start behind it; one that opens a
 * start has to wait an innings out for every innings it claims, and there is
 * one start open a mode, so they cannot be waited out side by side.
 *
 * What it does not do is prove the strokes were played: whoever bats a real
 * thirty balls and changes the runs on the way out, or waits the time out,
 * gets past it. That takes the balls themselves replayed on the server, the
 * second phase in the report.
 *
 * Only the week's points are withheld. The innings, the career and the boards
 * are what they always were.
 */

/** How long a start stands: a Marathon left open overnight still finishes. */
export const START_TTL_SECONDS = 24 * 3600;
/** Starts from one address inside `START_WINDOW_SECONDS`, past which they are refused. */
export const START_LIMIT = 600;
export const START_WINDOW_SECONDS = 3600;

/**
 * The least time a ball takes, in milliseconds, for an innings to be believed.
 *
 * The game's own clock sets a floor nobody can bat under: the walk back, the
 * run-up, the flight, the stroke and the call come to about 4.4 seconds a ball
 * in the Blast, 4.1 in Super10 and 3.7 in the Marathon at their very quickest
 * (`tests/week-guard.test.ts` works them out). These are about three fifths of
 * that, so a start that reached the store late, off a phone with no signal at
 * the first ball, still counts if it got through in the first two fifths.
 */
export const BALL_FLOOR_MS: Record<WeekMode, number> = { classic: 2_600, super10: 2_400, marathon: 2_200 };

/** Where the starts are kept. */
export interface StartStore {
  /** An innings begun, in place of any other open in that mode. */
  open(id: string, mode: WeekMode, at: number): Promise<void>;
  /** The open start, handed over once and gone; null when there is none. */
  take(id: string, mode: WeekMode): Promise<number | null>;
  /** How many starts this address has sent inside the window. */
  hits(address: string, windowSeconds: number): Promise<number>;
}

export type StartOutcome = { ok: true } | { ok: false; status: number; reason: string };

/** An innings has begun. */
export async function openStart(store: StartStore, input: { playerId: unknown; mode: unknown; address: string; now: number }): Promise<StartOutcome> {
  if (!isPlayerId(input.playerId)) return { ok: false, status: 400, reason: 'That is not a player.' };
  if (!isWeekMode(input.mode)) return { ok: false, status: 400, reason: 'That mode is not in the race.' };
  if (await store.hits(input.address, START_WINDOW_SECONDS) > START_LIMIT) return { ok: false, status: 429, reason: 'Too many innings from here.' };
  await store.open(input.playerId, input.mode, input.now);
  return { ok: true };
}

/** An innings the week did not take: nobody saw it start, or it was over sooner than it could be batted. */
export interface WeekHeld { held: 'unseen' | 'quick'; mode: WeekMode; runs: number }

export function isHeld(week: WeekPost | WeekHeld): week is WeekHeld {
  return 'held' in week;
}

/**
 * A counted innings, into its week if its start stands up. `pace` scales the
 * floor and is 1 everywhere but the dev server, whose checks write an innings
 * in seconds.
 */
export async function takeWeekInnings(
  week: WeekStore, starts: StartStore,
  input: Omit<Parameters<typeof recordWeekInnings>[1], 'took'> & { balls: number }, pace = 1,
): Promise<WeekPost | WeekHeld | null> {
  const { mode } = input;
  if (!isPlayerId(input.playerId) || !isWeekMode(mode)) return null;
  const began = await starts.take(input.playerId, mode);
  const held = (why: WeekHeld['held']): WeekHeld => ({ held: why, mode, runs: Math.max(0, Math.floor(Number(input.total) || 0)) });
  if (began === null) return held('unseen');
  const took = input.now - began;
  if (took < input.balls * BALL_FLOOR_MS[mode] * pace) return held('quick');
  return recordWeekInnings(week, { ...input, took });
}

/**
 * What an innings is told of the week. One counted now goes into it, and what
 * it was told is kept for a while; one sent again, its answer lost or too slow
 * on the way back, is told the same thing and adds nothing. Before, a repeat
 * was told nothing, and the points the week had taken never showed.
 */
export async function answerWeek(
  week: WeekStore, starts: StartStore, counted: boolean, nonce: string, input: Parameters<typeof takeWeekInnings>[2], pace = 1,
): Promise<WeekPost | WeekHeld | null> {
  if (!isPlayerId(input.playerId) || !isWeekMode(input.mode)) return null;
  if (!counted) return week.recall(input.playerId, nonce);
  const told = await takeWeekInnings(week, starts, input, pace);
  if (told) await week.remember(input.playerId, nonce, told).catch(error => console.error('The week could not keep its answer.', error));
  return told;
}

/** In memory, for the dev server and the tests. */
export function memoryStarts(): StartStore {
  const open = new Map<string, number>(), hits = new Map<string, number>();
  return {
    async open(id, mode, at) { open.set(`${mode}:${id}`, at); },
    async take(id, mode) {
      const key = `${mode}:${id}`, at = open.get(key) ?? null;
      open.delete(key);
      return at;
    },
    async hits(address) { hits.set(address, (hits.get(address) ?? 0) + 1); return hits.get(address)!; },
  };
}
