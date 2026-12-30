import type { CareerMode } from './career';

/**
 * Hitman Cricket becomes Super Slogger Cricket (the owner's word, 30 December
 * 2026): what the notice on Choose a mode and its What's new story say, and
 * when they stand (`RenameStory.ts`; Figma Year Recap page, "Important January
 * Update"). Only the name and the address change.
 *
 * They only tell it. Nothing here moves anybody: the hand-over from
 * `hitmancricket.in` to the new address, which is what keeps a player's record
 * with them, is `move-house.ts`'s and has to be live before the name changes.
 */
export const NEW_NAME = 'Super Slogger Cricket';
export const NEW_ADDRESS = 'supersloggercricket.com';

const INDIA = 5.5 * 3600_000;
/** From the day it went up, in the recap's place, to the end of the January it is named for, in India. */
export const RENAME_FROM = Date.UTC(2026, 11, 30) - INDIA;
export const RENAME_UNTIL = Date.UTC(2027, 1, 1) - INDIA;
export const renameOn = (now = Date.now()) => now >= RENAME_FROM && now < RENAME_UNTIL;

/**
 * Whose career card the story's last page shows: the mode this browser has
 * batted most, the Blast where that is a tie or nothing. Never Super10's,
 * whose card carries its own mark and not the game's.
 */
export function careerModeToShow(innings: Record<Exclude<CareerMode, 'super10'>, number>): Exclude<CareerMode, 'super10'> {
  return (['classic', 'survive', 'marathon'] as const).reduce((best, mode) => (innings[mode] > innings[best] ? mode : best));
}
