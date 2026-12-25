import { weekOf } from './knockout-points.js';
import { DAYS_A_WEEK } from './week-rewards.js';

/**
 * The Weekly Slogger Leaderboard: what an innings is worth to the week, and
 * how a week is added up, ranked and crowned
 * (`reports/Weekly leaderboard engagement strategy.md`, Figma "Weekly
 * Leaderboard").
 *
 * Pure, and read by the store and the game alike, so the chip a player reads
 * while batting and the points the store counts can never be two tables.
 *
 * An innings is worth up to 100 points off its mode's table, on the innings'
 * total: the Blast's runs, a Test Marathon's or a Super10's team total. Only a
 * player's best two innings a day count, and the week is the best five of
 * those. On top: +2 for every finished innings, up to +100 a week, and +25 for
 * a new personal best in a mode, once a mode a week. Test Survival, practice,
 * Rival Matches and Super Knockout are not in the race. The week runs from
 * Monday 00:00 to Sunday 23:59:59 in India, the same week Super Knockout's
 * points keep (`weekOf`).
 */

/** The modes in the race, as the careers name them. */
export const WEEK_MODES = ['classic', 'marathon', 'super10'] as const;
export type WeekMode = typeof WEEK_MODES[number];

export function isWeekMode(mode: unknown): mode is WeekMode {
  return (WEEK_MODES as readonly unknown[]).includes(mode);
}

/**
 * Each mode's table: the least total for each band and what it is worth,
 * highest first. Set once a season and never moved inside one, so 150 is worth
 * the same at 7 AM or 11 PM, on Monday or Sunday, whoever else has played.
 */
export const POINTS_TABLES: Record<WeekMode, readonly (readonly [from: number, points: number])[]> = {
  classic: [[160, 100], [140, 85], [120, 70], [100, 55], [80, 40], [60, 25], [40, 10]],
  marathon: [[400, 100], [340, 85], [280, 70], [220, 55], [180, 40], [140, 25], [100, 10]],
  super10: [[200, 100], [165, 85], [130, 70], [100, 55], [80, 40], [65, 25], [50, 10]],
};

/** The most an innings is worth. */
export const TOP_POINTS = 100;
/** Innings that count a day, and a week. */
export const PER_DAY = 2;
export const PER_WEEK = 5;
/** What finishing an innings adds, declared ones included, and the most it adds in a week. */
export const FINISH_BONUS = 2;
export const FINISH_CAP = 100;
/** What a new personal best in a mode adds, once a mode a week. */
export const BEST_BONUS = 25;
/** Days batted in the week before a player can be crowned. */
export const DAYS_TO_CROWN = 3;
/** Players on the week's board before anybody is crowned, however few days each batted: a crown won against nobody is not one. */
export const CROWN_FROM = 3;
/** A career this many days old, or this many counted innings deep, can be crowned. */
export const CAREER_DAYS = 7;
export const CAREER_INNINGS = 10;
/** An innings that ended by Sunday 23:59:59 and is still in the air counts for the week it ended in, this long after. */
export const GRACE_MS = 2 * 60_000;

/** India's clock: the week and its days turn over there. */
const ZONE_MS = 330 * 60_000;
export const DAY_MS = 86_400_000;
export const WEEK_MS = 7 * DAY_MS;

/** What a total is worth in its mode: 0 under the table's last band. */
export function pointsFor(mode: WeekMode, total: number): number {
  const row = POINTS_TABLES[mode].find(([from]) => total >= from);
  return row ? row[1] : 0;
}

/** The next band up from a total, for the chip ("26 more → 55"); null at the top. */
export function nextBand(mode: WeekMode, total: number): { from: number; points: number; more: number } | null {
  const above = [...POINTS_TABLES[mode]].reverse().find(([from]) => total < from);
  return above ? { from: above[0], points: above[1], more: above[0] - total } : null;
}

/** The day a moment falls on in India: `2026-12-14`. */
export function dayOf(now: number): string {
  return new Date(now + ZONE_MS).toISOString().slice(0, 10);
}

/** When a week (its Monday, as `weekOf` writes it) starts, in milliseconds. */
export function weekStart(week: string): number {
  return Date.parse(`${week}T00:00:00Z`) - ZONE_MS;
}

/** When a week ends: the next Monday 00:00 in India. */
export function weekEnd(week: string): number {
  return weekStart(week) + WEEK_MS;
}

/** The week before this one, and the one before that. */
export function weekBefore(week: string, by = 1): string {
  return weekOf(weekStart(week) - by * WEEK_MS + DAY_MS);
}

/**
 * When an innings counts as having ended. It counts for the week it ends in,
 * by the store's clock; the browser may say it ended a little earlier, which
 * is believed only inside the grace, so a post still in the air at midnight
 * lands in the week it was batted in and nothing else can be moved.
 */
export function countedAt(now: number, endedAt?: unknown): number {
  const said = Number(endedAt);
  return endedAt != null && Number.isFinite(said) && said <= now && said >= now - GRACE_MS ? said : now;
}

/** The week an innings counts for. */
export function weekCounted(now: number, endedAt?: unknown): string {
  return weekOf(countedAt(now, endedAt));
}

/** One innings the week has kept: only a day's best two are kept. */
export interface WeekInnings {
  mode: WeekMode;
  total: number;
  points: number;
  /** The day it was batted on, in India. */
  day: string;
  at: number;
  /** How long it took by the store's clock, in milliseconds, and the balls in it: for `scripts/weekly-report.ts`, never told. */
  took?: number;
  balls?: number;
}

/** One player's week, as the store keeps it. */
export interface WeekRecord {
  week: string;
  /** Each day's best two innings, best first. */
  kept: WeekInnings[];
  /** The days batted on, any finished innings in the race. */
  days: string[];
  /** Innings finished this week, for the +2. */
  finished: number;
  /** Modes a new personal best was set in this week, for the +25. */
  bests: WeekMode[];
  /** When the week's points last went up: who got there first settles a tie. */
  reachedAt: number;
  name: string;
  avatar: number;
  /** The kit and bat of the player's latest innings this week, as the store checked them: their figure on the podium and the week's end screens. */
  look?: WeekLook | null;
  /** Taken off the race by hand (`scripts/weekly-void.ts`): never ranked again that week. */
  void?: boolean;
}

/** What a batter wore: a kit and a bat by id, a Super10 team's kit included. */
export interface WeekLook { kit: string; bat: string }

function lookIn(raw: unknown): WeekLook | null {
  if (!raw || typeof raw !== 'object') return null;
  const { kit, bat } = raw as Record<string, unknown>;
  return typeof kit === 'string' && typeof bat === 'string' && kit.length < 40 && bat.length < 40 ? { kit, bat } : null;
}

export function emptyWeek(week: string): WeekRecord {
  return { week, kept: [], days: [], finished: 0, bests: [], reachedAt: 0, name: '', avatar: 0 };
}

/** A record as it came back from the store, trusted no further than its shape. */
export function cleanWeek(raw: unknown, week: string): WeekRecord {
  const r = raw && typeof raw === 'object' ? raw as Partial<WeekRecord> : {};
  if (r.week !== week) return emptyWeek(week);
  const num = (n: unknown) => (Number.isFinite(Number(n)) ? Number(n) : 0);
  return {
    week,
    kept: Array.isArray(r.kept) ? r.kept.filter(k => k && isWeekMode(k.mode)).map(k => ({
      mode: k.mode, total: num(k.total), points: num(k.points), day: String(k.day), at: num(k.at),
      ...(k.took === undefined ? {} : { took: num(k.took) }), ...(k.balls === undefined ? {} : { balls: num(k.balls) }),
    })) : [],
    days: Array.isArray(r.days) ? r.days.map(String) : [],
    finished: num(r.finished),
    bests: Array.isArray(r.bests) ? r.bests.filter(isWeekMode) : [],
    reachedAt: num(r.reachedAt),
    name: typeof r.name === 'string' ? r.name : '',
    avatar: num(r.avatar),
    look: lookIn(r.look),
    ...(r.void === true ? { void: true } : {}),
  };
}

/** Better first: more points, then the earlier innings. */
const better = (a: WeekInnings, b: WeekInnings) => b.points - a.points || a.at - b.at;

/** The innings that count: each day's best two, then the best five of those. */
export function countedOf(record: WeekRecord): WeekInnings[] {
  return [...record.kept].sort(better).slice(0, PER_WEEK);
}

/** What a week comes to, and what it is made of. */
export interface WeekScore {
  points: number;
  /** The best five's points, before the bonuses. */
  innings: number;
  finish: number;
  best: number;
  counted: WeekInnings[];
  days: number;
  /** 100-point innings among the five: the tie-break after days. */
  hundreds: number;
}

export function scoreOf(record: WeekRecord): WeekScore {
  const counted = countedOf(record);
  const innings = counted.reduce((sum, k) => sum + k.points, 0);
  const finish = Math.min(FINISH_CAP, record.finished * FINISH_BONUS);
  const best = record.bests.length * BEST_BONUS;
  return {
    points: innings + finish + best, innings, finish, best, counted,
    days: record.days.length, hundreds: counted.filter(k => k.points >= TOP_POINTS).length,
  };
}

/** A finished innings in the race. */
export interface WeekEntry {
  mode: WeekMode;
  total: number;
  at: number;
  /** A new personal best in its mode. */
  newBest: boolean;
  took?: number;
  balls?: number;
}

/** One innings folded into a week. Every innings counts as a day batted and a finish; only a day's best two are kept. */
export function foldWeek(held: WeekRecord, entry: WeekEntry): WeekRecord {
  const day = dayOf(entry.at);
  const innings: WeekInnings = { mode: entry.mode, total: entry.total, points: pointsFor(entry.mode, entry.total), day, at: entry.at };
  if (entry.took !== undefined) innings.took = entry.took;
  if (entry.balls !== undefined) innings.balls = entry.balls;
  const today = [...held.kept.filter(k => k.day === day), innings].sort(better).slice(0, PER_DAY);
  const kept = [...held.kept.filter(k => k.day !== day), ...today];
  const next: WeekRecord = {
    ...held,
    kept,
    days: held.days.includes(day) ? held.days : [...held.days, day],
    finished: held.finished + 1,
    bests: entry.newBest && !held.bests.includes(entry.mode) ? [...held.bests, entry.mode] : held.bests,
  };
  if (scoreOf(next).points > scoreOf(held).points) next.reachedAt = entry.at;
  return next;
}

/** What one innings did to a week, part by part: the end card's widget and the in-game chip (Figma R6, R8). */
export interface WeekGain {
  /** What the innings is worth off its table. */
  points: number;
  /** Among the five that count once it is in. */
  kept: boolean;
  /** The points of the counted innings it pushed out of the five, or null. */
  replaced: number | null;
  /** The finish's +2, or 0 once the +100 cap is reached. */
  finish: number;
  /** The new best's +25, or 0. */
  best: number;
  /** What the week went up by: every part above added up. */
  gained: number;
  /** The five that count after it, best first, as points. */
  five: number[];
  /** Where this innings stands in the five; -1 when it is not among them. */
  fresh: number;
  /** Why it does not count: it is not one of the day's best two, or not one of the week's best five. */
  reason: 'day' | 'week' | null;
  /** The runs that would have counted, in its mode; null when nothing would have. */
  beat: number | null;
}

/** The fewest runs in a mode worth more than `bar` points: ties go to the innings batted first, so it has to be more. */
export function runsOver(mode: WeekMode, bar: number): number | null {
  const band = [...POINTS_TABLES[mode]].reverse().find(([, points]) => points > bar);
  return band ? band[0] : null;
}

/** One innings folded into a week, and what each part of that came to. */
export function gainOf(before: WeekRecord, entry: WeekEntry): { after: WeekRecord; gain: WeekGain } {
  const after = foldWeek(before, entry);
  const same = (k: WeekInnings) => k.at === entry.at && k.mode === entry.mode && k.total === entry.total;
  const was = countedOf(before), now = countedOf(after);
  const fresh = now.findIndex(same);
  const out = was.find(k => !now.some(n => n.at === k.at && n.mode === k.mode && n.total === k.total));
  const s0 = scoreOf(before), s1 = scoreOf(after);
  const points = pointsFor(entry.mode, entry.total);
  let reason: WeekGain['reason'] = null;
  let beat: number | null = null;
  if (fresh < 0) {
    const day = dayOf(entry.at);
    const today = after.kept.filter(k => k.day === day && !same(k));
    if (!after.kept.some(same)) {
      reason = 'day';
      beat = runsOver(entry.mode, Math.min(...today.map(k => k.points)));
    } else {
      reason = 'week';
      beat = runsOver(entry.mode, Math.min(...now.map(k => k.points)));
    }
  }
  return {
    after,
    gain: {
      points, kept: fresh >= 0, replaced: fresh >= 0 && out ? out.points : null,
      finish: s1.finish - s0.finish, best: s1.best - s0.best, gained: s1.points - s0.points,
      five: now.map(k => k.points), fresh, reason, beat,
    },
  };
}

/**
 * The number a week is ranked on, higher first: points, then days batted,
 * then 100-point innings, then whoever got there first. Well inside a double:
 * 675 points is under 7e11.
 */
export function packWeek(record: WeekRecord): number {
  const s = scoreOf(record);
  const into = Math.max(0, Math.min(9_999_999, Math.round((record.reachedAt - weekStart(record.week)) / 1000)));
  return s.points * 1e9 + Math.min(7, s.days) * 1e8 + Math.min(5, s.hundreds) * 1e7 + (9_999_999 - into);
}

/** The points a packed score carries. */
export function pointsOfPacked(score: number): number {
  return Math.floor(score / 1e9);
}

/** What the store keeps about a player across weeks. */
export interface WeekMeta {
  /** The first innings the race saw from this player. */
  since: number;
  /** Each mode's career innings, as the career last counted them. */
  careers: Partial<Record<WeekMode, number>>;
  /** Each mode's best total, as the race knows it, for the +25. */
  best: Partial<Record<WeekMode, number>>;
  /** Weeks won, and finishes in the top three, for good. */
  crowns: number;
  top3: number;
  /** Weeks batted on three days or more, for good, and the last one counted: what the weekly rewards are earned on (`week-rewards.ts`). */
  weeks: number;
  stamped: string;
}

export function emptyMeta(now: number): WeekMeta {
  return { since: now, careers: {}, best: {}, crowns: 0, top3: 0, weeks: 0, stamped: '' };
}

export function cleanMeta(raw: unknown, now: number): WeekMeta {
  const r = raw && typeof raw === 'object' ? raw as Partial<WeekMeta> : null;
  if (!r) return emptyMeta(now);
  const num = (n: unknown) => (Number.isFinite(Number(n)) ? Number(n) : 0);
  const modes = (o: unknown) => Object.fromEntries(WEEK_MODES.flatMap(m => {
    const v = o && typeof o === 'object' ? (o as Record<string, unknown>)[m] : undefined;
    return v === undefined ? [] : [[m, num(v)]];
  })) as Partial<Record<WeekMode, number>>;
  return { since: num(r.since) || now, careers: modes(r.careers), best: modes(r.best), crowns: num(r.crowns), top3: num(r.top3), weeks: num(r.weeks), stamped: typeof r.stamped === 'string' ? r.stamped : '' };
}

/**
 * The meta with this week counted among those batted on three days or more,
 * once: the innings that brings the third day counts it, and no later one of
 * the same week, nor one that lands late for a week before it.
 */
export function stampWeek(meta: WeekMeta, record: WeekRecord): WeekMeta {
  if (record.void || record.days.length < DAYS_A_WEEK || record.week <= meta.stamped) return meta;
  return { ...meta, weeks: meta.weeks + 1, stamped: record.week };
}

/**
 * Whether an innings is a new personal best, and the meta with it noted.
 *
 * The race keeps each mode's best itself, and an innings is a new best only
 * against a best the race already held. The first innings it sees in a mode
 * sets that best and is not one: the career it is handed has the innings in
 * it already, so whether it beat what came before cannot be told, and a
 * career's very first innings has nothing to beat anyway. So nobody's first
 * innings after launch is worth the +25, and every one after it can be.
 */
export function noteBest(meta: WeekMeta, mode: WeekMode, total: number, career: { innings: number; highest: number }): { meta: WeekMeta; newBest: boolean } {
  const known = meta.best[mode];
  const newBest = known !== undefined && total > known;
  return {
    newBest,
    meta: {
      ...meta,
      careers: { ...meta.careers, [mode]: career.innings },
      best: { ...meta.best, [mode]: Math.max(known ?? career.highest, total) },
    },
  };
}

/** Why a player can or cannot be crowned this week. */
export interface CrownCheck {
  named: boolean;
  days: number;
  /** The career is old enough or deep enough. */
  career: boolean;
  can: boolean;
}

export function crownCheck(record: WeekRecord, meta: WeekMeta | null): CrownCheck {
  const named = record.name.length > 0;
  const days = record.days.length;
  const innings = meta ? WEEK_MODES.reduce((sum, m) => sum + (meta.careers[m] ?? 0), 0) : 0;
  const career = !!meta && (innings >= CAREER_INNINGS || weekEnd(record.week) - meta.since >= CAREER_DAYS * DAY_MS);
  return { named, days, career, can: named && days >= DAYS_TO_CROWN && career };
}

/** A week, closed and settled. Handles only: the result is told to everybody. */
export interface WeekResult {
  week: string;
  /** The winner's handle, or null for a week with no crown. */
  winner: string | null;
  name: string;
  avatar: number;
  points: number;
  /** Why there was no crown: too few on the board, nobody on it who could be crowned, nobody batting, or a crown taken back. */
  reason: 'few' | 'days' | 'none' | 'void' | null;
  /** The first three places, as the board had them, with the days each batted and what they wore. */
  podium: { handle: string; name: string; avatar: number; points: number; days?: number; look?: WeekLook | null }[];
  /** The winner's days batted and what they wore; absent on a result settled before they were kept. */
  days?: number;
  look?: WeekLook | null;
  /** How many batters were ranked, and how many could be crowned as far down as the settlement read. */
  ranked: number;
  crownable: number;
  at: number;
}

/** One ranked player, as the settlement reads them. */
export interface WeekStanding {
  id: string;
  handle: string;
  record: WeekRecord;
  meta: WeekMeta | null;
}

/**
 * A week settled: the best-placed player who can be crowned is crowned, when at
 * least three are on the board; the places stand either way. The three days are
 * asked of the winner alone: asked of three players, a week was left with no
 * crown because somebody else missed a day. `standings` is the board in order,
 * best first; anybody left out (the owner's own ids) is skipped.
 */
export function settle(week: string, standings: readonly WeekStanding[], now: number, leftOut: ReadonlySet<string> = new Set()): WeekResult {
  const field = standings.filter(s => !leftOut.has(s.id));
  const crownable = field.filter(s => crownCheck(s.record, s.meta).can);
  const top = crownable[0] ?? null;
  const crowned = field.length >= CROWN_FROM ? top : null;
  return {
    week,
    winner: crowned?.handle ?? null,
    name: crowned?.record.name ?? '',
    avatar: crowned?.record.avatar ?? 0,
    points: crowned ? scoreOf(crowned.record).points : 0,
    days: crowned ? crowned.record.days.length : 0,
    look: crowned?.record.look ?? null,
    reason: crowned ? null : !field.length ? 'none' : field.length < CROWN_FROM ? 'few' : 'days',
    podium: field.slice(0, 3).map(s => ({
      handle: s.handle, name: s.record.name, avatar: s.record.avatar, points: scoreOf(s.record).points,
      days: s.record.days.length, look: s.record.look ?? null,
    })),
    ranked: field.length,
    crownable: crownable.length,
    at: now,
  };
}

/** Whether a week can be settled yet: its end and the grace after it have passed. */
export function settles(week: string, now: number): boolean {
  return now >= weekEnd(week) + GRACE_MS;
}
