import type { Challenge } from './challenge-api';
import { ownsHandle } from './handle';
import { DECLINE_WAIT_MS, left, totalOf } from './invite';
import type { OwnActivity } from './profile-api';
import { ordinal } from './knockout-points';
import type { PlayerWeek, WeekAnswer } from '../server/week-store';
import { DAY_MS, GRACE_MS, PER_DAY, weekEnd, weekStart } from './week-race';
import { FINAL_HOURS_MS, deadline, weekEndView, wouldGain, type WeekAgo } from './week-view';

/**
 * The Notifications screen (Figma section 23, lane E): the latest of what
 * happened to this player, gathered from what the store already
 * answers — their rooms (`/api/challenge?player=`) and their profile's
 * activity (`/api/profile?player=`), and the week's race — so nothing new is
 * kept for it but who last went past them this week.
 *
 * Every item is one of three kinds, which are the screen's filters:
 * challenges (one waiting on you, theirs being batted, declined, unanswered),
 * results (a match settled), and the board (chased, beaten, surpassed). A
 * challenge waiting on you is in NEEDS YOU at the top; the rest are TODAY and
 * EARLIER. Thirty days, newest fifty.
 *
 * Seen is this browser's, by time (`hitman-notices-seen`): an item newer than
 * the last time the screen was opened is new. The bell counts the new ones
 * and every challenge still waiting on you, so opening clears the first and
 * answering the second.
 */

export type NoticeFilter = 'all' | 'challenges' | 'results' | 'board';
export type NoticeMode = 'classic' | 'super10' | 'marathon' | 'survive' | 'knockout' | 'week';

export interface Notice {
  /** Stable across reads, for the row's key and a test. */
  id: string;
  kind: Exclude<NoticeFilter, 'all'>;
  at: number;
  /** A challenge waiting on this player: NEEDS YOU, and in the bell's count until answered. */
  needsYou: boolean;
  face: { handle: string; name: string; avatar: number };
  title: string;
  mode: NoticeMode;
  /** After the mode: what it left, or how long. */
  sub: string;
  /** The one key on the row. */
  key: { kind: 'answer'; code: string } | { kind: 'again'; handle: string } | { kind: 'winback'; event: number } | { kind: 'join'; code: string }
    | { kind: 'play' } | { kind: 'week'; ago: WeekAgo } | { kind: 'share' } | null;
  /** A settled match's verdict. */
  chip: 'W' | 'L' | 'D' | null;
  /** A Super Knockout match's finish, where a Rival Match has its verdict: 2nd, in green when it was in the points' places. */
  finish?: { word: string; top: boolean } | null;
  /** The room a challenge or result opens. */
  code: string | null;
  /** The weekly race's rows: the week a tap opens; a gold crown for a face where the row is about nobody; the winner's own, on gold. */
  week?: { ago: WeekAgo; crown: boolean; gold: boolean };
}

export const NOTICE_DAYS = 30;
export const NOTICES_KEPT = 50;
const HOUR = 3_600_000, DAY = 24 * HOUR;
export const SEEN_KEY = 'hitman-notices-seen';

export const MODE_NAME: Record<NoticeMode, string> = { classic: 'The Blast', super10: 'Super10', marathon: 'Test Marathon', survive: 'Test Survival', knockout: 'Super Knockout', week: 'Weekly Slogger' };

/**
 * What Super Knockout adds (Figma section 42, R5): the matches this player has been asked into and not joined, and
 * their own last few matches with what each paid. Both come from what the game already asks the store for
 * (`readMatchInvites`, the player's standing), so nothing new is kept for the screen.
 */
export interface KnockoutNews {
  invites: readonly { code: string; by: string; byAvatar: number; at: number; size: number }[];
  recent: readonly { at: number; place: number; points: number }[];
  you: { name: string; avatar: number };
}

/** Super Knockout's rows: an invite waiting is NEEDS YOU with JOIN, a match played is a result with the place it ended in. */
export function knockoutNotices(news: KnockoutNews, now: number): Notice[] {
  const base = { mode: 'knockout' as const, chip: null, code: null };
  const invites: Notice[] = news.invites.map(invite => ({
    ...base, id: `ko-invite:${invite.code}`, kind: 'challenges', at: invite.at, needsYou: true,
    face: { handle: '', name: invite.by, avatar: invite.byAvatar }, title: `${invite.by} invited you to a match`,
    sub: `${invite.size} in · code ${invite.code}`, key: { kind: 'join', code: invite.code },
  }));
  // A record from before the time was kept has none: it would only say "now" for ever.
  const results: Notice[] = news.recent.filter(one => one.at > 0).map(one => ({
    ...base, id: `ko-result:${one.at}`, kind: 'results', at: one.at, needsYou: false,
    face: { handle: '', name: news.you.name, avatar: news.you.avatar },
    title: one.place > 0 ? `You finished ${ordinal(one.place)} of 12` : 'You ran away from a match',
    sub: `${one.points > 0 ? `+${one.points} ${one.points === 1 ? 'point' : 'points'}` : 'no points'} · ${agoOf(one.at, now)}`,
    key: null, finish: one.place > 0 ? { word: ordinal(one.place), top: one.place <= 3 } : null,
  }));
  return [...invites, ...results];
}

/** What the weekly race's rows are told off: the week as it runs with last week's result, and the player's own line for each. */
export interface WeekNews {
  answer: WeekAnswer | null;
  standing: PlayerWeek | null;
  /** Their line for the week just closed. */
  last: PlayerWeek | null;
  you: { handle: string; name: string; avatar: number };
  /** The clock a deadline is said by; the device's own unless a test names one. */
  zone?: string;
}

/**
 * The Weekly Slogger's rows (Figma "Weekly Leaderboard", section AE), under
 * Board. Four kinds, each a fact with one key and never one an innings: who
 * went past them this week, the final hours while a place can still be won,
 * how last week ended for somebody who scored in it, and the new week on its
 * first day, until they have batted in it. Worded shorter than the design's, whose
 * face is narrower than the game's: a title and a line, so a row stays two lines.
 */
export function weekNotices({ answer, standing, last, you, zone }: WeekNews, now: number): Notice[] {
  if (!answer) return [];
  const out: Notice[] = [];
  const crown = { handle: '', name: '', avatar: 0 };
  const row = (id: string, at: number, title: string, sub: string, key: Notice['key'], week: NonNullable<Notice['week']>, who: Notice['face'] = crown): Notice =>
    ({ id: `week:${id}`, kind: 'board', at, needsYou: false, face: who, title, mode: 'week', sub, key, chip: null, code: null, week });
  const { endsAt, week } = answer.board;
  const mine = standing?.week === week ? standing : null;
  if (now < endsAt) {
    const left = endsAt - now;
    if (left <= FINAL_HOURS_MS && mine?.place && mine.place > 1 && mine.behind !== null) {
      // What the day has left to give: two innings count a day, and one over a full day only by what it beats.
      const reach = wouldGain(mine, 'classic', 180, now).gained * Math.max(1, PER_DAY - mine.today.length);
      const above = `#${mine.place - 1}`;
      if (mine.behind <= reach) out.push(row(`final:${week}`, endsAt - FINAL_HOURS_MS, mine.behind ? `Final hours: ${ptsOf(mine.behind)} to ${above}` : `Final hours: level with ${above}`,
        `Ends ${deadline(endsAt, zone)}`, { kind: 'play' }, { ago: 0, crown: true, gold: false }));
    }
    if (mine?.passed && mine.place) {
      const { at, handle, name, avatar } = mine.passed;
      out.push(row(`passed:${week}`, at, `${name} surpassed you`, `You’re #${mine.place} · ${agoOf(at, now)}`, { kind: 'play' }, { ago: 0, crown: false, gold: false }, { handle, name, avatar }));
    }
  }
  const result = answer.last;
  const over = result && weekEndView({ result, mine: last, you: { ...you, look: null } });
  if (result && over) {
    const won = over.kind === 'winner', crowns = Math.max(1, last?.crowns ?? 0);
    out.push(row(`over:${result.week}`, weekEnd(result.week) + GRACE_MS,
      won ? 'You’re Slogger of the Week' : result.winner ? `${result.name} is Slogger of the Week` : 'Nobody took the crown',
      won ? `Your ${crowns === 1 ? 'first' : ordinal(crowns)} crown` : `You finished #${over.place}`,
      over.card ? { kind: 'share' } : { kind: 'week', ago: 1 }, { ago: 1, crown: !result.winner, gold: won },
      won ? you : result.winner ? { handle: result.winner, name: result.name, avatar: result.avatar } : crown));
  }
  const began = weekStart(week) + GRACE_MS;
  if (now >= began && now < began + DAY_MS && !mine?.points) {
    out.push(row(`new:${week}`, began, result?.winner === you.handle ? 'New week. Keep your crown.' : 'New week. All start on 0.',
      dayHours(endsAt - now), { kind: 'play' }, { ago: 0, crown: true, gold: false }));
  }
  return out;
}
const ptsOf = (n: number) => `${n} ${n === 1 ? 'pt' : 'pts'}`;
/** 6d 23h left. */
const dayHours = (ms: number) => { const hours = Math.floor(ms / HOUR); return `${Math.floor(hours / 24)}d ${hours % 24}h left`; };

/** How long ago, as the row says it: now, 5m, 3h, 2d. */
export function agoOf(at: number, now: number): string {
  const gap = Math.max(0, now - at);
  if (gap < 60_000) return 'now';
  if (gap < HOUR) return `${Math.floor(gap / 60_000)}m`;
  if (gap < DAY) return `${Math.floor(gap / HOUR)}h`;
  return `${Math.floor(gap / DAY)}d`;
}

/** One room, as the notice it makes for this player, or none. */
function roomNotice(room: Challenge, me: string, now: number): Notice | null {
  const mode: NoticeMode = room.mode === 'super10' ? 'super10' : 'classic';
  const host = room.players.find(one => one.host) ?? null;
  const mine = !!host && ownsHandle(host.handle, me);
  const other = room.players.find(one => !ownsHandle(one.handle, me)) ?? null;
  const invite = room.invite ?? null;
  const base = { mode, code: room.code, chip: null, key: null, needsYou: false } as const;

  // A settled match is a result, whichever way it was made.
  if (room.state === 'done') {
    // The room's own order decides it: the rival the line is about is the best of the others.
    const mineRow = room.players.find(one => ownsHandle(one.handle, me));
    const them = room.players.filter(one => !ownsHandle(one.handle, me)).sort((a, b) => b.score - a.score)[0];
    if (!mineRow || !them) return null;
    const view = { outcome: (mineRow.score > them.score ? 'W' : mineRow.score < them.score ? 'L' : 'D') as 'W' | 'L' | 'D' };
    const at = Math.max(...room.players.map(one => one.at));
    const score = ` · ${mineRow.runs}–${them.runs}`;
    const title = mineRow.status === 'forfeit' ? `You walked out on ${them.name}`
      : them.status === 'forfeit' ? `${them.name} walked out`
        : view.outcome === 'W' ? `You beat ${them.name}${score}`
          : view.outcome === 'L' ? `${them.name} beat you${score}` : `Dead heat with ${them.name}${score}`;
    return { ...base, id: `room:${room.code}:done`, kind: 'results', at, face: face(them), title, sub: agoOf(at, now), chip: view.outcome };
  }
  if (!invite) return null;

  switch (invite.state) {
    case 'waiting': {
      if (mine || !host) return null;
      const total = totalOf(room);
      return {
        ...base, id: `room:${room.code}:waiting`, kind: 'challenges', at: invite.sentAt ?? room.at, needsYou: true,
        face: face(host), title: `${host.name} challenged you`,
        sub: `chase ${total ?? '—'} · ${left((invite.answerBy ?? now) - now)} left${invite.nudged ? ' · nudged' : ''}`,
        key: { kind: 'answer', code: room.code },
      };
    }
    case 'accepted': {
      // Theirs, being batted: the setter is told; the chaser is batting it.
      if (!mine || !other || room.state !== 'live') return null;
      return { ...base, id: `room:${room.code}:batting`, kind: 'challenges', at: other.joined, face: face(other), title: `${other.name} is batting your challenge`, sub: agoOf(other.joined, now) };
    }
    case 'declined': {
      if (!mine || !other) return null;
      const wait = other.at + DECLINE_WAIT_MS - now;
      return {
        ...base, id: `room:${room.code}:declined`, kind: 'challenges', at: other.at, face: face(other),
        title: `${other.name} declined your challenge`, sub: wait > 0 ? `again in ${left(wait)}` : agoOf(other.at, now),
        key: wait > 0 ? null : { kind: 'again', handle: other.handle },
      };
    }
    case 'unanswered': {
      if (!mine) return null;
      const at = invite.answerBy ?? room.at;
      return {
        ...base, id: `room:${room.code}:unanswered`, kind: 'challenges', at, face: { handle: invite.to, name: invite.name, avatar: invite.avatar },
        title: `${invite.name} didn’t answer`, sub: agoOf(at, now), key: { kind: 'again', handle: invite.to },
      };
    }
    default: return null;
  }
}

const face = (row: { handle: string; name: string; avatar: number }) => ({ handle: row.handle, name: row.name, avatar: row.avatar });

type Event = OwnActivity['events'][number];

/** What a board event says, in a line. */
export function boardTitle(event: Event): string {
  if (event.result && event.kind === 'beat') {
    const theirs = event.result.theirs.kind;
    return theirs === 'won' ? `${event.name} won faster than you` : theirs === 'drawn' ? `${event.name} beat your draw` : `${event.name} outlasted you`;
  }
  if (event.result && event.kind === 'short') return `${event.name} chased your result`;
  if (event.kind === 'short') return `${event.name} chased your ${event.target}`;
  // Every pass moves them down one, and so does a beat unless the chaser was already above.
  const dropped = event.kind === 'passed' || event.dropped !== false;
  if (dropped && event.place === 2) return `${event.name} took #1 from you`;
  return event.kind === 'beat' ? `${event.name} beat your ${event.target} with ${event.runs}` : `${event.name} surpassed you`;
}

function boardSub(event: Event): string {
  if (event.result && event.kind === 'short') return 'Fell short';
  if (event.kind === 'short') return `Fell ${Math.max(1, event.target - event.runs)} short`;
  return event.place ? `You’re #${event.place} now` : 'Off your place';
}

/** Every notice for this player, newest first and NEEDS YOU before everything, thirty days and fifty at most. */
export function noticesOf(rooms: readonly Challenge[], activity: OwnActivity | null, me: string, now = Date.now(), knockout: KnockoutNews | null = null, week: WeekNews | null = null): Notice[] {
  const out: Notice[] = [...(knockout ? knockoutNotices(knockout, now) : []), ...(week ? weekNotices(week, now) : [])];
  for (const room of rooms) {
    const notice = roomNotice(room, me, now);
    if (notice) out.push(notice);
  }
  (activity?.events ?? []).forEach((event, at) => {
    const winnable = (event.kind === 'beat' || event.kind === 'passed') && !event.wonBack;
    out.push({
      id: `event:${event.handle}:${event.at}:${event.kind}`, kind: 'board', at: event.at, needsYou: false,
      face: { handle: event.handle, name: event.name, avatar: event.avatar }, title: boardTitle(event),
      mode: event.mode, sub: `${boardSub(event)} · ${agoOf(event.at, now)}`, key: winnable ? { kind: 'winback', event: at } : null,
      chip: null, code: null,
    });
  });
  return out
    .filter(one => one.needsYou || now - one.at < NOTICE_DAYS * DAY)
    .sort((a, b) => Number(b.needsYou) - Number(a.needsYou) || b.at - a.at)
    .slice(0, NOTICES_KEPT);
}

/** The bell's count: everything newer than the last look, and every challenge still waiting on you. */
export function unseenCount(notices: readonly Notice[], seenAt: number): number {
  return notices.filter(one => one.needsYou || one.at > seenAt).length;
}

/** The count as the bell shows it: nothing at none, 1 to 9, then 9+. */
export const bellLabel = (count: number): string => (count <= 0 ? '' : count > 9 ? '9+' : String(count));

/** The screen's groups under one filter: NEEDS YOU, TODAY, EARLIER, each only where it has something. */
export function noticeGroups(notices: readonly Notice[], filter: NoticeFilter, now = Date.now()): { title: string; notices: Notice[] }[] {
  const shown = notices.filter(one => filter === 'all' || one.kind === filter);
  return [
    { title: 'NEEDS YOU', notices: shown.filter(one => one.needsYou) },
    { title: 'TODAY', notices: shown.filter(one => !one.needsYou && now - one.at < DAY) },
    { title: 'EARLIER', notices: shown.filter(one => !one.needsYou && now - one.at >= DAY) },
  ].filter(group => group.notices.length);
}

export function readSeen(): number {
  try { return Number(localStorage.getItem(SEEN_KEY)) || 0; } catch { return 0; }
}
export function writeSeen(at: number) {
  try { localStorage.setItem(SEEN_KEY, String(at)); } catch { /* Then the bell counts them again next visit. */ }
}
