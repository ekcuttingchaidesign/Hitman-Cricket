/**
 * The Weekly Slogger Leaderboard, asked of the store (`/api/board?week=1`,
 * `week-store.ts`): a week's board and its result, and one player's own week.
 * A week fetched a few seconds ago is handed back rather than asked again, so
 * opening Choose a mode and then the board is one request.
 */

import type { PlayerWeek, WeekAnswer } from '../server/week-store';
import { API } from './board-api';
import { GRACE_MS } from './week-race';
import type { WeekAgo } from './week-view';

const FRESH_MS = 20_000;
const TIMEOUT_MS = 8_000;

const weeks: Partial<Record<WeekAgo, { at: number; answer: WeekAnswer }>> = {};
const mine: Partial<Record<WeekAgo, { at: number; player: string; week: PlayerWeek }>> = {};

async function ask<T>(url: string): Promise<T | null> {
  const stop = new AbortController();
  const timer = setTimeout(() => stop.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(url, { signal: stop.signal });
    return response.ok ? await response.json() as T : null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

const isAnswer = (body: unknown): body is WeekAnswer =>
  !!body && typeof body === 'object' && 'board' in body && Array.isArray((body as WeekAnswer).board?.rows);

/** A week's board, `ago` weeks back; null when the store is out of reach. */
export async function fetchWeek(ago: WeekAgo = 0, force = false): Promise<WeekAnswer | null> {
  const held = weeks[ago];
  if (!force && held && Date.now() - held.at < FRESH_MS) return held.answer;
  const body = await ask<unknown>(`${API}/api/board?week=1${ago ? `&ago=${ago}` : ''}`);
  if (!isAnswer(body)) return held?.answer ?? null;
  weeks[ago] = { at: Date.now(), answer: body };
  if (ago === 0) {
    // Last week's Slogger, until this one is settled: an old copy of a week already over says nobody.
    reign = body.last?.winner ? { handle: body.last.winner, until: body.board.endsAt + GRACE_MS } : null;
    for (const heard of listeners) heard();
  }
  return body;
}

let reign: { handle: string; until: number } | null = null;
const listeners = new Set<() => void>();
/** The reigning Slogger of the Week's handle, as the week's board last said; null before it has, and once their week is over. */
export function reigningSlogger(now = Date.now()): string | null {
  return reign && now < reign.until ? reign.handle : null;
}
/** Told whenever the week's board has answered; answers the way to stop. */
export function onReign(heard: () => void): () => void {
  listeners.add(heard);
  return () => { listeners.delete(heard); };
}

/** The player's own week, never cached at the edge; null with no player or no answer. */
export async function fetchMyWeek(player: string | null, ago: WeekAgo = 0, force = false): Promise<PlayerWeek | null> {
  if (!player) return null;
  const held = mine[ago];
  if (!force && held && held.player === player && Date.now() - held.at < FRESH_MS) return held.week;
  const body = await ask<PlayerWeek>(`${API}/api/board?week=1&player=${encodeURIComponent(player)}${ago ? `&ago=${ago}` : ''}`);
  if (!body || typeof body.points !== 'number') return null;
  mine[ago] = { at: Date.now(), player, week: body };
  return body;
}

/** Forgets what was held, after an innings the week has just counted. */
export function forgetWeek() {
  for (const key of Object.keys(weeks)) delete weeks[Number(key) as WeekAgo];
  for (const key of Object.keys(mine)) delete mine[Number(key) as WeekAgo];
}
