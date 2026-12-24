import { Redis } from '@upstash/redis';
import {
  CLASSIC_LADDER, MARATHON_SOLO_LADDER, MARATHON_TEAM_LADDER, SUPER10_LADDER, SUPER10_SOLO_LADDER, SURVIVE_LADDER, type BoardStore,
  type StoredRow,
} from './board-store.js';
import { BLAST_CAREER, MARATHON_CAREER, SUPER10_CAREER, SURVIVE_CAREER } from '../game/career.js';
import type { CareerStore, StoredCareer } from './career-store.js';
import type { StoredKey } from './career-key.js';
import type { StoredAnswer, StoredPassword } from './career-password.js';
import type { RecoveryStore } from './recovery-store.js';
import type { DressingStore } from './dressing-save.js';
import type { SavedDressing } from '../game/dressing-sync.js';
import type { RecapStore } from './recap-store.js';
import { POST_TTL_SECONDS, WEEK_TTL_SECONDS, type WeekPost, type WeekStore } from './week-store.js';
import type { WeekResult } from '../game/week-race.js';
import type { YearRecap } from '../game/recap.js';
import { tallyFields, type Tally } from './tally.js';
import { START_TTL_SECONDS, type StartStore, type WeekHeld } from './week-guard.js';
import { FEEDBACK_KEPT, type FeedbackStore, type StoredFeedback } from './feedback-store.js';
import type { ActivityEvent, PlayerStore, StoredBio } from './player-store.js';
import type { ProfileStores } from './profile-endpoint.js';
import type { LiveStore, StoredLive } from './live-store.js';
import type { KnockoutStore, StoredMatchInvite } from './knockout-store.js';
import type { KnockoutLedger, StoredKnockoutCareer } from './knockout-ledger.js';
import {
  packResult, unpackResult,
  type ChallengeStore, type RivalsResult, type StoredInvite, type StoredPlayer, type StoredRivalsRow,
} from './challenge-store.js';

/**
 * The board kept in Redis.
 *
 * Upstash's free tier allows half a million commands a month, so the shape here
 * is chosen to spend as few as possible rather than for how it would look in a
 * relational schema. Reading the whole board is two commands and never fifty:
 * the ranking is one sorted set, and every player's row lives as a field of one
 * hash, so fifty rows come back in a single `HMGET`.
 *
 * The names live in a hash of their own, keyed by the folded form, which is what
 * makes a name unique across the board.
 */

/**
 * Preview deployments and production share one database, because the
 * integration injects one set of credentials into every environment. Without a
 * prefix, testing a branch writes to the board people are playing for — and a
 * name claimed by a test is never released, which is the whole point of that
 * rule. So every environment but production keeps its own keys.
 *
 * Vercel sets `VERCEL_ENV` to production, preview or development on its own.
 * Anywhere it is unset — a script run by hand against the real database — is
 * treated as development rather than as production, so the accident is a wasted
 * key rather than a polluted board.
 */
const SCOPE = process.env.VERCEL_ENV === 'production' ? '' : `${process.env.VERCEL_ENV ?? 'development'}:`;

/**
 * The keys one board uses. A ladder's own scope goes between the environment's
 * and the key's name, so the Test match keeps its own ranking and its own rows —
 * two boards writing one sorted set would rank a chase against a slog, which is
 * the whole thing the second ladder exists to avoid.
 *
 * Two things are deliberately not scoped, and both for the same reason: they
 * are about the person rather than about the innings. The rate limit counts
 * submissions from an address, and an address that has posted sixty innings has
 * posted sixty whichever mode they were played in. And a name is a name — one
 * registry across the whole game, so a player carries theirs from one board to
 * the other and nobody else can bat under it on the one they have not played
 * yet. Two registries would have let two people be the same Rohit.
 */
function keysFor(scope: string) {
  return {
    /** Player id to packed score. The board's order, and nothing else. */
    ranking: `${SCOPE}${scope}board`,
    /** Player id to their row, as JSON. The figures behind the order. */
    rows: `${SCOPE}${scope}players`,
    /** Folded name to the player id that holds it. Shared by both boards. */
    names: `${SCOPE}names`,
  };
}

/**
 * The keys one mode's careers use.
 *
 * A separate hash and a separate sorted set per board, and deliberately not the
 * innings board's keys. The two records answer different questions and are
 * written on different paths — a career counts every innings, an innings board
 * keeps only the best one — so sharing a key would mean one of the two writes
 * clobbering the other's row the first time somebody had a bad day.
 *
 * The name registry is shared, because a name is a person. A career is ranked
 * under the name its owner claimed on one of the innings boards, and this
 * adapter only ever reads it: claiming is a write with a rule attached, and
 * that rule lives in one place.
 */
function careerKeysFor(scope: string) {
  return {
    /** Player id to their whole career, as JSON. */
    records: `${SCOPE}${scope}careers`,
    /** One ranking a board, named by the board's own key. */
    ranking: (board: string) => `${SCOPE}${scope}career:${board}`,
    names: `${SCOPE}names`,
  };
}
const RATE = `${SCOPE}rate:`;
/** A name's sibling base to the one claimed under it in the last day: see `name-rules.ts`. Shared, like the names. */
const SIBLING = `${SCOPE}sibling:`;
/** Player id to the last new name they took and when: see `RENAME_WINDOW_MS`. Shared, like the names. */
const NAMED = `${SCOPE}named`;
/** The questionnaire's own counter, kept apart from the board's. */
const FEEDBACK_RATE = `${SCOPE}frate:`;
/**
 * Restoring counts twice, and both counters are its own.
 *
 * Its own, because an allowance shared with posting innings would let somebody
 * lock a player out of their own record by playing: sixty innings from a
 * household's address would spend the tries their returning player needs. And
 * twice, because one address working through a name and a thousand addresses
 * working through the same one are different attacks, and only the second
 * counter sees the one this shape actually invites.
 */
const RESTORE_RATE = `${SCOPE}rrate:`;
const RESTORE_NAME_RATE = `${SCOPE}nrate:`;
/** Searches for a name to restore, from one address. */
const FIND_RATE = `${SCOPE}frate:`;

/**
 * No database behind the board. This is a setup that was never finished, not an
 * outage, and the two must not be reported as the same thing: one is fixed by
 * adding an environment variable and the other by waiting.
 */
export class NoDatabase extends Error {
  constructor(missing: string) {
    super(`The board has no database: ${missing} is missing.`);
    this.name = 'NoDatabase';
  }
}

/**
 * The credentials Vercel's Upstash integration injects. They are `KV_`-prefixed
 * rather than `UPSTASH_`-prefixed, which is why this does not use the client's
 * own `Redis.fromEnv()` — that looks for `UPSTASH_REDIS_REST_URL` and would find
 * nothing here, at runtime, on a page nobody is watching.
 *
 * Reading falls back to the write token, which is usually a kindness and once
 * was not: with only the read-only token set, the board reads perfectly and
 * every submission fails, so the game looks healthy right up until somebody
 * tries to get on it. The fallback stays, because the opposite arrangement is
 * the common one, but a write that has no token of its own now says which token
 * it wanted rather than reporting itself as unreachable.
 */
export function redisFromEnv(readOnly = false): Redis {
  const url = process.env.KV_REST_API_URL;
  const token = readOnly
    ? process.env.KV_REST_API_READ_ONLY_TOKEN ?? process.env.KV_REST_API_TOKEN
    : process.env.KV_REST_API_TOKEN;
  if (!url) throw new NoDatabase('KV_REST_API_URL');
  if (!token) throw new NoDatabase(readOnly ? 'KV_REST_API_READ_ONLY_TOKEN and KV_REST_API_TOKEN' : 'KV_REST_API_TOKEN');
  return new Redis({ url, token });
}

export function upstashStore<I>(redis: Redis, scope = ''): BoardStore<I> {
  const KEY = keysFor(scope);
  return {
    async top(n) {
      // Flat pairs come back: member, score, member, score.
      const flat = await redis.zrange<(string | number)[]>(KEY.ranking, 0, n - 1, { rev: true, withScores: true });
      const ranked: { id: string; score: number }[] = [];
      for (let i = 0; i + 1 < flat.length; i += 2) ranked.push({ id: String(flat[i]), score: Number(flat[i + 1]) });
      return ranked;
    },

    async slice(start, count) {
      if (count <= 0) return [];
      const from = Math.max(0, start);
      const flat = await redis.zrange<(string | number)[]>(KEY.ranking, from, from + count - 1, { rev: true, withScores: true });
      const ranked: { id: string; score: number }[] = [];
      for (let i = 0; i + 1 < flat.length; i += 2) ranked.push({ id: String(flat[i]), score: Number(flat[i + 1]) });
      return ranked;
    },

    async rows(ids) {
      if (!ids.length) return [];
      // One command for the whole board. The answer is keyed by field rather
      // than ordered, so it is put back into the ranking's order here.
      const found = await redis.hmget<Record<string, StoredRow<I>>>(KEY.rows, ...ids);
      return ids.map(id => found?.[id] ?? null);
    },

    async standing(id) {
      // Three commands in one round trip: the place, the score that holds it,
      // and how many are on the board. The ranking is never trimmed, so the
      // place is a true one however far below the fifty it is.
      const [rank, score, total] = await redis.pipeline()
        .zrevrank(KEY.ranking, id).zscore(KEY.ranking, id).zcard(KEY.ranking)
        .exec<[number | null, number | string | null, number]>();
      return {
        rank: rank === null || rank === undefined ? null : Number(rank) + 1,
        score: score === null || score === undefined ? null : Number(score),
        total: Number(total) || 0,
      };
    },

    async record(id, score, row) {
      // GT writes only when the new score is higher; CH makes the reply say
      // whether anything changed, which is the only way to know from one call.
      const changed = await redis.zadd(KEY.ranking, { gt: true, ch: true }, { score, member: id });
      if (!changed) return false;
      await redis.hset(KEY.rows, { [id]: row });
      return true;
    },

    async claimName(folded, id) {
      // Set-if-absent, so two players claiming the same name in the same second
      // cannot both be told it is free.
      const claimed = await redis.hsetnx(KEY.names, folded, id);
      if (claimed) return id;
      return (await redis.hget<string>(KEY.names, folded)) ?? id;
    },

    async nameOwner(folded) {
      return (await redis.hget<string>(KEY.names, folded)) ?? null;
    },

    async recentSibling(base) {
      return (await redis.get<{ id: string; name: string }>(SIBLING + base)) ?? null;
    },

    async markSibling(base, id, name, windowSeconds) {
      // A key of its own that expires by itself, so nothing about a name
      // claimed today is still kept tomorrow.
      await redis.set(SIBLING + base, { id, name }, { ex: windowSeconds });
    },

    async lastNamed(id) {
      return (await redis.hget<{ name: string; at: number }>(NAMED, id)) ?? null;
    },

    async markNamed(id, name, at) {
      // One hash across every board, beside the registry: a name is a person,
      // not a ladder, so the month runs once whichever board it was taken on.
      await redis.hset(NAMED, { [id]: { name, at } });
    },

    async rename(id, name) {
      const row = await redis.hget<StoredRow<I>>(KEY.rows, id);
      if (row && row.name !== name) await redis.hset(KEY.rows, { [id]: { ...row, name } });
    },

    async hits(address, windowSeconds) {
      const key = RATE + address;
      const count = await redis.incr(key);
      // Only the first hit in a window sets the clock, so the window rolls
      // forward from the first submission rather than from the latest.
      if (count === 1) await redis.expire(key, windowSeconds);
      return count;
    },
  };
}

/**
 * Careers in Redis, written to cost as little as the board does.
 *
 * Counting an innings is two commands against the hash plus one `ZADD` a
 * board, and reading a whole mode's boards is one `ZRANGE` each and a single
 * `HMGET` for everybody who appears on any of them. Nothing walks a key space
 * and nothing reads a row at a time.
 *
 * `rank` uses `GT` rather than a plain write. A career total only ever rises,
 * so a lower score arriving is a request that overtook a newer one, and taking
 * it would move a player down a board they had already climbed.
 */
export function upstashCareer<C>(redis: Redis, scope: string): CareerStore<C> {
  const KEY = careerKeysFor(scope);
  return {
    async read(id) {
      const found = await redis.hget<StoredCareer<C>>(KEY.records, id);
      return found ?? null;
    },

    async write(id, held) {
      await redis.hset(KEY.records, { [id]: held });
    },

    async rank(board, id, score) {
      await redis.zadd(KEY.ranking(board), { gt: true }, { score, member: id });
    },

    async top(board, n) {
      // Flat pairs come back: member, score, member, score.
      const flat = await redis.zrange<(string | number)[]>(KEY.ranking(board), 0, n - 1, { rev: true, withScores: true });
      const ranked: { id: string; score: number }[] = [];
      for (let i = 0; i + 1 < flat.length; i += 2) ranked.push({ id: String(flat[i]), score: Number(flat[i + 1]) });
      return ranked;
    },

    async place(board, id) {
      const rank = await redis.zrevrank(KEY.ranking(board), id);
      return rank === null || rank === undefined ? null : Number(rank) + 1;
    },

    async many(ids) {
      if (!ids.length) return [];
      const found = await redis.hmget<Record<string, StoredCareer<C>>>(KEY.records, ...ids);
      return ids.map(id => found?.[id] ?? null);
    },

    async nameHolder(folded) {
      return (await redis.hget<string>(KEY.names, folded)) ?? null;
    },

    async hits(address, windowSeconds) {
      const key = RATE + address;
      const count = await redis.incr(key);
      if (count === 1) await redis.expire(key, windowSeconds);
      return count;
    },
  };
}

/**
 * The questionnaire, in the same database.
 *
 * A list rather than a sorted set or a hash, because what is wanted of it is
 * never anything but "the most recent few hundred, newest first": nothing ranks
 * a form, nothing looks one up by id, and the only read is the one that hands
 * the lot to a spreadsheet. `LPUSH` then `LTRIM` is two commands a form and
 * keeps the list from growing past `FEEDBACK_KEPT` without anything having to
 * come along later and tidy it.
 *
 * The rate counter is deliberately not the board's. They are separate
 * allowances over separate things — somebody who has posted forty innings has
 * not filled in forty questionnaires — and sharing one key would let an evening
 * of play use up the right to say what they thought of it.
 */
export function upstashFeedback(redis: Redis): FeedbackStore {
  const key = `${SCOPE}feedback`;
  return {
    async save(entry) {
      await redis.lpush(key, JSON.stringify(entry));
      await redis.ltrim(key, 0, FEEDBACK_KEPT - 1);
    },
    async read(limit) {
      const held = await redis.lrange<StoredFeedback | string>(key, 0, limit - 1);
      // Upstash parses a JSON-looking value on the way out, so an entry can
      // arrive already an object. A row that will not parse is dropped rather
      // than repaired: one unreadable form must not cost the other thousand.
      return held.flatMap(one => {
        if (one && typeof one === 'object') return [one as StoredFeedback];
        try { return [JSON.parse(String(one)) as StoredFeedback]; } catch { return []; }
      });
    },
    async hits(address, windowSeconds) {
      const counter = `${FEEDBACK_RATE}${address}`;
      const count = await redis.incr(counter);
      if (count === 1) await redis.expire(counter, windowSeconds);
      return count;
    },
  };
}

/**
 * The keys kept in Redis: one hash, keyed by the folded name.
 *
 * Keyed by the name rather than by the player id, because the name is what a
 * player restoring can tell us — the id is the thing they have lost. The name
 * registry is the same one the board claims into, deliberately: who holds a
 * name is one fact, and a second copy of it here would be a second copy to
 * disagree.
 *
 * Nothing here is scoped to a ladder. A key is a person's, like their name.
 */
export function upstashRecovery(redis: Redis): RecoveryStore {
  const keys = `${SCOPE}keys`;
  const names = `${SCOPE}names`;
  const passwords = `${SCOPE}passwords`;
  const questions = `${SCOPE}questions`;
  // A sorted set with every score 0, which Redis keeps in member order: a
  // prefix search is one ZRANGE BYLEX, however many names there are.
  const findable = `${SCOPE}findable`;
  const count = async (counter: string, windowSeconds: number) => {
    const count = await redis.incr(counter);
    // Only the first spends the clock, so the window rolls from the first try
    // rather than from the latest — otherwise a steady drip never expires.
    if (count === 1) await redis.expire(counter, windowSeconds);
    return count;
  };
  return {
    async keyFor(folded) {
      const held = await redis.hget<StoredKey | string>(keys, folded);
      if (!held) return null;
      // Upstash parses a JSON-looking value on the way out, so a record can
      // arrive already an object. One that will not parse is no key rather
      // than a crash: the player is told no and can make another.
      if (typeof held === 'object') return held as StoredKey;
      try { return JSON.parse(String(held)) as StoredKey; } catch { return null; }
    },
    async putKey(folded, held) {
      await redis.hset(keys, { [folded]: JSON.stringify(held) });
    },
    async holderOf(folded) {
      return (await redis.hget<string>(names, folded)) ?? null;
    },
    async triesFrom(address, windowSeconds) {
      return count(`${RESTORE_RATE}${address}`, windowSeconds);
    },
    async triesAt(folded, windowSeconds) {
      return count(`${RESTORE_NAME_RATE}${folded}`, windowSeconds);
    },
    async passwordOf(playerId) {
      const held = await redis.hget<StoredPassword | string>(passwords, playerId);
      if (!held) return null;
      // Parsed on the way out, as a key is: see `keyFor`.
      if (typeof held === 'object') return held as StoredPassword;
      try { return JSON.parse(String(held)) as StoredPassword; } catch { return null; }
    },
    async putPassword(playerId, held) {
      await redis.hset(passwords, { [playerId]: JSON.stringify(held) });
    },
    async questionOf(playerId) {
      const held = await redis.hget<StoredAnswer | string>(questions, playerId);
      if (!held) return null;
      if (typeof held === 'object') return held as StoredAnswer;
      try { return JSON.parse(String(held)) as StoredAnswer; } catch { return null; }
    },
    async putQuestion(playerId, held) {
      await redis.hset(questions, { [playerId]: JSON.stringify(held) });
    },
    async listName(entry) {
      await redis.zadd(findable, { score: 0, member: entry });
    },
    async namesFrom(prefix, limit) {
      // `\xff` sorts after every character a folded name or a space can be,
      // so this is everything that begins with the prefix.
      const found = await redis.zrange<unknown[]>(findable, `[${prefix}`, `[${prefix}\xff`, { byLex: true, offset: 0, count: limit });
      return found.map(String);
    },
    async searchesFrom(address, windowSeconds) {
      return count(`${FIND_RATE}${address}`, windowSeconds);
    },
  };
}

/**
 * The challenges kept in Redis.
 *
 * One hash per challenge, which is the whole reason a challenge is cheap:
 * reading one is a single `HGETALL` and writing an answer is a single `HSET`
 * that cannot touch the other innings. `at` and `host` are the challenge's own
 * fields and every other field is a player id. They cannot collide — a player id
 * always carries a dash and neither reserved name does.
 *
 * A challenge's key carries a week-long TTL and every write pushes it out.
 * Reads deliberately do not, which is what keeps a read at exactly one command:
 * a challenge nobody has written to for a week was never answered, and it should
 * go. The counters are separate from the board's so that a busy week of
 * challenges cannot spend the budget that puts people on the fifty.
 */
export function upstashChallenges(redis: Redis): ChallengeStore {
  const key = (code: string) => `${SCOPE}ch:${code}`;
  const rate = (kind: string, address: string) => `${SCOPE}chrate:${kind}:${address}`;
  const list = (playerId: string) => `${SCOPE}chu:${playerId}`;
  // One field a match, the room's code, holding how it went. `chr:` held the
  // running totals of an earlier build and is no longer read.
  const outcomes = (playerId: string) => `${SCOPE}chro:${playerId}`;
  // The Rivals board: a sorted set for the order and one hash of rows, the
  // same two keys every other board is, so the top fifty is two commands.
  const ranking = `${SCOPE}rvboard`;
  const rows = `${SCOPE}rvplayers`;
  // The board's name registry, read and never written from here.
  const names = `${SCOPE}names`;
  return {
    async claim(code, challenge, ttlSeconds) {
      // Set-if-absent on one field, so two challenges drawn onto the same code
      // in the same second cannot both be told it was free.
      const claimed = await redis.hsetnx(key(code), 'host', challenge.host);
      if (!claimed) return false;
      // The expiry goes on before the rest does, and not after. A process that
      // died between the two would otherwise leave a key holding one field, with
      // no TTL and no way for anybody to use or clear it — a code burnt for
      // good. This way the worst case expires like any challenge.
      await redis.expire(key(code), ttlSeconds);
      await redis.hset(key(code), {
        at: challenge.at, v: challenge.v,
        // Left off rather than written as null: a null field reads back as the
        // string "null", and a room is not a rematch of a room called that.
        ...(challenge.rematchOf ? { rematchOf: challenge.rematchOf } : {}),
        // A challenge from a profile: its own two fields, beside the innings.
        ...(challenge.invite ? { invite: challenge.invite, mode: challenge.mode ?? 'classic' } : {}),
        ...challenge.players,
      });
      return true;
    },

    async read(code) {
      // One command for the whole challenge, both innings included.
      const held = await redis.hgetall<Record<string, unknown>>(key(code));
      if (!held || !held.host) return null;
      const players: Record<string, StoredPlayer> = {};
      for (const [field, value] of Object.entries(held)) {
        // Anything that is not one of the room's own fields is an innings, and
        // anything that is not an object is not an innings at all.
        if (field === 'at' || field === 'host' || field === 'v' || field === 'rematchOf' || field === 'invite' || field === 'mode') continue;
        if (value && typeof value === 'object') players[field] = value as StoredPlayer;
      }
      const invite = held.invite && typeof held.invite === 'object' ? held.invite as StoredInvite : null;
      return {
        at: Number(held.at) || 0,
        host: String(held.host),
        v: Number(held.v) || 0,
        rematchOf: typeof held.rematchOf === 'string' && held.rematchOf ? held.rematchOf : null,
        players,
        ...(invite ? { invite, mode: held.mode === 'super10' ? 'super10' as const : 'classic' as const } : {}),
      };
    },

    async write(code, change, ttlSeconds) {
      const fields: Record<string, unknown> = { ...change.players, ...(change.invite ? { invite: change.invite } : {}) };
      // Nothing to say is nothing to send: a write with no fields is an error
      // from Redis rather than a no-op, and would cost a command to be told so.
      if (!Object.keys(fields).length) return;
      await redis.hset(key(code), fields);
      // Answered today, so it is not going anywhere for another week.
      await redis.expire(key(code), ttlSeconds);
    },

    async hits(kind, address, windowSeconds) {
      const counter = rate(kind, address);
      const count = await redis.incr(counter);
      // Only the first hit in a window sets the clock, so the window rolls
      // forward from the first call rather than from the latest.
      if (count === 1) await redis.expire(counter, windowSeconds);
      return count;
    },

    // One set per player of the rooms they are in. It is what makes the list
    // and the result-on-open work from any phone that holds the same id —
    // which, through the career key, is any phone of theirs. It lives as long
    // as the longest-lived room in it and every join pushes that out.
    async index(playerId, code, ttlSeconds) {
      await redis.sadd(list(playerId), code);
      await redis.expire(list(playerId), ttlSeconds);
    },
    async indexed(playerId) {
      return (await redis.smembers(list(playerId))) ?? [];
    },
    async unindex(playerId, code) {
      await redis.srem(list(playerId), code);
    },

    // The record is the one thing here with no expiry. Rooms go after a month;
    // what they came to is a career figure and stays as long as the career.
    async outcomes(playerId) {
      const held = await redis.hgetall<Record<string, unknown>>(outcomes(playerId));
      const kept: Record<string, RivalsResult> = {};
      for (const [code, value] of Object.entries(held ?? {})) {
        const result = unpackResult(value);
        if (result) kept[code] = result;
      }
      return kept;
    },
    async setOutcome(playerId, code, result) {
      await redis.hset(outcomes(playerId), { [code]: packResult(result) });
    },
    async unseat(code, playerId) {
      await redis.hdel(key(code), playerId);
    },
    async nameHolders(folded) {
      if (!folded.length) return [];
      const found = await redis.hmget<Record<string, string>>(names, ...folded);
      return folded.map(name => (found?.[name] != null ? String(found[name]) : null));
    },
    async rank(playerId, score, row) {
      // A plain write, not GT: a room that finished twice can turn a win into
      // a loss, and the board has to be able to follow it down.
      await redis.zadd(ranking, { score, member: playerId });
      await redis.hset(rows, { [playerId]: row });
    },
    async unrank(playerId) {
      await redis.zrem(ranking, playerId);
      await redis.hdel(rows, playerId);
    },
    async topRivals(n) {
      const ids = (await redis.zrange<string[]>(ranking, 0, n - 1, { rev: true })).map(String);
      if (!ids.length) return [];
      const found = await redis.hmget<Record<string, StoredRivalsRow>>(rows, ...ids);
      return ids.flatMap(id => (found?.[id] ? [{ playerId: id, ...found[id] }] : []));
    },
    // The profiles' handle to id, read and never written from here.
    async idOf(handle) { return (await redis.hget<string>(`${SCOPE}handles`, handle)) ?? null; },
  };
}

/**
 * Each player's Dressing Room, one field a player in one hash: a read is one
 * `HGET` and a save one `HGET` and one `HSET`, on a key no board reads. Its
 * own rate counter, because a pick is not an innings and should not spend a
 * player's allowance for them.
 */
export function upstashDressing(redis: Redis): DressingStore {
  const key = `${SCOPE}dressing`, rate = `${SCOPE}drate:`;
  return {
    async read(playerId) { return (await redis.hget<SavedDressing>(key, playerId)) ?? null; },
    async write(playerId, saved) { await redis.hset(key, { [playerId]: saved }); },
    async hits(address, windowSeconds) {
      const count = await redis.incr(rate + address);
      if (count === 1) await redis.expire(rate + address, windowSeconds);
      return count;
    },
  };
}

/**
 * The year recaps: each player's year as one field of `recap:<year>`, and the
 * year's totals as counters in `recap:<year>:all`, raised in place so two
 * innings counted at once both land. One request raises them all.
 */
export function upstashRecap(redis: Redis): RecapStore {
  const key = (year: number) => `${SCOPE}recap:${year}`;
  return {
    async read(year, playerId) { return (await redis.hget<YearRecap>(key(year), playerId)) ?? null; },
    async write(year, playerId, recap) { await redis.hset(key(year), { [playerId]: recap }); },
    async readTotals(year) {
      const all = (await redis.hgetall<Record<string, number | string>>(`${key(year)}:all`)) ?? {};
      return Object.fromEntries(Object.entries(all).map(([field, count]) => [field, Number(count) || 0]));
    },
    async add(year, counts) {
      const raised = Object.entries(counts).filter(([, by]) => by);
      if (!raised.length) return;
      const pipe = redis.pipeline();
      for (const [field, by] of raised) pipe.hincrby(`${key(year)}:all`, field, by);
      await pipe.exec();
    },
  };
}

/**
 * The Weekly Slogger Leaderboard (`week-store.ts`): a hash of records and a
 * sorted set of the named a week, both let go five weeks on; one hash of what
 * the race keeps across weeks; and a week's result, written only if absent. An
 * innings is two reads, one pipeline and two more reads for its place.
 */
export function upstashWeek(redis: Redis): WeekStore {
  const records = (week: string) => `${SCOPE}week:${week}`;
  const ranking = (week: string) => `${SCOPE}weekrank:${week}`;
  const meta = `${SCOPE}weekmeta`;
  const result = (week: string) => `${SCOPE}weekresult:${week}`;
  const passes = (week: string) => `${SCOPE}weekpass:${week}`;
  const many = async (key: string, ids: readonly string[]) => {
    if (!ids.length) return [];
    const found = await redis.hmget<Record<string, unknown>>(key, ...ids);
    return ids.map(id => found?.[id] ?? null);
  };
  return {
    async read(week, id) { return (await redis.hget(records(week), id)) ?? null; },
    many: (week, ids) => many(records(week), ids),
    async meta(id) { return (await redis.hget(meta, id)) ?? null; },
    metas: ids => many(meta, ids),
    async write(week, id, record, kept, score) {
      const pipe = redis.pipeline();
      pipe.hset(records(week), { [id]: record });
      pipe.expire(records(week), WEEK_TTL_SECONDS);
      pipe.hset(meta, { [id]: kept });
      if (score === null) pipe.zrem(ranking(week), id);
      else {
        pipe.zadd(ranking(week), { score, member: id });
        pipe.expire(ranking(week), WEEK_TTL_SECONDS);
      }
      await pipe.exec();
    },
    async writeMetas(written) { if (Object.keys(written).length) await redis.hset(meta, written); },
    async slice(week, from, count) {
      if (count <= 0) return [];
      const flat = await redis.zrange<(string | number)[]>(ranking(week), from, from + count - 1, { rev: true, withScores: true });
      const ranked: { id: string; score: number }[] = [];
      for (let i = 0; i + 1 < flat.length; i += 2) ranked.push({ id: String(flat[i]), score: Number(flat[i + 1]) });
      return ranked;
    },
    async place(week, id) {
      const rank = await redis.zrevrank(ranking(week), id);
      return rank === null || rank === undefined ? null : Number(rank) + 1;
    },
    async count(week) { return Number(await redis.zcard(ranking(week))) || 0; },
    async result(week) { return (await redis.get<WeekResult>(result(week))) ?? null; },
    async keep(week, kept) { return (await redis.set(result(week), kept, { nx: true })) === 'OK'; },
    async replace(week, kept) { await redis.set(result(week), kept); },
    async remember(id, nonce, week) { await redis.set(`${SCOPE}weekpost:${id}`, { nonce, week }, { ex: POST_TTL_SECONDS }); },
    async recall(id, nonce) {
      const last = await redis.get<{ nonce?: unknown; week?: WeekPost | WeekHeld }>(`${SCOPE}weekpost:${id}`);
      return last?.nonce === nonce ? last.week ?? null : null;
    },
    async notePass(week, by, ids, at) {
      if (!ids.length) return;
      const pipe = redis.pipeline();
      pipe.hset(passes(week), Object.fromEntries(ids.map(id => [id, { by, at }])));
      pipe.expire(passes(week), WEEK_TTL_SECONDS);
      await pipe.exec();
    },
    async passed(week, id) {
      const note = await redis.hget<{ by?: unknown; at?: unknown }>(passes(week), id);
      return note && typeof note.by === 'string' && Number(note.at) > 0 ? { by: note.by, at: Number(note.at) } : null;
    },
  };
}

/** The innings begun and not yet counted (`week-guard.ts`): one key a player a mode, taken with GETDEL so a start is used once. */
export function upstashStarts(redis: Redis): StartStore {
  const key = (id: string, mode: string) => `${SCOPE}weekstart:${mode}:${id}`;
  return {
    async open(id, mode, at) { await redis.set(key(id, mode), at, { ex: START_TTL_SECONDS }); },
    async take(id, mode) {
      const at = Number(await redis.getdel(key(id, mode)));
      return Number.isFinite(at) && at > 0 ? at : null;
    },
    async hits(address, windowSeconds) {
      const counter = `${SCOPE}weekstartrate:${address}`;
      const count = await redis.incr(counter);
      if (count === 1) await redis.expire(counter, windowSeconds);
      return count;
    },
  };
}

/**
 * Who is around (`live-store.ts`): one hash, handle to the last check-in. A
 * check-in is two commands, the name's owner read and the field written; the
 * list is one, and it sits in the edge cache, so a busy board costs what a
 * quiet one does. Stale fields are dropped as a list finds them.
 */
export function upstashLive(redis: Redis): LiveStore {
  const live = `${SCOPE}live`, names = `${SCOPE}names`;
  return {
    async nameOwner(folded) { return (await redis.hget<string>(names, folded)) ?? null; },
    async write(handle, entry) { await redis.hset(live, { [handle]: entry }); },
    async readAll() { return (await redis.hgetall<Record<string, StoredLive>>(live)) ?? {}; },
    async remove(handles) { if (handles.length) await redis.hdel(live, ...handles); },
  };
}

/**
 * Super Knockout's matches with friends (`knockout-store.ts`): one hash a
 * match, every member and every ball a field of it, so a read is one HGETALL
 * however many are batting, and a ball is one HSETNX that can never land on
 * another. Each player's open invites are a hash of their own, code to who
 * asked. All of it expires with the evening.
 */
export function upstashKnockouts(redis: Redis): KnockoutStore {
  const key = (code: string) => `${SCOPE}ko:${code}`;
  const asked = (id: string) => `${SCOPE}koinv:${id}`;
  const rate = (kind: string, address: string) => `${SCOPE}korate:${kind}:${address}`;
  const handles = `${SCOPE}handles`;
  return {
    async claim(code, fields, ttl) {
      const claimed = await redis.hsetnx(key(code), 'host', fields.host);
      if (!claimed) return false;
      // The expiry first, so a process that dies before the rest leaves a key that still goes.
      await redis.expire(key(code), ttl);
      await redis.hset(key(code), fields);
      return true;
    },
    async read(code) { return (await redis.hgetall<Record<string, unknown>>(key(code))) ?? null; },
    async set(code, fields, ttl) {
      if (!Object.keys(fields).length) return;
      const pipe = redis.pipeline();
      pipe.hset(key(code), fields);
      pipe.expire(key(code), ttl);
      await pipe.exec();
    },
    async setOnce(code, field, value) { return (await redis.hsetnx(key(code), field, value)) === 1; },
    async drop(code, fields) { if (fields.length) await redis.hdel(key(code), ...fields); },
    async swap(code, fields, drop, ttl) {
      const step = redis.multi();
      if (drop.length) step.hdel(key(code), ...drop);
      if (Object.keys(fields).length) step.hset(key(code), fields);
      step.expire(key(code), ttl);
      await step.exec();
    },
    async hits(kind, address, windowSeconds) {
      const count = await redis.incr(rate(kind, address));
      if (count === 1) await redis.expire(rate(kind, address), windowSeconds);
      return count;
    },
    async invite(id, code, invite, ttl) {
      const pipe = redis.pipeline();
      pipe.hset(asked(id), { [code]: invite });
      pipe.expire(asked(id), ttl);
      await pipe.exec();
    },
    async invites(id) { return (await redis.hgetall<Record<string, StoredMatchInvite>>(asked(id))) ?? {}; },
    async uninvite(id, code) { await redis.hdel(asked(id), code); },
    async idOf(handle) { return (await redis.hget<string>(handles, handle)) ?? null; },
  };
}

/**
 * Super Knockout's careers and ladders (`knockout-ledger.ts`): one hash of
 * records by player id, and a sorted set a ladder, the two with a week keeping
 * one a week that goes three weeks on. A match is paid in three round trips:
 * the records and the names' owners read, then every write in one pipeline.
 * Scores are plain writes, not GT: a win rate can fall.
 */
export function upstashLedger(redis: Redis): KnockoutLedger {
  const records = `${SCOPE}kocareers`, names = `${SCOPE}names`;
  const board = (name: string) => `${SCOPE}koboard:${name}`;
  return {
    async many(ids) {
      if (!ids.length) return [];
      const found = await redis.hmget<Record<string, StoredKnockoutCareer>>(records, ...ids);
      return ids.map(id => found?.[id] ?? null);
    },
    async owners(folded) {
      if (!folded.length) return [];
      const found = await redis.hmget<Record<string, string>>(names, ...folded);
      return folded.map(name => (found?.[name] != null ? String(found[name]) : null));
    },
    async save(written, ranks) {
      if (!Object.keys(written).length && !ranks.length) return;
      const pipe = redis.pipeline();
      if (Object.keys(written).length) pipe.hset(records, written);
      for (const rank of ranks) {
        pipe.zadd(board(rank.board), { score: rank.score, member: rank.id });
        if (rank.ttlSeconds) pipe.expire(board(rank.board), rank.ttlSeconds);
      }
      await pipe.exec();
    },
    async slice(name, from, count) {
      if (count <= 0) return [];
      const flat = await redis.zrange<(string | number)[]>(board(name), from, from + count - 1, { rev: true, withScores: true });
      const ranked: { id: string; score: number }[] = [];
      for (let i = 0; i + 1 < flat.length; i += 2) ranked.push({ id: String(flat[i]), score: Number(flat[i + 1]) });
      return ranked;
    },
    async place(name, id) {
      const rank = await redis.zrevrank(board(name), id);
      return rank === null || rank === undefined ? null : Number(rank) + 1;
    },
  };
}

/**
 * What the profiles keep (`player-store.ts`): handle to id and the bios in a
 * hash each, a day's viewers as a set that expires a little after the week it
 * is counted in, and each player's events as a short list, trimmed and expired
 * as it is pushed. Its own rate counter, as the Dressing Room has.
 */
export function upstashPlayers(redis: Redis): PlayerStore {
  const handles = `${SCOPE}handles`, bios = `${SCOPE}bios`, rate = `${SCOPE}prate:`;
  const seen = (id: string, day: string) => `${SCOPE}seen:${id}:${day}`;
  const act = (id: string) => `${SCOPE}act:${id}`;
  return {
    async rememberHandle(handle, id) { await redis.hset(handles, { [handle]: id }); },
    async idOf(handle) { return (await redis.hget<string>(handles, handle)) ?? null; },
    async readBio(id) { return (await redis.hget<StoredBio>(bios, id)) ?? null; },
    async writeBio(id, bio) {
      if (bio) await redis.hset(bios, { [id]: bio });
      else await redis.hdel(bios, id);
    },
    async addView(id, day, viewer) {
      const pipe = redis.pipeline();
      pipe.sadd(seen(id, day), viewer);
      pipe.expire(seen(id, day), 8 * 86_400);
      const [added] = await pipe.exec<[number, number]>();
      return Number(added) > 0;
    },
    async views(id, days) {
      const pipe = redis.pipeline();
      for (const day of days) pipe.scard(seen(id, day));
      const counts = await pipe.exec<number[]>();
      return counts.reduce((sum, n) => sum + (Number(n) || 0), 0);
    },
    async addEvent(id, event, keep, ttlSeconds) {
      const pipe = redis.pipeline();
      pipe.lpush(act(id), event);
      pipe.ltrim(act(id), 0, keep - 1);
      pipe.expire(act(id), ttlSeconds);
      await pipe.exec();
    },
    async events(id) { return (await redis.lrange<ActivityEvent>(act(id), 0, -1)) ?? []; },
    async tally(event) { await raiseTally(redis, event); },
    async hits(address, windowSeconds) {
      const count = await redis.incr(rate + address);
      if (count === 1) await redis.expire(rate + address, windowSeconds);
      return count;
    },
  };
}

/** Every store a profile reads, over one connection. */
export function upstashProfiles(redis: Redis): ProfileStores {
  return {
    players: upstashPlayers(redis),
    boards: {
      classic: upstashStore(redis, CLASSIC_LADDER.scope),
      survive: upstashStore(redis, SURVIVE_LADDER.scope),
      team: upstashStore(redis, MARATHON_TEAM_LADDER.scope),
      solo: upstashStore(redis, MARATHON_SOLO_LADDER.scope),
      super10: upstashStore(redis, SUPER10_LADDER.scope),
      super10solo: upstashStore(redis, SUPER10_SOLO_LADDER.scope),
    },
    careers: {
      classic: upstashCareer(redis, BLAST_CAREER.scope),
      survive: upstashCareer(redis, SURVIVE_CAREER.scope),
      marathon: upstashCareer(redis, MARATHON_CAREER.scope),
      super10: upstashCareer(redis, SUPER10_CAREER.scope),
    },
    recap: upstashRecap(redis),
    week: upstashWeek(redis),
  };
}

/**
 * A player excited about Super10, from its page while it is coming soon: kept
 * in a set, so a player counts once however often they press, and tallied by
 * the day the first press lands (`super10-excited`). The set's size is the
 * figure; `scripts/super10-report.ts` reads both. Never throws.
 */
export async function countExcited(redis: Redis, playerId: string, now = Date.now()): Promise<boolean> {
  try {
    const fresh = await redis.sadd(`${SCOPE}excited:super10`, playerId);
    if (fresh) await raiseTally(redis, 'super10-excited', now);
    return fresh > 0;
  } catch { return false; }
}

/**
 * One password or key event counted (`tally.ts`): its total and its day's, in
 * one round trip. Never throws: a count is never worth a player's restore.
 */
export async function raiseTally(redis: Redis, event: Tally, now = Date.now()) {
  try {
    const pipe = redis.pipeline();
    for (const field of tallyFields(event, now)) pipe.hincrby(`${SCOPE}tally`, field, 1);
    await pipe.exec();
  } catch { /* Counting never fails what it rides on. */ }
}
