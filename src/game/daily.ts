import { gameStore } from './store.js';
/**
 * The portal build's daily challenge (Figma "For game portals", v14: the
 * daily challenge and a target to beat). One challenge a day, the same for
 * everybody on that date, doable in one Blast innings of thirty balls; done
 * the ball it happens, kept on the device as the careers are. Days in a row
 * with it done are a streak, and a missed day starts the streak again from
 * nought: no free miss (the owner's call, 9 Dec 2026). A streak of three
 * unlocks Electric and of seven Reign, the ladder's own items, ahead of their
 * usual targets.
 *
 * Aimed at D1 retention, where the mobile score lost its point in Basic
 * Launch: the end card says what tomorrow brings.
 */

/** One ball, as much of it as a challenge reads. */
export interface DailyBall { runs: number; isWicket: boolean }

export interface Progress {
  /** How far along, in the challenge's own count. */
  now: number;
  done: boolean;
  /** Out of reach in this innings (a six in the first over, after it). */
  gone?: boolean;
}

export interface Challenge {
  id: string;
  /** As the cover and the end card say it. */
  title: string;
  /** As the tile on Choose a mode says it: a few words, one line. */
  short: string;
  /** As the chip under the scoreboard says it, in capitals. */
  chip: string;
  /** What `now` counts up to. */
  of: number;
  /** What is counted, one and many, for "2 more sixes". */
  unit: readonly [string, string];
  progress(balls: readonly DailyBall[], totalBalls: number): Progress;
}

const sum = (balls: readonly DailyBall[]) => balls.reduce((a, b) => a + b.runs, 0);
const count = (balls: readonly DailyBall[], runs: number) => balls.filter(b => b.runs === runs).length;
const reach = (now: number, of: number): Progress => ({ now: Math.min(now, of), done: now >= of });
const RUNS = ['run', 'runs'] as const, SIXES = ['six', 'sixes'] as const, FOURS = ['four', 'fours'] as const, BALLS = ['ball', 'balls'] as const;

/** Most in a row of a kind of ball. */
function longestRun(balls: readonly DailyBall[], runs: number) {
  let best = 0, now = 0;
  for (const b of balls) { now = b.runs === runs ? now + 1 : 0; best = Math.max(best, now); }
  return best;
}

/** The most runs off any one over of six. */
function bestOver(balls: readonly DailyBall[]) {
  let best = 0;
  for (let i = 0; i < balls.length; i += 6) best = Math.max(best, sum(balls.slice(i, i + 6)));
  return best;
}

export const CHALLENGES: readonly Challenge[] = [
  { id: 'sixes3', short: 'Hit 3 sixes', title: 'Hit 3 sixes in one innings', chip: '3 SIXES', of: 3, unit: SIXES, progress: b => reach(count(b, 6), 3) },
  { id: 'runs40', short: 'Score 40', title: 'Score 40 in one innings', chip: '40 RUNS', of: 40, unit: RUNS, progress: b => reach(sum(b), 40) },
  { id: 'fours5', short: 'Hit 5 fours', title: 'Hit 5 fours in one innings', chip: '5 FOURS', of: 5, unit: FOURS, progress: b => reach(count(b, 4), 5) },
  {
    id: 'firstOverSix', short: 'Six in over 1', title: 'Hit a six in the first over', chip: 'SIX IN OVER 1', of: 1, unit: SIXES,
    progress: b => { const first = b.slice(0, 6), hit = first.some(x => x.runs === 6); return { now: hit ? 1 : 0, done: hit, gone: !hit && b.length >= 6 }; },
  },
  {
    id: 'noWicket', short: 'Lose no wicket', title: 'Bat all 5 overs without losing a wicket', chip: 'NO WICKET', of: 30, unit: BALLS,
    progress: (b, total) => {
      const out = b.some(x => x.isWicket);
      return { now: out ? 0 : b.length, done: !out && b.length >= total, gone: out };
    },
  },
  { id: 'sixesInARow', short: '2 sixes in a row', title: 'Hit 2 sixes in a row', chip: '2 SIXES IN A ROW', of: 2, unit: SIXES, progress: b => reach(longestRun(b, 6), 2) },
  { id: 'over15', short: '15 off one over', title: 'Score 15 off one over', chip: '15 IN AN OVER', of: 15, unit: RUNS, progress: b => reach(bestOver(b), 15) },
  // The weekend's, a step harder.
  { id: 'runs60', short: 'Score 60', title: 'Score 60 in one innings', chip: '60 RUNS', of: 60, unit: RUNS, progress: b => reach(sum(b), 60) },
  { id: 'sixes5', short: 'Hit 5 sixes', title: 'Hit 5 sixes in one innings', chip: '5 SIXES', of: 5, unit: SIXES, progress: b => reach(count(b, 6), 5) },
  {
    id: 'lastTwo25', short: '25 off the last 2', title: 'Score 25 off the last 2 overs', chip: '25 OFF THE LAST 2', of: 25, unit: RUNS,
    progress: (b, total) => {
      const from = Math.max(0, total - 12), late = sum(b.slice(from));
      return { now: Math.min(late, 25), done: late >= 25, gone: b.length >= total && late < 25 };
    },
  },
];
const WEEKDAY = CHALLENGES.slice(0, 7), WEEKEND = CHALLENGES.slice(7);

/** A date as the challenge knows it: the player's own day, YYYY-MM-DD. */
export function dayOf(when: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${when.getFullYear()}-${p(when.getMonth() + 1)}-${p(when.getDate())}`;
}
/** The day before, or after, a YYYY-MM-DD. */
export function shiftDay(day: string, by: number): string {
  const [y, m, d] = day.split('-').map(Number);
  return dayOf(new Date(y, m - 1, d + by));
}
const weekdayOf = (day: string) => { const [y, m, d] = day.split('-').map(Number); return new Date(y, m - 1, d).getDay(); };

/** A small stable hash, so a date picks the same challenge on every device. */
function hash(text: string) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

/** The challenge of a day: the weekday's pool Monday to Friday, the weekend's on Saturday and Sunday. */
export function challengeOf(day: string): Challenge {
  const weekend = [0, 6].includes(weekdayOf(day));
  const pool = weekend ? WEEKEND : WEEKDAY;
  return pool[hash(`ss-daily:${day}`) % pool.length];
}

/** What is kept: the days it was done (the last few weeks) and the rewards a streak has given. */
export interface DailyState { done: readonly string[]; granted: readonly string[] }
export const EMPTY_DAILY: DailyState = { done: [], granted: [] };

/** Days in a row with it done, up to today, or up to yesterday while today is still to do. */
export function streakOf(state: DailyState, today: string): number {
  const done = new Set(state.done);
  let day = done.has(today) ? today : shiftDay(today, -1), n = 0;
  while (done.has(day)) { n++; day = shiftDay(day, -1); }
  return n;
}

/** What a streak gives, by its length. Keys as the Dressing Room's: `kit:` and `bat:`. */
export const STREAK_REWARDS: readonly { days: number; key: string; name: string }[] = [
  { days: 3, key: 'kit:electric', name: 'Electric' },
  { days: 7, key: 'bat:reign', name: 'Reign' },
];

/** Today marked done, and whatever the streak it makes has earned. */
export function markDone(state: DailyState, today: string): { state: DailyState; streak: number; granted: string[] } {
  const done = [...new Set([...state.done, today])].sort().slice(-60);
  const next: DailyState = { done, granted: state.granted };
  const streak = streakOf(next, today);
  const granted = STREAK_REWARDS.filter(r => streak >= r.days && !state.granted.includes(r.key)).map(r => r.key);
  return { state: { done, granted: [...state.granted, ...granted] }, streak, granted };
}

/** Monday to Sunday of the week a day falls in, each with whether it was done. */
export function weekOf(state: DailyState, today: string): { day: string; done: boolean; today: boolean }[] {
  const offset = (weekdayOf(today) + 6) % 7, monday = shiftDay(today, -offset), done = new Set(state.done);
  return Array.from({ length: 7 }, (_, i) => { const day = shiftDay(monday, i); return { day, done: done.has(day), today: day === today }; });
}

/** The reward one more day would bring, if the item is not had already. */
export function nextReward(streak: number, owned: (key: string) => boolean) {
  return STREAK_REWARDS.find(r => r.days === streak + 1 && !owned(r.key)) ?? null;
}

/** "2 more sixes", "1 more run": what is left of a challenge, in words. */
export function leftOf(challenge: Challenge, progress: Progress): string {
  const left = Math.max(0, challenge.of - progress.now);
  return `${left} more ${left === 1 ? challenge.unit[0] : challenge.unit[1]}`;
}

/** The score to beat next innings: one more than the best, and never less than 20. */
export const targetOf = (best: number) => Math.max(best + 1, 20);

const KEY = 'ss-daily';
export function readDaily(): DailyState {
  try {
    const raw = JSON.parse(gameStore.getItem(KEY) ?? 'null') as Partial<DailyState> | null;
    if (!raw) return EMPTY_DAILY;
    const days = (raw.done ?? []).filter((d): d is string => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d));
    const granted = (raw.granted ?? []).filter((k): k is string => typeof k === 'string');
    return { done: days, granted };
  } catch { return EMPTY_DAILY; }
}
export function writeDaily(state: DailyState) {
  try { gameStore.setItem(KEY, JSON.stringify(state)); } catch { /* Played on, kept nowhere. */ }
}
