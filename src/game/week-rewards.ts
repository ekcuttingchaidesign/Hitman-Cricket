import { WEEKLY_BAT_IDS, WEEKLY_OUTFIT_IDS, type BatId, type OutfitId } from './dressing-ids.js';

/**
 * What the Weekly Slogger Leaderboard hands out: forty-one kits and bats, on
 * the Dressing Room's WEEKLY tab (Figma section 12B, `1768:14553`), in the
 * order the owner ranked them.
 *
 * Nothing is dropped by the calendar and nothing is ever missed: each piece
 * has a figure of the player's own to reach, so the shelf lasts a regular
 * player most of a year however late they start, and needs no new art a week.
 *
 *  - `weeks`: weeks batted on three days or more, never reset, a gap costing
 *    nothing. One a week for the first ten, then one every second week.
 *  - `top3`: finishes in a week's top three, a win included.
 *  - `crowns`: weeks won. All six are the reigning Slogger's to wear until the
 *    next Monday, and each win keeps one of them for good.
 *
 * What is owned is worked out from the three counts every time, as the rest of
 * the room's shelves are from the careers, so a week taken off somebody
 * (`voidWeek`) takes its reward with it.
 */
export type RewardBy = 'weeks' | 'top3' | 'crowns';
export type WeeklyKitId = typeof WEEKLY_OUTFIT_IDS[number];
export type WeeklyBatId = typeof WEEKLY_BAT_IDS[number];
export interface Reward { shelf: 'kit' | 'bat'; id: WeeklyKitId | WeeklyBatId; by: RewardBy; of: number }

/** Days batted in a week that make it one of the weeks that count. */
export const DAYS_A_WEEK = 3;

const WEEKS: readonly string[] = [
  // One a week.
  'laced', 'panther', 'undisputed', 'sakura', 'candy', 'vendetta', 'phoenix', 'dragonfire', 'fullthrottle', 'blueblood',
  // One every second week.
  'mwah', 'hyperdrive', 'micdrop', 'spartan', 'oktober', 'kraken', 'gunpowder', 'retro', 'metal', 'samurai', 'imperial', 'phantom', 'solaris', 'emerald', 'outlaw', 'trident',
];
const TOP3: readonly (readonly [string, number])[] = [
  ['glitch', 1], ['ghost', 2], ['cyclone', 3], ['redline', 5], ['flex', 7], ['threesixty', 9], ['devils', 12], ['ace', 15], ['koi', 20],
];
const CROWNS: readonly string[] = ['supernova', 'aura', 'prism', 'rambla', 'miami', 'majesty'];

const reward = (id: string, by: RewardBy, of: number): Reward =>
  ({ shelf: (WEEKLY_BAT_IDS as readonly string[]).includes(id) ? 'bat' : 'kit', id: id as Reward['id'], by, of });

/** Every reward, in the order the tab runs. */
export const REWARDS: readonly Reward[] = [
  ...WEEKS.map((id, i) => reward(id, 'weeks', i < 10 ? i + 1 : 12 + (i - 10) * 2)),
  ...TOP3.map(([id, of]) => reward(id, 'top3', of)),
  ...CROWNS.map((id, i) => reward(id, 'crowns', i + 1)),
];
export const rewardsBy = (by: RewardBy) => REWARDS.filter(one => one.by === by);
const byId = new Map(REWARDS.map(one => [one.id as string, one]));
/** The reward an id names, or null for anything off the rest of the room's shelves. */
export const rewardOf = (id: string): Reward | null => byId.get(id) ?? null;

/** Everything a reward is read off. */
export interface WeekCounts {
  weeks: number; top3: number; crowns: number;
  /** They are the reigning Slogger of the Week. */
  champion: boolean;
  /** Days batted in the week that is on. */
  days: number;
}
export const NO_WEEKS: WeekCounts = { weeks: 0, top3: 0, crowns: 0, champion: false, days: 0 };

/** Theirs for good. */
export const rewardKept = (one: Reward, counts: WeekCounts) => counts[one.by] >= one.of;
/** On loan: the reigning Slogger's till Monday, and not kept. */
export const rewardLent = (one: Reward, counts: WeekCounts) => one.by === 'crowns' && counts.champion && !rewardKept(one, counts);

/** The next one the weeks batted bring; null once they have all come. */
export const nextWeekly = (counts: WeekCounts): Reward | null => rewardsBy('weeks').find(one => !rewardKept(one, counts)) ?? null;
/** Days still to bat for the next one, while this week can bring it; null when it takes more weeks than this one. */
export function daysToNext(counts: WeekCounts): number | null {
  const next = nextWeekly(counts);
  return next && next.of === counts.weeks + 1 && counts.days < DAYS_A_WEEK ? DAYS_A_WEEK - counts.days : null;
}

const times = (n: number) => n === 1 ? '' : `, ${n} times`;
/** What a reward takes, in a line. */
export function rewardText(one: Reward): string {
  if (one.by === 'weeks') return `Bat 3 days a week${times(one.of)}`;
  if (one.by === 'top3') return `Finish a week in the top 3${times(one.of)}`;
  return one.of === 1 ? 'Win a week' : `Win ${one.of} weeks, keep it`;
}
/** And what earned it, once it has been. */
export function rewardLine(one: Reward): string {
  if (one.by === 'weeks') return `${one.of} ${one.of === 1 ? 'week' : 'weeks'} batted`;
  if (one.by === 'top3') return `${one.of} top 3 ${one.of === 1 ? 'finish' : 'finishes'}`;
  return `${one.of} ${one.of === 1 ? 'week' : 'weeks'} won`;
}

export type { BatId, OutfitId };
