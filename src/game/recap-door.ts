/**
 * When the year recap's two ways in are open: the What's new story (`RECAP_STORIES`
 * in `whats-new.ts`, drawn by `RecapStory.ts`) and the pink tile that takes My
 * Profile's place in the pair beside Leaderboards on Choose a mode.
 *
 * December, in India's time, the year's own recap: from the first of the month
 * to the last, then gone. Neither opens for a player until the recap reads the
 * player's own year from the store (`RECAP_LIVE`): today it is the preview's
 * made-up seasons, and a door that opened Kabir's year for everybody would be
 * worse than no door. `?recapdoor=1` opens both on any build, any day, for
 * looking at them on a phone; they open the preview's big season.
 */

/** The year being recapped. */
export const RECAP_YEAR = 2026;
const INDIA = 5.5 * 3600_000;
/** Midnight on 1 December and on 1 January, in India. */
export const RECAP_FROM = Date.UTC(RECAP_YEAR, 11, 1) - INDIA;
export const RECAP_UNTIL = Date.UTC(RECAP_YEAR + 1, 0, 1) - INDIA;
/** Whether the recap reads the player's own year. Until then the doors stay shut but for the switch. */
export const RECAP_LIVE = false;

const asked = (() => { try { return new URLSearchParams(location.search).get('recapdoor') === '1'; } catch { return false; } })();

/** Whether the doors are open at `now`. */
export function recapDoorOpen(now: number, live = RECAP_LIVE, ask = asked): boolean {
  return ask || (live && now >= RECAP_FROM && now < RECAP_UNTIL);
}

/** As the page loaded. */
export const RECAP_DOOR = recapDoorOpen(Date.now());
