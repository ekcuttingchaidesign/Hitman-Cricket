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

import type { WeekHeld } from '../server/week-guard';
import type { PlayerWeek, WeekAnswer, WeekPost, WeekRow } from '../server/week-store';
import { ordinal as placeWord, weekOf } from './knockout-points';
import {
  BEST_BONUS, CROWN_FROM, DAYS_TO_CROWN, DAY_MS, FINISH_BONUS, FINISH_CAP, GRACE_MS, PER_DAY, PER_WEEK, POINTS_TABLES, TOP_POINTS, dayOf, gainOf, pointsFor,
  nextBand, weekEnd, weekStart, type WeekGain, type WeekInnings, type WeekMode, type WeekRecord, type WeekResult,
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

/** A moment by the clock of whoever is looking: 11:59 PM in India, 2:29 PM in New York. `zone` is the device's own unless a test names one. */
export function clockTime(at: number, zone?: string): string {
  return new Date(at).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: zone }).replace(/\s/g, ' ');
}
/** Its day there: SUN. */
function clockDay(at: number, zone?: string): string {
  return new Date(at).toLocaleDateString('en-US', { weekday: 'short', timeZone: zone });
}
/** A week's last minute, as a deadline is said: 11:59 PM, by the player's own clock. */
export function deadline(endsAt: number, zone?: string): string { return clockTime(endsAt - 60_000, zone); }

/** The two minutes after a week closes, before its Slogger is named: innings that ended in it are still landing. */
export function closing(endsAt: number, now: number): boolean {
  return now >= endsAt && now < endsAt + GRACE_MS;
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

/**
 * The week's answer with the player where their own standing says they are. The
 * board is everybody's copy from the edge, a minute old at worst, and the
 * standing is the store's own word: straight after an innings that took the
 * top the dock said #1 over a podium without them. A week's points only rise,
 * so a standing with no more than the row has is left alone.
 */
export function withStanding(answer: WeekAnswer | null, standing: PlayerWeek | null, you: { handle: string; name: string; avatar: number; look: WeekRow['look'] } | null): WeekAnswer | null {
  if (!answer || !standing?.place || !you || standing.week !== answer.board.week) return answer;
  const held = mineOf(answer.board.rows, you.handle);
  if (held && held.points >= standing.points) return answer;
  const rows = answer.board.rows.filter(row => row !== held);
  if (standing.place > rows.length + 1) return answer;
  rows.splice(standing.place - 1, 0, {
    handle: you.handle, name: you.name, avatar: you.avatar, hundreds: held?.hundreds ?? 0, look: you.look,
    place: 0, points: standing.points, days: standing.days, crownable: standing.crown.can, crowns: standing.crowns,
  });
  return { ...answer, board: { ...answer.board, rows: rows.map((row, i) => ({ ...row, place: i + 1 })), of: Math.max(standing.of, rows.length) } };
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
  /** The mini podium, first to third, the reigning Slogger crowned wherever they stand; empty steps are drawn dashed. */
  podium: { avatar: number; name: string; crowned: boolean }[];
  /** How far the bar is filled towards the place above (1 at the top); none when the player is not ranked. */
  progress: number | null;
  /** Whose face the bar runs to: the player in the place above. */
  ahead: number | null;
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
  zone?: string;
}

export function weekCardView(input: WeekCardInput): WeekCardView {
  const { answer, standing, you, now } = input;
  const crowns = standing?.crowns ?? 0;
  const base = { crowns, podium: [], progress: null, ahead: null, fresh: false, left: '', urgent: false };
  if (!answer) {
    return input.state === 'offline'
      ? { ...base, state: 'offline', title: 'WEEKLY SLOGGER', line: 'The week’s board is out of reach. Your innings still count.' }
      : { ...base, state: 'loading', title: 'WEEKLY SLOGGER', line: 'Fetching this week’s race…' };
  }
  const { rows, endsAt } = answer.board;
  const shut = closing(endsAt, now);
  const clock = shut ? { text: 'CLOSED', urgent: true } : timeLeft(endsAt, now);
  const podium = rows.slice(0, 3).map(row => ({ avatar: row.avatar, name: row.name, crowned: !!answer.last?.winner && row.handle === answer.last.winner }));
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
  if (shut) {
    return { ...common, state: 'ranked', title, line: `Slogger of the Week at ${clockTime(endsAt + GRACE_MS, input.zone)}`, progress: null };
  }
  if (place === 1) {
    const second = rows[1];
    const line = !second ? `${pts(points)} so far. 3 batters make it a race.`
      : answer.board.of < 3 ? `${points - second.points} pts clear of ${second.name}. One more batter makes it a race.`
      : `${pts(points)} this week · ${points - second.points} clear of ${second.name}`;
    return { ...common, state: 'ranked', fresh: launch, title, line, progress: 1 };
  }
  const above = rows[place - 2] ?? null;
  const behind = standing?.behind ?? (above ? above.points - points : 0);
  const who = above?.name ?? `#${place - 1}`;
  const line = `${pts(points)} this week · ${behind ? `${pts(behind)} to` : 'level with'} ${who}`;
  return { ...common, state: 'ranked', fresh: launch, title, line, ahead: above?.avatar ?? null, progress: points + behind > 0 ? points / (points + behind) : 0 };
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
  /** The crown over them on the podium: last week's Slogger while this week runs, and the week's own once it is settled. */
  crowned: boolean;
  /** What they last batted in that week, for their batter on the podium. */
  look: { kit: string; bat: string } | null;
}

export interface WeekTab { ago: WeekAgo; label: string; line: string; on: boolean }

export interface WeekScreenView {
  ago: WeekAgo;
  tabs: WeekTab[];
  state: 'ready' | 'loading' | 'offline';
  /** The chip under the title on this week's tab; on a closed week, CROWNED or the reason there was none. */
  clock: { text: string; urgent: boolean; closed: boolean };
  /** The two minutes between a week closing and its Slogger being named (AD4). */
  closing: boolean;
  rows: WeekBoardRow[];
  /** Last week's Slogger, over the first two days of the new week; or the closed week's result. */
  banner: { tone: 'gold' | 'grey' | 'red'; title: string; line: string } | null;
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
  zone?: string;
}

/** "Sun 20 Dec, 11:59 PM", in India, for the closing line. */
function closedOn(endsAt: number): string {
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
  if (ago === 0) {
    const endsAt = weekEnd(weekOf(input.now - GRACE_MS));
    return closing(endsAt, input.now) ? 'Closed' : timeLeft(endsAt, input.now).text.toLowerCase();
  }
  const result = input.results[ago];
  if (result === undefined) return '';
  if (!result || !result.winner) return 'No crown';
  return `${result.name} won`;
}

export function weekScreenView(input: WeekScreenInput): WeekScreenView {
  const { ago, answer, you, now } = input;
  // A standing on another week than the board's (one of the two answered as the week turned) is not this board's.
  const standing = answer && input.standing && input.standing.week !== answer.board.week ? null : input.standing;
  const tabs = WEEK_TABS.map(one => ({
    ago: one, on: one === ago,
    label: one === 0 ? 'THIS WEEK' : one === 1 ? 'LAST WEEK' : '2 WEEKS AGO',
    line: tabLine(one, input),
  }));
  const holder = (ago === 0 ? answer?.last : answer?.result)?.winner ?? null;
  const rows: WeekBoardRow[] = (answer?.board.rows ?? []).map(row => ({
    place: row.place, handle: row.handle, name: row.name, avatar: row.avatar, points: row.points, crowns: row.crowns,
    sub: `${plural(row.days, 'day')} batted${row.hundreds ? ` · ${plural(row.hundreds, '100-pointer')}` : ''}`,
    you: !!you && row.handle === you.handle, crowned: !!holder && row.handle === holder, look: row.look ?? null,
  }));
  // The board may have been answered before the week closed: the clock says so, not only the store.
  const shut = !!answer && ago === 0 && closing(answer.board.endsAt, now);
  const closed = !!answer && !shut && (answer.board.closed || now >= answer.board.endsAt);
  const clock = answer ? timeLeft(answer.board.endsAt, now) : { text: '', urgent: false };
  const result = answer?.result ?? null;
  let banner: WeekScreenView['banner'] = null;
  if (shut && answer) {
    banner = {
      tone: 'red', title: 'THE WEEK IS CLOSED',
      line: `An innings that ended by ${deadline(answer.board.endsAt, input.zone)} still counts as it lands. Slogger of the Week at ${clockTime(answer.board.endsAt + GRACE_MS, input.zone)}.`,
    };
  } else if (closed && answer) {
    banner = result?.winner
      ? { tone: 'gold', title: `SLOGGER OF THE WEEK · ${result.name}`, line: `${pts(result.points)} · crowned automatically · ${closedOn(answer.board.endsAt)}` }
      : result ? { tone: 'grey', title: 'NO CROWN THIS WEEK', line: result.reason === 'few' ? 'Fewer than three batters were on the board.' : result.reason === 'days' ? 'Nobody who could be crowned batted on three days.' : result.reason === 'void' ? 'The crown was taken back.' : 'Nobody batted that week.' }
      : null;
  } else if (answer?.last?.winner && now - (answer.board.endsAt - 7 * DAY_MS) < SLOGGER_BANNER_MS) {
    banner = { tone: 'gold', title: `SLOGGER OF THE WEEK · ${answer.last.name}`, line: `${pts(answer.last.points)} last week` };
  }
  const empty = answer && !rows.length
    ? closed || shut ? { title: 'NOBODY BATTED', line: 'No innings counted that week.' }
      : { title: 'NEW WEEK. EVERYONE’S ON 0.', line: 'Nobody has batted yet this week. Your first innings takes the top.' }
    : null;

  let dock: WeekScreenView['dock'] = null;
  let key: WeekScreenView['key'] = null;
  if (!you) {
    dock = { avatar: null, sentence: 'Your innings aren’t in the race', detail: 'Claim a name and this week’s innings count', score: '', ghost: true, mine: false };
    key = { id: 'week-claim', label: 'CLAIM A NAME' };
  } else if (answer) {
    const row = mineOf(answer.board.rows, you.handle);
    const place = standing?.place ?? row?.place ?? null;
    const points = standing?.points ?? row?.points ?? 0;
    if (shut) {
      dock = place
        ? { avatar: you.avatar, sentence: `The week is closed · you’re <em>#${place}</em>`, detail: `${pts(points)} · the new week has started`, score: String(points), ghost: false, mine: !!standing }
        : { avatar: you.avatar, sentence: 'The week is closed', detail: 'The new week has started: everyone’s on 0', score: '', ghost: false, mine: false };
      if (input.play) key = { id: 'week-play', label: 'PLAY THE NEW WEEK' };
    } else if (closed) {
      if (place) {
        const third = rows[2];
        const off = place <= 3 ? 'On the podium' : third ? `${third.points - points} off the podium` : '';
        dock = { avatar: you.avatar, sentence: `You finished <em>#${place}</em>${off ? ` · ${off}` : ''}`, detail: `Crowned automatically · ${closedOn(answer.board.endsAt)}`, score: String(points), ghost: false, mine: true };
      } else {
        dock = { avatar: you.avatar, sentence: 'You didn’t bat that week', detail: 'Best two innings a day, best five a week', score: '', ghost: false, mine: false };
      }
      if (input.play) key = { id: 'week-play', label: 'PLAY THIS WEEK' };
    } else {
      if (place) {
        const gain = topGain(standing);
        const ends = clock.urgent ? ` · ends ${deadline(answer.board.endsAt, input.zone)}` : '';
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
  return { ago, tabs, state: answer ? 'ready' : input.state, clock: { ...clock, closed }, closing: shut, rows, banner, empty, dock, key };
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
  const todays = (standing.today?.length ? standing.today : standing.counted).filter(k => k.day === dayOf(now));
  const today = todays.length >= PER_DAY
    ? `Today: ${PER_DAY} of ${PER_DAY} counted. Beat ${Math.min(...todays.map(k => k.points))} pts to add more.`
    : `Today: ${todays.length} of ${PER_DAY} counted.`;
  return { points: standing.points, placeLine, slots, bonuses, crown, today };
}

/** How points work, line by line, off the tables themselves. */
export function weekRules(now = Date.now(), zone?: string): string[] {
  const last = weekEnd(weekOf(now)) - 60_000, there = `${clockDay(last, zone)} ${clockTime(last, zone)}`;
  const table = (mode: WeekMode) => `${MODE_NAMES[mode]}: ${[...POINTS_TABLES[mode]].reverse().map(([from, p]) => `${from}+ = ${p}`).join(', ')}`;
  return [
    `Your best ${PER_DAY} innings a day and best ${PER_WEEK} a week count, in the Blast, the Test Marathon and Super10.`,
    table('classic'), table('marathon'), table('super10'),
    `+${FINISH_BONUS} for every innings you finish, up to +${FINISH_CAP}. +${BEST_BONUS} for a new best, once a mode.`,
    `The week ends Sunday 11:59 PM, India time${there === 'Sun 11:59 PM' ? '' : ` (${there} where you are)`}. The top batter who has batted on ${DAYS_TO_CROWN} days is crowned Slogger of the Week.`,
    'Level on points: more days batted, then more 100-point innings, then whoever got there first.',
  ];
}

// ── In the game: the chip, the end card's widget, the pause card, the cover (Figma R) ──

/** From Sunday 6 PM in India the week is in its final hours: the chip turns red and the cover leads with the race. */
export const FINAL_HOURS_MS = 6 * 3_600_000;

/** A week as the store keeps it, rebuilt from the player's standing: enough to say what an innings would do to it. */
function heldRecord(standing: PlayerWeek): WeekRecord {
  const seen = new Set<string>();
  const kept: WeekInnings[] = [];
  for (const k of [...standing.counted, ...(standing.today ?? [])]) {
    const key = `${k.at}|${k.mode}|${k.total}`;
    if (seen.has(key)) continue;
    seen.add(key);
    kept.push({ mode: k.mode, total: k.total, points: k.points, day: k.day, at: k.at ?? 0 });
  }
  return {
    week: standing.week, kept, days: [], finished: standing.finished, bests: [],
    reachedAt: 0, name: '', avatar: 0,
  };
}

/** What finishing now would do to the week: an innings still being batted, measured against the standing. Never a new best's +25, which only the store can say. */
export function wouldGain(standing: PlayerWeek, mode: WeekMode, runs: number, now: number): WeekGain {
  return gainOf(heldRecord(standing), { mode, total: Math.max(0, Math.floor(runs)), at: Math.max(now, 1), newBest: false }).gain;
}

/** From 11:30 PM on the last night the chip says when an innings has to be over by to count (AD8). */
export const LATE_CHIP_MS = 30 * 60_000;

/** About how long an innings takes, in minutes: long enough before the week closes, one is told before its first ball that it will count for the next (AD7). */
export const TAKES_MIN: Record<WeekMode, number> = { classic: 6, super10: 15, marathon: 40 };

/**
 * The player's week as it stands now: once the week it was read on has closed,
 * an innings still going is the new week's, which everybody starts on 0.
 */
export function standingAt(standing: PlayerWeek, now: number): PlayerWeek {
  if (now < standing.endsAt) return standing;
  const week = weekOf(now);
  return {
    ...standing, week, endsAt: weekEnd(week), points: 0, innings: 0, finish: 0, best: 0, finished: 0, counted: [], today: [],
    days: 0, place: null, behind: null, crown: { ...standing.crown, days: 0, can: false },
  };
}

/** Before the first ball of an innings that will likely outlast the week (AD7): said once, and it stops nobody. */
export interface WeekLateView {
  eyebrow: string;
  title: string;
  line: string;
  /** PLAY A BLAST INSTEAD, while one would still be over in time. */
  blast: boolean;
  bat: string;
}

export function weekLateView(mode: WeekMode, now: number, zone?: string): WeekLateView | null {
  const endsAt = weekEnd(weekOf(now)), left = endsAt - now;
  // A Blast is short enough that the chip's own minutes say it.
  if (mode === 'classic' || left > TAKES_MIN[mode] * 60_000) return null;
  const blast = left > TAKES_MIN.classic * 60_000;
  const name = mode === 'marathon' ? 'A Test Marathon' : 'Super10';
  return {
    eyebrow: `WEEKLY SLOGGER · ${clockDay(now, zone).toUpperCase()} ${clockTime(now, zone)}`,
    title: 'THIS ONE COUNTS FOR NEXT WEEK',
    line: `${name} takes about ${TAKES_MIN[mode]} minutes, so it will likely end after ${deadline(endsAt, zone)}. An innings counts for the week it ends in.${blast ? ` A Blast takes about ${TAKES_MIN.classic}.` : ''}`,
    blast,
    bat: mode === 'marathon' ? 'BAT THE MARATHON ANYWAY' : 'BAT SUPER10 ANYWAY',
  };
}

/** Hours and minutes left, small: 5h left, 40m left. */
function hoursLeft(ms: number): string {
  const minutes = Math.max(1, Math.ceil(ms / 60_000));
  return minutes >= 60 ? `${Math.floor(minutes / 60)}h left` : `${minutes}m left`;
}

/** The live chip under the scoreboard: what the innings is worth so far in gold, then the next thing that pays. */
export interface WeekChip {
  lead: string;
  rest: string;
  /** Red only in the final hours, and red all through in the last half hour; quiet for practice. */
  tone: 'live' | 'final' | 'late' | 'quiet';
  /** What the innings is worth now, kept so a band crossed can pop. */
  points: number;
  /** Among the five as it stands: a band crossed only pops when it adds to the week. */
  counts: boolean;
}

export interface WeekChipInput {
  standing: PlayerWeek | null;
  mode: WeekMode;
  runs: number;
  now: number;
  /** An innings from a link that changes the game: it counts for nothing. */
  practice?: boolean;
  zone?: string;
}

export function weekChip({ standing: held, mode, runs, now, practice, zone }: WeekChipInput): WeekChip | null {
  if (practice) return { lead: '', rest: 'Practice · no points', tone: 'quiet', points: 0, counts: false };
  if (!held) return null;
  const standing = standingAt(held, now);
  const gain = wouldGain(standing, mode, runs, now);
  const points = gain.points;
  const chip = (lead: string, rest: string, tone: WeekChip['tone'] = 'live'): WeekChip => ({ lead, rest, tone, points, counts: gain.kept });
  const left = standing.endsAt - now;
  if (left <= LATE_CHIP_MS) return chip('', `Finish by ${deadline(standing.endsAt, zone)} to count this week · ${Math.max(1, Math.floor((left - 1) / 60_000))}m`, 'late');
  if (left <= FINAL_HOURS_MS && standing.place !== null) {
    if (standing.place === 1) return chip('You lead', hoursLeft(left), 'final');
    if (standing.behind !== null) return chip(`${pts(standing.behind)} to #${standing.place - 1}`, hoursLeft(left), 'final');
  }
  if (points >= TOP_POINTS) return chip(`${TOP_POINTS} PTS`, 'the most an innings gets');
  if (gain.reason === 'day') {
    const today = (standing.today ?? []).map(k => k.points).sort((a, b) => b - a).slice(0, PER_DAY);
    return chip(`Today: ${today.join(' & ')}`, gain.beat === null ? 'your 2 for today are in' : `${gain.beat}+ runs adds pts`);
  }
  if (gain.reason === 'week') return chip('Your 5 are full', gain.beat === null ? 'they can’t be beaten' : `${gain.beat}+ beats your weakest`);
  const next = nextBand(mode, runs);
  if (points === 0 && standing.points === 0 && next) return chip('', `${next.from} runs = your first points`);
  if (!next) return chip(`${points} PTS`, 'the most an innings gets');
  return chip(points > 0 ? `${points} PTS` : '', `${next.more} more → ${next.points}`);
}

/** The chip's one pop as a band is crossed (R5): +15 · NOW 55 PTS. */
export function chipPop(from: number, to: number): string {
  return `+${to - from} · NOW ${to} PTS`;
}

/** The end card's widget (R7, R8): what the innings did to the week. */
export interface EndWeekView {
  state: 'sending' | 'guest' | 'named' | 'held';
  /** The chip top right: 2D 4H LEFT. */
  left: string;
  /** The big figure: what the week went up by, +127; a guest's without the plus. */
  big: string;
  /** Each part on its own line: a label, its figure, and gold for the new best. */
  lines: { label: string; value: string; gold?: boolean; quiet?: boolean }[];
  /** Under the lines: why it did not count and what would have. */
  note: string | null;
  /** The best five as points, the new one gold; null is room for one more. */
  boxes: { points: number | null; fresh: boolean }[];
  /** #2 THIS WEEK, and how far it moved with the week's points. */
  place: string | null;
  move: { text: string; tone: 'up' | 'new' | 'still' } | null;
  total: string;
  /** Who it went past, on a line of its own: the nearest first, their faces, and how many more; null when nobody. */
  passed: { lead: string; name: string; more: string; faces: { handle: string; name: string; avatar: number }[] } | null;
  /** A new best: the widget glows hotter. */
  hot: boolean;
}

export interface EndWeekInput {
  /** What the week made of it; held where the store never saw the innings start (`week-guard.ts`). */
  post: WeekPost | WeekHeld | null;
  /** The store has not answered yet. */
  sending: boolean;
  /** A player with no name: the innings is kept, but not on the board. */
  guest: boolean;
  now: number;
  /** When the innings began and ended by this device's clock: one that began in the week before opens the new one (AD9). */
  began?: number | null;
  ended?: number | null;
  zone?: string;
}

export function endWeekView({ post, sending, guest, now, began, ended, zone }: EndWeekInput): EndWeekView | null {
  if (!post) {
    return sending ? {
      state: 'sending', left: '', big: '', lines: [], note: null, boxes: [], place: null, move: null, total: '', passed: null, hot: false,
    } : null;
  }
  if ('held' in post) {
    return {
      state: 'held', left: '', big: '+0', lines: [{ label: `${post.runs} runs = ${pointsFor(post.mode, post.runs)}`, value: 'not counted', quiet: true }],
      note: 'The board missed the start of this innings', boxes: [], place: null, move: null, total: '', passed: null, hot: false,
    };
  }
  const g = post.gain;
  const plus = (n: number) => `+${n}`;
  const turned = began != null && ended != null && began < weekStart(post.week) && ended >= weekStart(post.week);
  // Landed in the grace, it is the closed week's; ended after it, it opens the new one.
  const left = turned ? 'NEW WEEK' : now >= post.endsAt ? 'CLOSED' : timeLeft(post.endsAt, now).text;
  if (guest) {
    const lines = [{ label: `${post.runs} runs`, value: String(g.points) }];
    if (g.finish) lines.push({ label: 'Finished', value: String(g.finish) });
    return {
      state: 'guest', left, big: String(g.points + g.finish), lines, note: null, boxes: [], place: null, move: null,
      total: '', passed: null, hot: false,
    };
  }
  const lines: EndWeekView['lines'] = [];
  if (g.kept) lines.push({ label: `${post.runs} runs`, value: plus(g.points) });
  else lines.push({ label: `${post.runs} runs = ${g.points}`, value: 'not counted', quiet: true });
  if (g.replaced !== null) lines.push({ label: `Replaces a ${g.replaced}`, value: `−${g.replaced}` });
  if (g.finish) lines.push({ label: 'Finished', value: plus(g.finish) });
  if (g.best) lines.push({ label: 'New best', value: plus(g.best), gold: true });
  const note = g.kept || g.beat === null ? null
    : g.reason === 'day' ? `A ${g.beat}+ today would count` : `${g.beat}+ beats your weakest five`;
  const boxes: EndWeekView['boxes'] = g.five.map((points, i) => ({ points, fresh: i === g.fresh }));
  while (boxes.length < PER_WEEK) boxes.push({ points: null, fresh: false });
  const move: EndWeekView['move'] = post.place === null ? null
    : turned ? { text: `ENDED ${clockTime(ended!, zone)}`, tone: 'new' }
    : post.was === null ? { text: 'ON THE BOARD', tone: 'new' }
    : post.was > post.place ? { text: `▲ UP ${post.was - post.place}`, tone: 'up' }
    : { text: 'NO CHANGE', tone: 'still' };
  return {
    state: 'named', left, big: plus(g.gained), lines, note, boxes,
    place: post.place === null ? null : `#${post.place} THIS WEEK`, move, total: turned && post.place !== null ? '' : `${post.total} PTS`, hot: g.best > 0,
    passed: passedLine(post),
  };
}

/** Surpassed Riya and 2 more; at the top, whose place it was. */
function passedLine({ passed, place }: WeekPost): EndWeekView['passed'] {
  const [first] = passed?.players ?? [];
  if (!passed || !first) return null;
  if (place === 1) return { lead: 'Took #1 from', name: first.name, more: '', faces: [first] };
  const more = passed.count - 1;
  return { lead: 'Surpassed', name: first.name, more: more > 0 ? `and ${more} more` : '', faces: passed.players };
}

/** The pause card's widget (R9): what finishing banks against walking out. */
export interface PauseWeekView {
  line: string;
  finish: string;
}

export function pauseWeekView(standing: PlayerWeek | null, mode: WeekMode, runs: number, now: number): PauseWeekView | null {
  if (!standing) return null;
  const gain = wouldGain(standingAt(standing, now), mode, runs, now);
  if (gain.points < 10) return null;
  return { line: `${runs} runs so far = ${pts(gain.points)}`, finish: `+${gain.gained}` };
}

/** The race on My profile (AB1): what has been won for good, and this week's place, points and best five. */
export interface ProfileWeekView {
  crowns: number;
  top3: number;
  title: string;
  /** How many of the best five are filled, of how many. */
  slots: number;
  of: number;
  line: string;
}

export function profileWeekView(standing: PlayerWeek | null, now: number): ProfileWeekView | null {
  if (!standing) return null;
  const { place, points, endsAt } = standing;
  const slots = Math.min(PER_WEEK, standing.counted.length);
  const left = now < endsAt ? timeLeft(endsAt, now).text.toLowerCase() : 'closed';
  return {
    crowns: standing.crowns, top3: standing.top3, slots, of: PER_WEEK,
    title: place ? `#${place} this week · ${pts(points)}` : points ? `${pts(points)} this week` : 'Not on it yet',
    line: `${slots} of ${PER_WEEK} · ${left}`,
  };
}

/** The cover's weekly line (R3): who leads and where you are; the race first in its final hours, Monday's Slogger by name. */
export interface CoverWeekLine {
  label: string;
  line: string;
  /** The top three's faces, for the mini podium; second, first, third. */
  podium: { avatar: number; crowned: boolean }[];
  /** Goes first among the cover's lines. */
  first: boolean;
}

export function coverWeekLine(answer: WeekAnswer | null, standing: PlayerWeek | null, now: number, zone?: string): CoverWeekLine | null {
  if (!answer) return null;
  const rows = answer.board.rows;
  const last = answer.last;
  const sinceStart = now - (answer.board.endsAt - 7 * DAY_MS);
  const top = rows.slice(0, 3).map(row => ({ avatar: row.avatar, crowned: false }));
  if (last?.winner && sinceStart >= 0 && sinceStart < SLOGGER_BANNER_MS) {
    return {
      label: 'SLOGGER OF THE WEEK', line: `${last.name} won last week with ${pts(last.points)}`,
      podium: [{ avatar: last.avatar, crowned: true }], first: sinceStart < DAY_MS / 2,
    };
  }
  if (!rows.length) return null;
  if (closing(answer.board.endsAt, now)) {
    return { label: 'WEEKLY SLOGGER · CLOSED', line: `Slogger of the Week at ${clockTime(answer.board.endsAt + GRACE_MS, zone)}`, podium: top, first: true };
  }
  const left = answer.board.endsAt - now;
  const final = left > 0 && left <= FINAL_HOURS_MS;
  if (final && standing?.place && standing.place > 1 && standing.behind !== null) {
    return { label: `WEEKLY SLOGGER · ${hoursLeft(left).toUpperCase()}`, line: `Final hours · ${pts(standing.behind)} to #${standing.place - 1}`, podium: top, first: true };
  }
  const leader = rows[0];
  const you = standing?.place ? ` · you’re #${standing.place}` : '';
  const line = standing?.place === 1 ? `You lead with ${pts(leader.points)}` : `${leader.name} leads with ${pts(leader.points)}${you}`;
  return { label: `WEEKLY SLOGGER · ${timeLeft(answer.board.endsAt, now).text}`, line, podium: top, first: final };
}

// ── The week's end: Monday's one screen (Figma "Weekly Leaderboard", P2 to P6, U1 to U3) ──

const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

/** The week's number as a calendar has it (ISO 8601), from its Monday: 2026-12-14 is week 51. */
export function weekNumber(week: string): number {
  const monday = Date.parse(`${week}T00:00:00Z`);
  const thursday = new Date(monday + 3 * DAY_MS);
  const jan1 = Date.UTC(thursday.getUTCFullYear(), 0, 1);
  return Math.floor((thursday.getTime() - jan1) / DAY_MS / 7) + 1;
}

/** Its days as a header says them: 14–20 DEC, or 28 DEC–3 JAN across a month. */
export function weekDates(week: string): string {
  const from = new Date(`${week}T00:00:00Z`), to = new Date(from.getTime() + 6 * DAY_MS);
  const a = `${from.getUTCDate()}`, b = `${to.getUTCDate()} ${MONTHS[to.getUTCMonth()]}`;
  return from.getUTCMonth() === to.getUTCMonth() ? `${a}–${b}` : `${a} ${MONTHS[from.getUTCMonth()]}–${b}`;
}

/** A batter on the week's end screens: their face, and the kit and bat to draw them in where the store kept one. */
export interface WeekEndBatter {
  place: number;
  name: string;
  avatar: number;
  points: number;
  look: { kit: string; bat: string } | null;
  crowned: boolean;
}

export interface WeekEndView {
  /** The winner's banner (P2), your place as a monument for 2nd and 3rd (P3, P4), or the view from the crease (P5, P6). */
  kind: 'winner' | 'podium' | 'field';
  week: string;
  /** WEEK 51 · 14–20 DEC, over the winner's banner. */
  label: string;
  /** WEEK 51 IS OVER. */
  over: string;
  place: number;
  /** The place in two parts, the figure and its ending: 2 and ND, 23 and RD. */
  figure: string;
  suffix: string;
  /** Under the figure: what the week came to. */
  line: string;
  /** Under the podium, from the crease: how near it was, or how many are behind. */
  pill: string | null;
  you: WeekEndBatter;
  /** The board's first three, first to third. */
  podium: WeekEndBatter[];
  /** The Slogger of the Week, or null with why there was none. */
  slogger: { name: string; avatar: number; points: number } | null;
  noCrown: string | null;
  /** The winner's own screen: 454 PTS · 3 DAYS · +31 CLEAR, and the two beside them. */
  stat: string | null;
  sides: WeekEndBatter[];
  /** What the week came to as their share picture says it (`WeekCard.ts`), with the count for good on the end; null where there is no picture. */
  card: string | null;
  newWeek: string;
}

export interface WeekEndInput {
  /** Last week's result, as the store settled it. */
  result: WeekResult | null;
  /** The player's own line for that week (`&player=…&ago=1`). */
  mine: PlayerWeek | null;
  you: { handle: string; name: string; avatar: number; look: { kit: string; bat: string } | null } | null;
}

/** Monday's one screen for the week just closed, or null: no result yet, no name, or no points that week. */
export function weekEndView({ result, mine, you }: WeekEndInput): WeekEndView | null {
  if (!result || !mine || !you || mine.week !== result.week || mine.points <= 0 || mine.place === null) return null;
  const place = mine.place;
  const word = ordinal(place);
  const n = weekNumber(result.week);
  const podium: WeekEndBatter[] = result.podium.map((p, i) => ({
    place: i + 1, name: p.name, avatar: p.avatar, points: p.points, look: p.look ?? null, crowned: p.handle === result.winner,
  }));
  const me: WeekEndBatter = { place, name: you.name, avatar: you.avatar, points: mine.points, look: you.look, crowned: result.winner === you.handle };
  const slogger = result.winner ? { name: result.name, avatar: result.avatar, points: result.points } : null;
  const noCrown = slogger ? null : result.reason === 'few' ? `NO CROWN: FEWER THAN ${CROWN_FROM} ON THE BOARD` : result.reason === 'days' ? `NO CROWN: IT TAKES ${DAYS_TO_CROWN} DAYS BATTED` : 'NO CROWN THIS WEEK';
  const days = plural(mine.days, 'DAY', 'DAYS');
  const base = {
    week: result.week, label: `WEEK ${n} · ${weekDates(result.week)}`, over: `WEEK ${n} IS OVER`, place,
    figure: String(place), suffix: word.slice(String(place).length), you: me, podium, slogger, noCrown,
    newWeek: 'A NEW WEEK IS ON · EVERYONE STARTS AT 0',
  };
  if (me.crowned) {
    const crowns = Math.max(1, mine.crowns);
    const others = podium.filter(p => !p.crowned);
    const clear = Math.max(0, result.points - Math.max(0, ...others.map(p => p.points)));
    return {
      ...base, kind: 'winner', line: '', pill: null, sides: others.slice(0, 2),
      card: `${result.points} PTS · ${plural(result.days ?? mine.days, 'DAY', 'DAYS')} · ${crowns === 1 ? 'FIRST' : ordinal(crowns)} CROWN`,
      stat: `${result.points} PTS · ${plural(result.days ?? mine.days, 'DAY', 'DAYS')}${clear ? ` · +${clear} CLEAR` : ''}`,
    };
  }
  if (place <= 3) {
    const above = podium[place - 2];
    const line = place === 1 ? `${mine.points} PTS · ${days} · TOP OF ${mine.of} BATTERS`
      : place === 2 && above ? `${mine.points} PTS · ${days} · ${Math.max(0, above.points - mine.points)} SHORT OF ${above.name.toUpperCase()}`
      : `${mine.points} PTS · ${days} · OF ${mine.of} BATTERS`;
    const top3 = Math.max(1, mine.top3);
    return { ...base, kind: 'podium', line, pill: null, stat: null, sides: [], card: `${mine.points} PTS · ${days} · ${top3 === 1 ? 'FIRST TOP 3' : `TOP 3 ×${top3}`}` };
  }
  const third = podium[2]?.points ?? mine.points;
  const gap = Math.max(1, third - mine.points);
  const behind = Math.max(0, mine.of - place);
  const pill = gap <= TOP_POINTS || behind === 0 ? `${gap} PTS FROM THE PODIUM` : `AHEAD OF ${behind} ${behind === 1 ? 'BATTER' : 'BATTERS'}`;
  return { ...base, kind: 'field', line: `OF ${mine.of} BATTERS · ${mine.points} PTS · ${days}`, pill, stat: null, sides: [], card: null };
}
