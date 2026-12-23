import { NO_WEEKS, type WeekCounts } from './week-rewards';
import { weekOf } from './knockout-points';

/**
 * The counts the weekly rewards are worked out from, as the store last told
 * this browser: the batter is dressed before it has answered, and a player
 * with no signal still walks out in what they won. The store's word is the
 * record; this is only the copy, and it is one player's.
 */
const KEY = 'hitman-week-rewards';
interface Held { player: string; weeks: number; top3: number; crowns: number; days: number; week: string; until: number }

/** What the store says of a player's rewards, on their standing and on an innings the week has counted. */
export interface RewardNews {
  weeks: number; top3: number; crowns: number;
  /** Days batted in `week`, the one that is on. */
  days: number; week: string;
  /** When their reign as Slogger ends, 0 where they are not; left out where the answer cannot say. */
  until?: number;
}

const read = (): Held | null => {
  try {
    const held = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Held | null;
    return held && typeof held === 'object' && typeof held.player === 'string' ? held : null;
  } catch { return null; }
};
const count = (n: unknown) => Math.max(0, Math.floor(Number(n) || 0));

/** A player's counts as they stand at `now`: none for anybody but the player they are of. */
export function heldRewards(player: string | null, now = Date.now()): WeekCounts {
  const held = read();
  if (!held || !player || held.player !== player) return NO_WEEKS;
  return {
    weeks: count(held.weeks), top3: count(held.top3), crowns: count(held.crowns),
    champion: count(held.until) > now, days: held.week === weekOf(now) ? count(held.days) : 0,
  };
}

/** Takes up what the store said; says whether it changed anything. */
export function noteRewards(player: string | null, news: RewardNews): boolean {
  if (!player || !Number.isFinite(news.weeks)) return false;
  const before = read(), same = before?.player === player ? before : null;
  const next: Held = {
    player, weeks: count(news.weeks), top3: count(news.top3), crowns: count(news.crowns),
    // An answer about a week gone by says nothing of the days in this one.
    ...(same && same.week > news.week ? { days: same.days, week: same.week } : { days: count(news.days), week: news.week }),
    until: news.until === undefined ? same?.until ?? 0 : count(news.until),
  };
  if (JSON.stringify(next) === JSON.stringify(same)) return false;
  try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* For this visit the store is asked again. */ }
  return true;
}
