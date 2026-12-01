import { API } from './board-api';
import { recapEarned } from './recap-door';
import type { OwnYear } from '../server/recap-year';

export type { OwnYear };

/** How long the recap waits on the store before it stops asking. */
const TIMEOUT_MS = 6000;

/**
 * The player's own year from the store (`/api/profile?recap=<year>&player=`,
 * `readOwnYear` in `src/server/recap-year.ts`): their record, the year's totals
 * and where their best stands on each board. Null when it cannot be had, which
 * keeps the doors shut rather than opening them on nothing.
 */
export async function fetchOwnYear(playerId: string, year: number): Promise<OwnYear | null> {
  const stop = new AbortController();
  const timer = setTimeout(() => stop.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(`${API}/api/profile?recap=${year}&player=${encodeURIComponent(playerId)}`, { signal: stop.signal });
    if (!response.ok) return null;
    const body = await response.json() as OwnYear;
    return body && typeof body === 'object' && 'standings' in body ? body : null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Whether a year has enough to look back on: past the line (`RECAP_LINE` in
 * `recap-door.ts`), five innings and fifty runs. A year the store answered
 * under it is the card's not-this-year state, never a recap.
 */
export const hasYear = (year: OwnYear | null): year is OwnYear & { record: NonNullable<OwnYear['record']> } =>
  !!year?.record && recapEarned(year.record);

/** Which of the card's two states a year the store answered with is: a recap, or not this year (a new player's too). */
export const yearState = (year: OwnYear | null): 'here' | 'early' | null => (year ? (hasYear(year) ? 'here' : 'early') : null);
