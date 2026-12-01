import { API } from './board-api';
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

/** Whether a year has anything to look back on: one innings counted in it at least. */
export const hasYear = (year: OwnYear | null): year is OwnYear & { record: NonNullable<OwnYear['record']> } =>
  !!year?.record && year.record.innings > 0;
