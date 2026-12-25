import { isPlayerId } from './board-store.js';
import type { WeekHeld } from './week-guard.js';
import { handleOf } from '../game/handle.js';
import { weekOf } from '../game/knockout-points.js';
import { DAYS_A_WEEK } from '../game/week-rewards.js';
import {
  CROWN_FROM, GRACE_MS, cleanMeta, cleanWeek, countedAt, countedOf, crownCheck, dayOf, gainOf, isWeekMode, noteBest, packWeek, pointsFor,
  pointsOfPacked, scoreOf, settle, settles, stampWeek, weekBefore, weekEnd,
  type CrownCheck, type WeekGain, type WeekMeta, type WeekMode, type WeekRecord, type WeekResult, type WeekStanding,
} from '../game/week-race.js';

/**
 * Where the Weekly Slogger Leaderboard is kept (`src/game/week-race.ts` says
 * what an innings is worth and how a week adds up).
 *
 * Each week is a hash of records by player id and a sorted set of the named
 * players ranked on it, both kept five weeks and then let go; what the race
 * keeps across weeks (when it first saw a player, each mode's best, crowns
 * and finishes in the top three) is one hash of its own; and each week, once
 * settled, is one key written only if absent, so a crown is given once
 * however many requests settle it at the same moment.
 *
 * Written only from `/api/innings`, after the career has counted the innings,
 * and never the reason an innings fails. Read from `/api/board?week=1`, which
 * settles a closed week on the first read after it closes.
 */
export interface WeekStore {
  read(week: string, playerId: string): Promise<unknown>;
  many(week: string, playerIds: readonly string[]): Promise<unknown[]>;
  meta(playerId: string): Promise<unknown>;
  metas(playerIds: readonly string[]): Promise<unknown[]>;
  /** A player's week and meta, and their place: ranked on `score`, or taken off the ranking with null. */
  write(week: string, playerId: string, record: WeekRecord, meta: WeekMeta, score: number | null): Promise<void>;
  writeMetas(metas: Record<string, WeekMeta>): Promise<void>;
  slice(week: string, from: number, count: number): Promise<{ id: string; score: number }[]>;
  place(week: string, playerId: string): Promise<number | null>;
  count(week: string): Promise<number>;
  result(week: string): Promise<WeekResult | null>;
  /** Keeps a week's result if none is kept yet; says whether this one was. */
  keep(week: string, result: WeekResult): Promise<boolean>;
  /** Notes, on each of these players, who has just gone past them on a week's board: one a player, the latest. */
  notePass(week: string, by: string, ids: readonly string[], at: number): Promise<void>;
  passed(week: string, playerId: string): Promise<{ by: string; at: number } | null>;
  /** Puts a week's result in place of the one it was settled with (`voidWeek`). */
  replace(week: string, result: WeekResult): Promise<void>;
  /** What a player's last innings was told of the week, under that innings' own id, for a while (`POST_TTL_SECONDS`). */
  remember(playerId: string, nonce: string, told: WeekPost | WeekHeld): Promise<void>;
  /** The same again, for the innings sent twice; null for any other. */
  recall(playerId: string, nonce: string): Promise<WeekPost | WeekHeld | null>;
}

/** An answer lost on its way back is asked for again within seconds. */
export const POST_TTL_SECONDS = 600;

/** How long a week's records and ranking are kept: five weeks, so the last two closed are always there. */
export const WEEK_TTL_SECONDS = 35 * 86_400;
/** The most players one innings notes having gone past: the nearest under its new place. */
export const PASS_NOTED = 25;
/** And how many of them the end card names. */
export const PASS_NAMED = 3;
/** The board's length. */
export const WEEK_BOARD_SIZE = 50;
/** How far back a board can be asked for. */
export const WEEKS_KEPT_BACK = 2;

/** The ids left out of the race (the owner's own), from a comma-separated list. */
export function leftOutOf(list: string | undefined): Set<string> {
  return new Set((list ?? '').split(',').map(id => id.trim()).filter(isPlayerId));
}

/** What a post is told about the week: what this innings did for it. */
export interface WeekPost {
  week: string;
  endsAt: number;
  mode: WeekMode;
  /** The innings' runs, as the week took them. */
  runs: number;
  /** What this innings was worth off its table, and whether it is among the five that count. */
  points: number;
  kept: boolean;
  newBest: boolean;
  /** The week's points now, and what this innings added to them. */
  total: number;
  gained: number;
  days: number;
  /** The place on the week's board, out of how many; null for a player with no name. */
  place: number | null;
  of: number | null;
  /** The place before this innings, null when the player was not on the board. */
  was: number | null;
  /** What the innings did to the week, part by part. */
  gain: WeekGain;
  crown: CrownCheck;
  /** What the weekly rewards are read off, with this innings in (`week-rewards.ts`). */
  rewards?: { weeks: number; top3: number; crowns: number; days: number; week: string };
  /** Who this innings went past: how many, and the nearest few under the new place, by handle; null when nobody. */
  passed?: { count: number; players: { handle: string; name: string; avatar: number }[] } | null;
}

/** A counted innings in a mode in the race, into its week. Anything else is not the race's and answers null. */
export async function recordWeekInnings(store: WeekStore, input: {
  playerId: string;
  mode: string;
  total: number;
  /** The career as it stands with this innings counted. */
  career: { innings: number; highest: number };
  /** The name the registry says is theirs, or empty. */
  name: string;
  avatar: number;
  /** What the innings was batted in, as the recap checked it against the shelves. */
  look?: { kit: string; bat: string } | null;
  now: number;
  /** When the browser says it ended, believed inside the grace. */
  endedAt?: unknown;
  leftOut?: ReadonlySet<string>;
  /** How long it took by the store's clock, and its balls (`week-guard.ts`). */
  took?: number;
  balls?: number;
}): Promise<WeekPost | null> {
  if (!isPlayerId(input.playerId) || !isWeekMode(input.mode)) return null;
  const mode = input.mode;
  const total = Math.max(0, Math.floor(Number(input.total) || 0));
  const at = countedAt(input.now, input.endedAt);
  const week = weekOf(at);
  const named = input.name.length > 0 && !input.leftOut?.has(input.playerId);
  const [rawRecord, rawMeta, was] = await Promise.all([
    store.read(week, input.playerId), store.meta(input.playerId), named ? store.place(week, input.playerId) : Promise.resolve(null),
  ]);
  const noted = noteBest(cleanMeta(rawMeta, at), mode, total, input.career);
  const before = cleanWeek(rawRecord, week);
  const ranked = named && !before.void;
  const { after, gain } = gainOf(before, { mode, total, at, newBest: noted.newBest, took: input.took, balls: input.balls });
  const record: WeekRecord = {
    ...after,
    name: input.name,
    avatar: Number.isFinite(input.avatar) ? input.avatar : 0,
    look: input.look ? { kit: input.look.kit, bat: input.look.bat } : before.look ?? null,
  };
  const meta = stampWeek(noted.meta, record);
  await store.write(week, input.playerId, record, meta, ranked ? packWeek(record) : null);
  const [place, of] = ranked ? await Promise.all([store.place(week, input.playerId), store.count(week)]) : [null, null];
  // Everybody between the new place and the old one has just been gone past: their Notifications say by whom. Never the reason an innings fails.
  let passed: WeekPost['passed'] = null;
  if (place !== null && (was === null || place < was)) {
    try {
      const under = await store.slice(week, place, Math.min(PASS_NOTED, was === null ? PASS_NOTED : was - place));
      if (under.length) {
        const near = under.slice(0, PASS_NAMED).map(one => one.id);
        const [records] = await Promise.all([store.many(week, near), store.notePass(week, input.playerId, under.map(one => one.id), at)]);
        const players = records.map((raw, i) => ({ handle: handleOf(near[i]), name: cleanWeek(raw, week).name, avatar: cleanWeek(raw, week).avatar })).filter(one => one.name);
        if (players.length) passed = { count: Math.max(players.length, (was ?? of ?? place) - place), players };
      }
    } catch (error) { console.error('The week could not note who was passed.', error); }
  }
  const now = scoreOf(record);
  return {
    week,
    endsAt: weekEnd(week),
    mode,
    runs: total,
    points: pointsFor(mode, total),
    kept: countedOf(record).some(k => k.at === at && k.mode === mode && k.total === total),
    newBest: noted.newBest,
    total: now.points,
    gained: now.points - scoreOf(before).points,
    days: now.days,
    place,
    of,
    was,
    gain,
    crown: crownCheck(record, meta),
    rewards: { weeks: meta.weeks, top3: meta.top3, crowns: meta.crowns, days: record.days.length, week },
    passed,
  };
}

/** One row of a week's board. A handle, never an id. */
export interface WeekRow {
  place: number;
  handle: string;
  name: string;
  avatar: number;
  points: number;
  days: number;
  hundreds: number;
  /** Whether this player can be crowned as things stand. */
  crownable: boolean;
  /** Weeks this player has won, for the crown on their face. */
  crowns: number;
  /** What they last batted in this week: their figure on the podium. */
  look?: { kit: string; bat: string } | null;
}

export interface WeekBoard {
  week: string;
  endsAt: number;
  closed: boolean;
  rows: WeekRow[];
  of: number;
}

/** A week's top fifty: three commands however many are on it. */
export async function readWeekBoard(store: WeekStore, week: string, now: number, size = WEEK_BOARD_SIZE): Promise<WeekBoard> {
  const [ranked, of] = await Promise.all([store.slice(week, 0, size), store.count(week)]);
  const ids = ranked.map(r => r.id);
  const [records, metas] = await Promise.all([store.many(week, ids), store.metas(ids)]);
  const rows = ranked.map((r, i) => {
    const record = cleanWeek(records[i], week);
    const s = scoreOf(record);
    const meta = metas[i] == null ? null : cleanMeta(metas[i], now);
    return {
      place: i + 1, handle: handleOf(r.id), name: record.name, avatar: record.avatar,
      points: s.points, days: s.days, hundreds: s.hundreds,
      crownable: crownCheck(record, meta).can, crowns: meta?.crowns ?? 0, look: record.look ?? null,
    };
  });
  return { week, endsAt: weekEnd(week), closed: now >= weekEnd(week), rows, of };
}

/** One player's week: theirs alone, so it is never cached. */
export interface PlayerWeek {
  week: string;
  endsAt: number;
  points: number;
  /** The best five's points, the finishes' and the bests'. */
  innings: number;
  finish: number;
  best: number;
  finished: number;
  counted: { mode: WeekMode; total: number; points: number; day: string; at: number }[];
  /** Today's best two in India, counted among the five or not: the chip says when they are in. */
  today: { mode: WeekMode; total: number; points: number; day: string; at: number }[];
  days: number;
  place: number | null;
  of: number;
  /** Points behind the place above; null at the top or off the board. */
  behind: number | null;
  crown: CrownCheck;
  /** Weeks won and finishes in the top three, for good. */
  crowns: number;
  top3: number;
  /** What the weekly rewards are read off, whichever week this is; `until` is when their reign as Slogger ends, 0 where they are not the reigning one. */
  rewards?: { weeks: number; top3: number; crowns: number; days: number; week: string; until: number };
  /** Who last went past them this week and is still above them; a handle, never an id. */
  passed?: { handle: string; name: string; avatar: number; at: number } | null;
}

/** The latest to go past a player this week, while they are still above them: gone past in turn, there is nothing to tell. */
async function passedBy(store: WeekStore, week: string, playerId: string, place: number | null): Promise<PlayerWeek['passed']> {
  if (place === null || place < 2) return null;
  const note = await store.passed(week, playerId);
  if (!note) return null;
  const [raw, theirs] = await Promise.all([store.read(week, note.by), store.place(week, note.by)]);
  if (theirs === null || theirs > place) return null;
  const by = cleanWeek(raw, week);
  return by.name ? { handle: handleOf(note.by), name: by.name, avatar: by.avatar, at: note.at } : null;
}

export async function readWeekStanding(store: WeekStore, week: string, playerId: string, now: number): Promise<PlayerWeek | null> {
  if (!isPlayerId(playerId)) return null;
  // The Slogger reigning now, whichever week is asked for: the last one settled.
  const on = weekAgo(now, 0);
  const [rawRecord, rawMeta, place, of, reign] = await Promise.all([
    store.read(week, playerId), store.meta(playerId), store.place(week, playerId), store.count(week), store.result(weekBefore(on)),
  ]);
  const record = cleanWeek(rawRecord, week);
  const meta = rawMeta == null ? null : cleanMeta(rawMeta, now);
  const s = scoreOf(record);
  let behind: number | null = null;
  const passed = now < weekEnd(week) ? await passedBy(store, week, playerId, place) : null;
  if (place !== null && place > 1) {
    const [above] = await store.slice(week, place - 2, 1);
    if (above) behind = Math.max(0, pointsOfPacked(above.score) - s.points);
  }
  return {
    week, endsAt: weekEnd(week),
    points: s.points, innings: s.innings, finish: s.finish, best: s.best, finished: record.finished,
    counted: s.counted.map(k => ({ mode: k.mode, total: k.total, points: k.points, day: k.day, at: k.at })),
    today: record.kept.filter(k => k.day === dayOf(now)).map(k => ({ mode: k.mode, total: k.total, points: k.points, day: k.day, at: k.at })),
    days: s.days, place, of, behind,
    crown: crownCheck(record, meta),
    crowns: meta?.crowns ?? 0,
    top3: meta?.top3 ?? 0,
    rewards: { weeks: meta?.weeks ?? 0, top3: meta?.top3 ?? 0, crowns: meta?.crowns ?? 0, days: s.days, week, until: reign?.winner === handleOf(playerId) ? weekEnd(on) + GRACE_MS : 0 },
    passed,
  };
}

/** How many of a closed week's ranking are read at a time while looking for who can be crowned. */
const SETTLE_PAGE = 100;

/**
 * A closed week settled: its result kept once, and the crown and the top
 * three's finishes put on their records once with it. Before the week has
 * closed (and its grace has run) nothing happens and null comes back; a week
 * already settled answers the result it was settled with.
 */
export async function settleWeek(store: WeekStore, week: string, now: number, leftOut: ReadonlySet<string> = new Set()): Promise<WeekResult | null> {
  if (!settles(week, now)) return null;
  const held = await store.result(week);
  if (held) return held;
  const standings: WeekStanding[] = [];
  let field = 0, crownable = false;
  for (let from = 0; ; from += SETTLE_PAGE) {
    const page = await store.slice(week, from, SETTLE_PAGE);
    if (!page.length) break;
    const ids = page.map(r => r.id);
    const [records, metas] = await Promise.all([store.many(week, ids), store.metas(ids)]);
    page.forEach((r, i) => {
      const record = cleanWeek(records[i], week);
      const meta = metas[i] == null ? null : cleanMeta(metas[i], now);
      standings.push({ id: r.id, handle: handleOf(r.id), record, meta });
      if (leftOut.has(r.id)) return;
      field++;
      crownable ||= crownCheck(record, meta).can;
    });
    if ((crownable && field >= CROWN_FROM) || page.length < SETTLE_PAGE) break;
  }
  const result = { ...settle(week, standings, now, leftOut), ranked: await store.count(week) };
  if (!await store.keep(week, result)) return store.result(week);
  if (result.winner) {
    const field = standings.filter(s => !leftOut.has(s.id));
    const podium = field.slice(0, 3).map(s => s.id);
    const winner = field.find(s => s.handle === result.winner)!.id;
    const ids = [...new Set([winner, ...podium])];
    const metas = await store.metas(ids);
    const credited: Record<string, WeekMeta> = {};
    ids.forEach((id, i) => {
      const meta = cleanMeta(metas[i], now);
      credited[id] = {
        ...meta,
        crowns: meta.crowns + (id === winner ? 1 : 0),
        top3: meta.top3 + (podium.includes(id) ? 1 : 0),
      };
    });
    await store.writeMetas(credited);
  }
  return result;
}

/** What taking a player off a week did. */
export interface WeekVoid {
  record: WeekRecord;
  /** They were the Slogger, and the week has none now. */
  crown: boolean;
  /** They stood in the settled top three. */
  podium: boolean;
}

/**
 * One player taken off one week (`scripts/weekly-void.ts`): off its ranking,
 * and nothing they bat in it later puts them back. Where the week was settled
 * their crown and their top three come off their count, and the week is left
 * with no crown: it is never handed to whoever was next. The places below move
 * up, and anybody that brings onto the podium of a crowned week is credited
 * with it. The innings themselves stay on the record.
 */
export async function voidWeek(store: WeekStore, week: string, playerId: string, now: number, leftOut: ReadonlySet<string> = new Set()): Promise<WeekVoid | null> {
  const [rawRecord, rawMeta, result] = await Promise.all([store.read(week, playerId), store.meta(playerId), store.result(week)]);
  const held = cleanWeek(rawRecord, week);
  if (!rawRecord || held.void) return null;
  const handle = handleOf(playerId);
  const podium = !!result?.podium.some(p => p.handle === handle), crown = result?.winner === handle;
  const record: WeekRecord = { ...held, void: true };
  // The week is not one of those batted any more, and whatever it brought goes back with it.
  const meta = cleanMeta(rawMeta, now), counted = held.days.length >= DAYS_A_WEEK && week <= meta.stamped;
  await store.write(week, playerId, record, counted ? { ...meta, weeks: Math.max(0, meta.weeks - 1) } : meta, null);
  if (!result) return { record, crown, podium };
  const ranked = (await store.slice(week, 0, 3 + leftOut.size)).filter(r => !leftOut.has(r.id)).slice(0, 3);
  const ids = ranked.map(r => r.id);
  const records = (await store.many(week, ids)).map(raw => cleanWeek(raw, week));
  const wasCrowned = !!result.winner;
  await store.replace(week, {
    ...result,
    ...(crown ? { winner: null, name: '', avatar: 0, points: 0, days: 0, look: null, reason: 'void' as const } : {}),
    podium: records.map((r, i) => ({
      handle: handleOf(ids[i]), name: r.name, avatar: r.avatar, points: scoreOf(r).points, days: r.days.length, look: r.look ?? null,
    })),
    ranked: await store.count(week),
  });
  // Top threes were counted only where somebody was crowned (`settleWeek`), so only there is anything given back or given.
  if (wasCrowned && podium) {
    const up = ids.filter(id => !result.podium.some(p => p.handle === handleOf(id)));
    const metas = await store.metas([playerId, ...up]);
    const written: Record<string, WeekMeta> = {};
    [playerId, ...up].forEach((id, i) => {
      const meta = cleanMeta(metas[i], now);
      written[id] = id === playerId ? { ...meta, top3: Math.max(0, meta.top3 - 1) } : { ...meta, top3: meta.top3 + 1 };
    });
    await store.writeMetas(written);
  }
  if (crown) {
    const meta = cleanMeta(await store.meta(playerId), now);
    await store.writeMetas({ [playerId]: { ...meta, crowns: Math.max(0, meta.crowns - 1) } });
  }
  return { record, crown, podium };
}

/** What `/api/board?week=1` answers: the week asked for, its result once it is settled, and the week's before it. */
export interface WeekAnswer {
  board: WeekBoard;
  result: WeekResult | null;
  last: WeekResult | null;
}

/**
 * The week `ago` weeks back from now (0 to `WEEKS_KEPT_BACK`), its board, and
 * the results of it and the week before. `settler` is the store that may
 * write, asked for only when a closed week has no result yet.
 */
/**
 * The week `ago` weeks back from now, held to the weeks that are kept. For the
 * grace after a week closes this week is still the one that has just closed:
 * innings that ended in it are landing and its Slogger is not named yet, so
 * the board stands on it until it is settled, and then the new week opens.
 */
export function weekAgo(now: number, ago: unknown): string {
  return weekBefore(weekOf(now - GRACE_MS), Math.max(0, Math.min(WEEKS_KEPT_BACK, Math.floor(Number(ago)) || 0)));
}

export async function readWeek(read: WeekStore, settler: () => WeekStore, ago: number, now: number, leftOut?: ReadonlySet<string>): Promise<WeekAnswer> {
  const week = weekAgo(now, ago);
  const resultOf = async (w: string) => (await read.result(w)) ?? (settles(w, now) ? settleWeek(settler(), w, now, leftOut) : null);
  const [board, result, last] = await Promise.all([readWeekBoard(read, week, now), resultOf(week), resultOf(weekBefore(week))]);
  return { board, result, last };
}

/** In memory, for the dev server and the tests. */
export function memoryWeek(): WeekStore & { clear(): void } {
  const records = new Map<string, unknown>();
  const ranks = new Map<string, Map<string, number>>();
  const metas = new Map<string, WeekMeta>();
  const results = new Map<string, WeekResult>();
  const passes = new Map<string, { by: string; at: number }>();
  const told = new Map<string, { nonce: string; week: WeekPost | WeekHeld }>();
  const ranking = (week: string) => [...(ranks.get(week) ?? new Map()).entries()]
    .sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? 1 : -1))
    .map(([id, score]) => ({ id, score }));
  return {
    async read(week, id) { return records.get(`${week}:${id}`) ?? null; },
    async many(week, ids) { return ids.map(id => records.get(`${week}:${id}`) ?? null); },
    async meta(id) { return metas.get(id) ?? null; },
    async metas(ids) { return ids.map(id => metas.get(id) ?? null); },
    async write(week, id, record, meta, score) {
      records.set(`${week}:${id}`, record);
      metas.set(id, meta);
      const board = ranks.get(week) ?? new Map<string, number>();
      if (score === null) board.delete(id); else board.set(id, score);
      ranks.set(week, board);
    },
    async writeMetas(written) { for (const [id, meta] of Object.entries(written)) metas.set(id, meta); },
    async slice(week, from, count) { return ranking(week).slice(from, from + count); },
    async place(week, id) {
      const at = ranking(week).findIndex(r => r.id === id);
      return at < 0 ? null : at + 1;
    },
    async count(week) { return ranks.get(week)?.size ?? 0; },
    async result(week) { return results.get(week) ?? null; },
    async keep(week, result) {
      if (results.has(week)) return false;
      results.set(week, result);
      return true;
    },
    async notePass(week, by, ids, at) { for (const id of ids) passes.set(`${week}:${id}`, { by, at }); },
    async passed(week, id) { return passes.get(`${week}:${id}`) ?? null; },
    async replace(week, result) { results.set(week, result); },
    async remember(id, nonce, week) { told.set(id, { nonce, week }); },
    async recall(id, nonce) { const last = told.get(id); return last?.nonce === nonce ? last.week : null; },
    clear() { told.clear(); passes.clear(); records.clear(); ranks.clear(); metas.clear(); results.clear(); },
  };
}
