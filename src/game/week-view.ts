/**
 * What the Weekly Slogger Leaderboard says on screen, worked out from the
 * store's answers and nothing else: the week card on Choose a mode (Figma
 * "Weekly Leaderboard", W4 to W7), the board itself with its three weeks
 * (Q1, S1 to S5) and the player's own week (S6). Pure, so every state is in
 * `tests/week-view.test.ts`; `src/ui/WeekBoard.ts` draws it.
 *
 * Handles only, as the store answers: a row is the player's own when its
 * handle hashes from this browser's id, which the caller says (`you`).
 */

import type { PlayerWeek, WeekAnswer, WeekRow } from '../server/week-store';
import { ordinal as placeWord, weekOf } from './knockout-points';
import {
  BEST_BONUS, DAYS_TO_CROWN, DAY_MS, FINISH_BONUS, FINISH_CAP, PER_DAY, PER_WEEK, POINTS_TABLES, TOP_POINTS, dayOf, weekEnd,
  type WeekMode, type WeekResult,
} from './week-race';

/** How long last week's Slogger stands as a banner over the new week. */
export const SLOGGER_BANNER_MS = 48 * 3_600_000;
/** The weeks the board's tabs reach back to. */
export const WEEK_TABS = [0, 1, 2] as const;
export type WeekAgo = typeof WEEK_TABS[number];

const MODE_NAMES: Record<WeekMode, string> = { classic: 'Blast', marathon: 'Marathon', super10: 'Super10' };

/** 1ST, 2ND, 3RD, 4TH … 11TH, 12TH, 13TH, 21ST. */
export function ordinal(n: number): string {
  return placeWord(n).toUpperCase();
}

/** How long the week has to run, as the card's chip says it: 2D 4H LEFT, and hours and minutes on the last day. */
export function timeLeft(endsAt: number, now: number): { text: string; urgent: boolean } {
  const ms = endsAt - now;
  if (ms <= 0) return { text: 'ENDED', urgent: false };
  const minutes = Math.floor(ms / 60_000);
  const days = Math.floor(minutes / 1440), hours = Math.floor((minutes % 1440) / 60), mins = minutes % 60;
  if (days >= 1) return { text: `${days}D ${hours}H LEFT`, urgent: false };
  return { text: `${hours}H ${mins}M LEFT`, urgent: true };
}

const pts = (n: number) => `${n} ${n === 1 ? 'pt' : 'pts'}`;
const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/** The race's first week: nobody was ranked the week before (or it was never settled). */
function launchWeek(answer: WeekAnswer): boolean {
  return !answer.last || answer.last.ranked === 0;
}

/** The player's own row on a board, by their handle. */
function mineOf(rows: readonly WeekRow[], you: string | null): WeekRow | null {
  return you ? rows.find(row => row.handle === you) ?? null : null;
}

// ── The card on Choose a mode ───────────────────────────────────────────────

export type WeekCardState = 'loading' | 'offline' | 'guest' | 'launch' | 'fresh' | 'ranked';

export interface WeekCardView {
  state: WeekCardState;
  title: string;
  line: string;
  /** The chip: 2D 4H LEFT. */
  left: string;
  urgent: boolean;
  /** Weeks the player has won: the crown ×2 beside the eyebrow. */
  crowns: number;
  /** The mini podium, first to third; empty steps are drawn dashed. */
  podium: { avatar: number; name: string; crowned: boolean }[];
  /** How far the bar is filled towards the place above (1 at the top); none when the player is not ranked. */
  progress: number | null;
  /** NEW beside the eyebrow: the race's first week. */
  fresh: boolean;
}

export interface WeekCardInput {
  answer: WeekAnswer | null;
  standing: PlayerWeek | null;
  /** The player's handle, or null for a player with no name. */
  you: string | null;
  state: 'ready' | 'loading' | 'offline';
  now: number;
}

export function weekCardView(input: WeekCardInput): WeekCardView {
  const { answer, standing, you, now } = input;
  const crowns = standing?.crowns ?? 0;
  const base = { crowns, podium: [], progress: null, fresh: false, left: '', urgent: false };
  if (!answer) {
    return input.state === 'offline'
      ? { ...base, state: 'offline', title: 'WEEKLY SLOGGER', line: 'The week’s board is out of reach. Your innings still count.' }
      : { ...base, state: 'loading', title: 'WEEKLY SLOGGER', line: 'Fetching this week’s race…' };
  }
  const { rows, endsAt } = answer.board;
  const clock = timeLeft(endsAt, now);
  const podium = rows.slice(0, 3).map(row => ({ avatar: row.avatar, name: row.name, crowned: row.crowns > 0 }));
  const launch = launchWeek(answer);
  const common = { ...base, left: clock.text, urgent: clock.urgent, podium };
  if (!you) {
    return {
      ...common, state: 'guest', title: 'CLAIM A NAME',
      line: launch ? 'Week 1 is on. A name puts your innings in the race.' : 'A name puts your innings in this week’s race.',
    };
  }
  if (!rows.length) {
    return launch
      ? { ...common, state: 'launch', fresh: true, title: 'WEEK 1 IS ON', line: 'Everyone starts on 0. Your first innings takes the first place.' }
      : { ...common, state: 'launch', title: 'NEW WEEK', line: 'Everyone’s on 0. Your first innings takes the first place.' };
  }
  const place = standing?.place ?? mineOf(rows, you)?.place ?? null;
  const points = standing?.points ?? mineOf(rows, you)?.points ?? 0;
  if (!place) {
    return {
      ...common, state: 'fresh', fresh: launch, title: 'NOT ON IT YET',
      line: `${plural(answer.board.of, 'batter')} in the race · 40+ in the Blast is 10 pts`,
    };
  }
  const title = `YOU'RE ${ordinal(place)}`;
  if (place === 1) {
    const second = rows[1];
    const line = !second ? `${pts(points)} so far. 3 batters make it a race.`
      : answer.board.of < 3 ? `${points - second.points} clear of ${second.name}. One more batter makes it a race.`
      : `${points - second.points} pts clear of ${second.name} · ${points} this week`;
    return { ...common, state: 'ranked', fresh: launch, title, line, progress: 1 };
  }
  const above = rows[place - 2] ?? null;
  const behind = standing?.behind ?? (above ? above.points - points : 0);
  const who = above?.name ?? `#${place - 1}`;
  const line = `${behind} pts to ${who} · ${points} this week`;
  return { ...common, state: 'ranked', fresh: launch, title, line, progress: points + behind > 0 ? points / (points + behind) : 0 };
}

// ── The board ───────────────────────────────────────────────────────────────

export interface WeekBoardRow {
  place: number;
  handle: string;
  name: string;
  avatar: number;
  points: number;
  /** "4 of 5 · 2 days". */
  sub: string;
  you: boolean;
  /** Weeks won before: a crown on the face. */
  crowns: number;
}

export interface WeekTab { ago: WeekAgo; label: string; line: string; on: boolean }

export interface WeekScreenView {
  ago: WeekAgo;
  tabs: WeekTab[];
  state: 'ready' | 'loading' | 'offline';
  /** The chip under the title on this week's tab; on a closed week, CROWNED or the reason there was none. */
  clock: { text: string; urgent: boolean; closed: boolean };
  rows: WeekBoardRow[];
  /** Last week's Slogger, over the first two days of the new week; or the closed week's result. */
  banner: { tone: 'gold' | 'grey'; title: string; line: string } | null;
  /** Nobody on this week yet. */
  empty: { title: string; line: string } | null;
  dock: { avatar: number | null; sentence: string; detail: string; score: string; ghost: boolean; mine: boolean } | null;
  key: { id: 'week-play' | 'week-claim'; label: string } | null;
}

export interface WeekScreenInput {
  ago: WeekAgo;
  answer: WeekAnswer | null;
  state: 'ready' | 'loading' | 'offline';
  /** The player's week on this tab, as `&player=` answered it. */
  standing: PlayerWeek | null;
  /** The player's handle and face, or null for a player with no name. */
  you: { handle: string; avatar: number } | null;
  /** Results known so far, by how many weeks back, for the tabs' lines. */
  results: Partial<Record<WeekAgo, WeekResult | null>>;
  /** The key at the foot: PLAY THE BLAST, or nothing mid-innings. */
  play: string | null;
  now: number;
}

/** "Sun 20 Dec, 11:59 PM", in India, for the closing line. */
function closing(endsAt: number): string {
  const at = new Date(endsAt - 60_000 + 330 * 60_000);
  const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][at.getUTCDay()];
  const month = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][at.getUTCMonth()];
  return `${day} ${at.getUTCDate()} ${month}, 11:59 PM`;
}

/** What one 100-point innings would add to this week: a free slot is the whole of it, a full week only what it beats. */
export function topGain(standing: PlayerWeek | null): number {
  const counted = standing?.counted ?? [];
  if (counted.length < PER_WEEK) return TOP_POINTS;
  return TOP_POINTS - Math.min(...counted.map(c => c.points));
}

function tabLine(ago: WeekAgo, input: WeekScreenInput): string {
  if (ago === 0) return timeLeft(weekEnd(weekOf(input.now)), input.now).text.toLowerCase();
  const result = input.results[ago];
  if (result === undefined) return '';
  if (!result || !result.winner) return 'No crown';
  return `${result.name} won`;
}

export function weekScreenView(input: WeekScreenInput): WeekScreenView {
  const { ago, answer, standing, you, now } = input;
  const tabs = WEEK_TABS.map(one => ({
    ago: one, on: one === ago,
    label: one === 0 ? 'THIS WEEK' : one === 1 ? 'LAST WEEK' : '2 WEEKS AGO',
    line: tabLine(one, input),
  }));
  const rows: WeekBoardRow[] = (answer?.board.rows ?? []).map(row => ({
    place: row.place, handle: row.handle, name: row.name, avatar: row.avatar, points: row.points, crowns: row.crowns,
    sub: `${plural(row.days, 'day')} batted${row.hundreds ? ` · ${plural(row.hundreds, '100-pointer')}` : ''}`,
    you: !!you && row.handle === you.handle,
  }));
  const closed = !!answer?.board.closed;
  const clock = answer ? timeLeft(answer.board.endsAt, now) : { text: '', urgent: false };
  const result = answer?.result ?? null;
  let banner: WeekScreenView['banner'] = null;
  if (closed && answer) {
    banner = result?.winner
      ? { tone: 'gold', title: `SLOGGER OF THE WEEK · ${result.name}`, line: `${pts(result.points)} · crowned automatically · ${closing(answer.board.endsAt)}` }
      : result ? { tone: 'grey', title: 'NO CROWN THIS WEEK', line: result.reason === 'few' ? 'Fewer than three batters could be crowned: three days batted and a career a week old.' : 'Nobody batted that week.' }
      : null;
  } else if (answer?.last?.winner && now - (answer.board.endsAt - 7 * DAY_MS) < SLOGGER_BANNER_MS) {
    banner = { tone: 'gold', title: `SLOGGER OF THE WEEK · ${answer.last.name}`, line: `${pts(answer.last.points)} last week` };
  }
  const empty = answer && !rows.length
    ? closed ? { title: 'NOBODY BATTED', line: 'No innings counted that week.' }
      : { title: 'NEW WEEK. EVERYONE’S ON 0.', line: 'Nobody has batted yet this week. Your first innings takes the top.' }
    : null;

  let dock: WeekScreenView['dock'] = null;
  let key: WeekScreenView['key'] = null;
  if (!you) {
    dock = { avatar: null, sentence: 'Your innings aren’t in the race', detail: 'Claim a name and this week’s innings count', score: '', ghost: true, mine: false };
    key = { id: 'week-claim', label: 'CLAIM A NAME' };
  } else if (answer) {
    const place = standing?.place ?? null;
    const points = standing?.points ?? 0;
    if (closed) {
      if (place) {
        const third = rows[2];
        const off = place <= 3 ? 'On the podium' : third ? `${third.points - points} off the podium` : '';
        dock = { avatar: you.avatar, sentence: `You finished <em>#${place}</em>${off ? ` · ${off}` : ''}`, detail: `Crowned automatically · ${closing(answer.board.endsAt)}`, score: String(points), ghost: false, mine: true };
      } else {
        dock = { avatar: you.avatar, sentence: 'You didn’t bat that week', detail: 'Best two innings a day, best five a week', score: '', ghost: false, mine: false };
      }
      if (input.play) key = { id: 'week-play', label: 'PLAY THIS WEEK' };
    } else {
      if (place) {
        const gain = topGain(standing);
        const ends = clock.urgent ? ' · ends 11:59 PM' : '';
        let detail: string;
        if (place === 1) {
          const second = rows[1];
          detail = second ? `${points - second.points} clear of #2${ends}` : `Top of the board${ends}`;
        } else {
          const behind = standing?.behind ?? 0;
          detail = `${behind} to #${place - 1}${ends} · ${gain > behind ? 'one 100-point innings does it' : `a 100-point innings is +${gain}`}`;
        }
        dock = { avatar: you.avatar, sentence: `You're <em>#${place}</em>`, detail, score: String(points), ghost: false, mine: true };
      } else {
        dock = { avatar: you.avatar, sentence: 'Not on the board yet', detail: '40+ runs in the Blast = 10 pts', score: '', ghost: false, mine: false };
      }
      if (input.play) key = { id: 'week-play', label: input.play };
    }
  }
  return { ago, tabs, state: answer ? 'ready' : input.state, clock: { ...clock, closed }, rows, banner, empty, dock, key };
}

// ── The player's week (S6) ──────────────────────────────────────────────────

export interface YourWeekView {
  points: number;
  placeLine: string;
  /** The five that count, best first, and the empty slots after them. */
  slots: ({ day: string; mode: string; runs: number; points: number } | null)[];
  bonuses: { label: string; points: number }[];
  crown: { can: boolean; line: string };
  today: string;
}

const WEEKDAY = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function yourWeekView(standing: PlayerWeek, now: number): YourWeekView {
  const placeLine = standing.place
    ? standing.place === 1 ? '#1 · top of the board' : `#${standing.place} · ${standing.behind ?? 0} to #${standing.place - 1}`
    : 'Not on the board yet';
  const counted = [...standing.counted].sort((a, b) => b.points - a.points);
  const slots: YourWeekView['slots'] = counted.map(c => ({
    day: WEEKDAY[new Date(`${c.day}T00:00:00Z`).getUTCDay()], mode: MODE_NAMES[c.mode], runs: c.total, points: c.points,
  }));
  while (slots.length < PER_WEEK) slots.push(null);
  const bonuses: YourWeekView['bonuses'] = [];
  if (standing.finished) {
    bonuses.push({ label: `${plural(standing.finished, 'finished innings', 'finished innings')} × ${FINISH_BONUS}${standing.finish >= FINISH_CAP ? ' (most it pays)' : ''}`, points: standing.finish });
  }
  if (standing.best) bonuses.push({ label: `${plural(standing.best / BEST_BONUS, 'new best')}`, points: standing.best });
  const c = standing.crown;
  const crown = c.can ? { can: true, line: `${Math.min(c.days, DAYS_TO_CROWN)} OF ${DAYS_TO_CROWN} DAYS · YOU CAN BE CROWNED` }
    : !c.named ? { can: false, line: 'A NAME IS NEEDED TO BE CROWNED' }
    : c.days < DAYS_TO_CROWN ? { can: false, line: `${c.days} OF ${DAYS_TO_CROWN} DAYS · BAT ${plural(DAYS_TO_CROWN - c.days, 'MORE DAY', 'MORE DAYS')} TO BE CROWNED` }
    : { can: false, line: 'CROWNS NEED A CAREER A WEEK OLD OR 10 INNINGS DEEP' };
  const todays = standing.counted.filter(k => k.day === dayOf(now));
  const today = todays.length >= PER_DAY
    ? `Today: ${PER_DAY} of ${PER_DAY} counted. Beat ${Math.min(...todays.map(k => k.points))} pts to add more.`
    : `Today: ${todays.length} of ${PER_DAY} counted.`;
  return { points: standing.points, placeLine, slots, bonuses, crown, today };
}

/** How points work, line by line, off the tables themselves. */
export function weekRules(): string[] {
  const table = (mode: WeekMode) => `${MODE_NAMES[mode]}: ${[...POINTS_TABLES[mode]].reverse().map(([from, p]) => `${from}+ = ${p}`).join(', ')}`;
  return [
    `Your best ${PER_DAY} innings a day and best ${PER_WEEK} a week count, in the Blast, the Test Marathon and Super10.`,
    table('classic'), table('marathon'), table('super10'),
    `+${FINISH_BONUS} for every innings you finish, up to +${FINISH_CAP}. +${BEST_BONUS} for a new best, once a mode.`,
    `The week ends Sunday 11:59 PM, India time. The top batter who has batted on ${DAYS_TO_CROWN} days is crowned Slogger of the Week.`,
    'Level on points: more days batted, then more 100-point innings, then whoever got there first.',
  ];
}
