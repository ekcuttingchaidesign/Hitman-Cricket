/**
 * When the year recap's two ways in are open: the What's new story (`RECAP_STORIES`
 * in `whats-new.ts`, drawn by `RecapStory.ts`) and the pink tile that takes My
 * Profile's place in the pair beside Leaderboards on Choose a mode.
 *
 * December, in India's time, the year's own recap: from the first of the month
 * to the last, then gone, and only for a player with a year to look back on
 * (`RECAP_LIVE`, below). `?recapdoor=1` opens both on any build, any day, for
 * looking at them on a phone: they open the player's own year where there is
 * one, and the preview's big season where there is not.
 */

/** The year being recapped. */
export const RECAP_YEAR = 2026;
const INDIA = 5.5 * 3600_000;
/** Midnight on 1 December and on 1 January, in India. */
export const RECAP_FROM = Date.UTC(RECAP_YEAR, 11, 1) - INDIA;
export const RECAP_UNTIL = Date.UTC(RECAP_YEAR + 1, 0, 1) - INDIA;
/**
 * Whether the doors open for players at all in December. They open only for a
 * player whose own year the store holds and has earned a recap (`hasYear` in
 * `recap-api.ts`, `recapEarned` below): the story waits for it at PLAY and the
 * card goes up when it arrives, so nobody is told their recap is here and opens
 * it on nothing.
 */
export const RECAP_LIVE = true;

/**
 * The line a year has to cross to be made into a recap: five innings and fifty
 * runs, every mode added up. Under it the posters run on nothing (a runs poster
 * of 0 RUNS, a busiest day of one innings), so a player under it, a new one
 * included, is never shown posters: the card says their first recap comes next
 * year, with a key to play (Figma Year Recap page, "Not enough season yet").
 * The line is never shown to them: no target, no meter. One who crosses it in
 * December finds the real card the next time the page loads, and nothing is
 * said about it.
 */
export const RECAP_LINE = { innings: 5, runs: 50 } as const;

/** Whether a year's record has crossed the line (`RECAP_LINE`). */
export function recapEarned(record: { innings: number; modes: Partial<Record<string, { runs: number }>> } | null | undefined): boolean {
  if (!record) return false;
  const runs = Object.values(record.modes).reduce((sum, mode) => sum + (mode?.runs ?? 0), 0);
  return record.innings >= RECAP_LINE.innings && runs >= RECAP_LINE.runs;
}

/** The year after the one recapped, as the card writes it: ’27. */
export const NEXT_SEASON = `’${String(RECAP_YEAR + 1).slice(2)}`;

const door = (() => { try { return new URLSearchParams(location.search).get('recapdoor'); } catch { return null; } })();
/** `?recapdoor=1`: both doors on any day, opening the preview's big season where the player has no year of their own. */
export const RECAP_ASKED = door === '1';
/**
 * `?recapdoor=early` (a few innings in) or `?recapdoor=new` (none yet): the
 * not-this-year card on any day, whatever the player's year, and its screen
 * behind it, for looking at them on a phone.
 */
export const RECAP_EARLY_ASKED: 'few' | 'new' | null = door === 'early' ? 'few' : door === 'new' ? 'new' : null;
const asked = RECAP_ASKED || !!RECAP_EARLY_ASKED;

/** Whether the doors are open at `now`. */
export function recapDoorOpen(now: number, live = RECAP_LIVE, ask = asked): boolean {
  return ask || (live && now >= RECAP_FROM && now < RECAP_UNTIL);
}

/** As the page loaded. */
export const RECAP_DOOR = recapDoorOpen(Date.now());
