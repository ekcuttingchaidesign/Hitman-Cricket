import { describe, expect, it } from 'vitest';
import type { PlayerWeek, WeekAnswer, WeekPost, WeekRow } from '../src/server/week-store';
import { DAY_MS, GRACE_MS, cleanWeek, gainOf, weekBefore, weekEnd, weekStart, type WeekResult } from '../src/game/week-race';
import {
  chipPop, coverWeekLine, endWeekView, weekDates, weekEndView, weekNumber, ordinal, pauseWeekView, profileWeekView, timeLeft, topGain, weekCardView, weekChip, weekRules, weekScreenView, withStanding, wouldGain,
  LATE_CHIP_MS, standingAt, weekLateView, yourWeekView,
} from '../src/game/week-view';
import { honoursMarkup } from '../src/ui/WeekCrown';

const WEEK = '2026-12-14';
/** Wednesday of that week, 6 PM in India. */
const NOW = weekStart(WEEK) + 2 * DAY_MS + 18 * 3_600_000;

const row = (place: number, name: string, points: number, extra: Partial<WeekRow> = {}): WeekRow => ({
  place, handle: `h${place}`, name, avatar: place % 5, points, days: 2, hundreds: 0, crownable: false, crowns: 0, ...extra,
});
const result = (winner: string | null, extra: Partial<WeekResult> = {}): WeekResult => ({
  week: weekBefore(WEEK), winner: winner ? 'hw' : null, name: winner ?? '', avatar: 1, points: 454,
  reason: winner ? null : 'few', podium: [], ranked: 5, crownable: 3, at: 0, ...extra,
});
const answer = (rows: WeekRow[], extra: Partial<WeekAnswer> = {}, week = WEEK, now = NOW): WeekAnswer => ({
  board: { week, endsAt: weekEnd(week), closed: now >= weekEnd(week), rows, of: rows.length },
  result: null, last: result('Riya'), ...extra,
});
const standing = (extra: Partial<PlayerWeek> = {}): PlayerWeek => ({
  week: WEEK, endsAt: weekEnd(WEEK), points: 251, innings: 210, finish: 16, best: 25, finished: 8,
  counted: [], today: [], days: 3, place: 3, of: 9, behind: 14, crown: { named: true, days: 3, career: true, can: true }, crowns: 2, top3: 4, ...extra,
});
const BOARD = [row(1, 'Kabir', 300), row(2, 'Riya', 265), row(3, 'You', 251), row(4, 'Dev', 200)];

const screen = (extra: Partial<Parameters<typeof weekScreenView>[0]> = {}) => weekScreenView({
  ago: 0, answer: answer(BOARD), state: 'ready', standing: standing(), you: { handle: 'h3', avatar: 3 },
  results: { 1: result('Riya'), 2: result(null) }, play: 'PLAY THE BLAST', now: NOW, ...extra,
});

describe('the words', () => {
  it('ordinals', () => {
    expect([1, 2, 3, 4, 11, 12, 13, 21, 22].map(ordinal)).toEqual(['1ST', '2ND', '3RD', '4TH', '11TH', '12TH', '13TH', '21ST', '22ND']);
  });
  it('the time left: days and hours, then hours and minutes on the last day', () => {
    const end = weekEnd(WEEK);
    expect(timeLeft(end, NOW)).toEqual({ text: '4D 6H LEFT', urgent: false });
    expect(timeLeft(end, end - (5 * 60 + 12) * 60_000)).toEqual({ text: '5H 12M LEFT', urgent: true });
    expect(timeLeft(end, end + 1).text).toBe('ENDED');
  });
  it('how points work is said off the tables', () => {
    const rules = weekRules().join('\n');
    expect(rules).toContain('Blast: 40+ = 10');
    expect(rules).toContain('160+ = 100');
    expect(rules).toContain('Sunday 11:59 PM');
  });
});

describe('the board brought up to the player’s own standing', () => {
  const me = { handle: 'h3', name: 'You', avatar: 3, look: { kit: 'gold', bat: 'boom' } };
  const names = (a: WeekAnswer | null) => a?.board.rows.map(r => `${r.place} ${r.name} ${r.points}`);
  it('stands them at the top an innings has just taken, in what they wore, over an older copy of the board', () => {
    const now = withStanding(answer(BOARD), standing({ place: 1, points: 310 }), me);
    expect(names(now)).toEqual(['1 You 310', '2 Kabir 300', '3 Riya 265', '4 Dev 200']);
    expect(now?.board.rows[0].look).toEqual(me.look);
  });
  it('and puts on a player it did not have', () => {
    expect(names(withStanding(answer(BOARD.slice(0, 2)), standing({ place: 3, points: 90 }), me))).toEqual(['1 Kabir 300', '2 Riya 265', '3 You 90']);
  });
  it('leaves it alone where the board is as new, the week another or the place off its foot', () => {
    const board = answer(BOARD);
    expect(withStanding(board, standing(), me)).toBe(board);
    expect(withStanding(board, standing({ place: 1, points: 400, week: weekBefore(WEEK) }), me)).toBe(board);
    expect(withStanding(board, standing({ place: 60, points: 400 }), me)).toBe(board);
    expect(withStanding(board, standing({ place: null, points: 400 }), me)).toBe(board);
    expect(withStanding(null, standing(), me)).toBeNull();
  });
});

describe('the podium on the weekly board', () => {
  const crowned = (extra: Partial<Parameters<typeof weekScreenView>[0]>) => screen(extra).rows.filter(r => r.crowned).map(r => r.name);
  it('crowns last week’s Slogger while this week runs, wherever they stand', () => {
    expect(crowned({ answer: answer(BOARD, { last: result('Riya', { winner: 'h2' }) }) })).toEqual(['Riya']);
    expect(crowned({ answer: answer(BOARD, { last: result(null) }) })).toEqual([]);
  });
  it('and on a closed week the one who won it, not the week before’s', () => {
    expect(crowned({ ago: 1, answer: answer(BOARD, { result: result('Kabir', { winner: 'h1' }), last: result('Riya', { winner: 'h2' }) }, WEEK, weekEnd(WEEK) + GRACE_MS) })).toEqual(['Kabir']);
  });
  it('hands on what each batted in', () => {
    const look = { kit: 'crimson', bat: 'rage' };
    expect(screen({ answer: answer([row(1, 'Kabir', 300, { look }), row(2, 'Riya', 265)]) }).rows.map(r => r.look)).toEqual([look, null]);
  });
});

describe('the card on Choose a mode', () => {
  const card = (a: WeekAnswer | null, s: PlayerWeek | null, you: string | null = 'h3', state: 'ready' | 'loading' | 'offline' = 'ready') =>
    weekCardView({ answer: a, standing: s, you, state, now: NOW });

  it('waits, and says so when the board is out of reach', () => {
    expect(card(null, null, 'h3', 'loading').state).toBe('loading');
    expect(card(null, null, 'h3', 'offline').state).toBe('offline');
  });
  it('asks a player with no name for one (W6)', () => {
    const view = card(answer(BOARD), null, null);
    expect(view.state).toBe('guest');
    expect(view.title).toBe('CLAIM A NAME');
    expect(card(answer([], { last: null }), null, null).line).toContain('Week 1 is on');
  });
  it('opens the race on its first week (W4), and a new week after it', () => {
    const first = card(answer([], { last: null }), null);
    expect(first).toMatchObject({ state: 'launch', title: 'WEEK 1 IS ON', fresh: true, left: '4D 6H LEFT' });
    expect(card(answer([], { last: result(null, { ranked: 0 }) }), null).title).toBe('WEEK 1 IS ON');
    const next = card(answer([]), null);
    expect(next).toMatchObject({ state: 'launch', title: 'NEW WEEK', fresh: false });
  });
  it('a player not on it yet', () => {
    const view = card(answer(BOARD), standing({ place: null, points: 0, behind: null }), 'h9');
    expect(view.state).toBe('fresh');
    expect(view.line).toContain('4 batters');
  });
  it('third: points to the name above, and the bar towards them (W7)', () => {
    const view = card(answer(BOARD), standing());
    expect(view).toMatchObject({ state: 'ranked', title: "YOU'RE 3RD", line: '251 pts this week · 14 pts to Riya', crowns: 2, ahead: 2 });
    expect(view.progress).toBeCloseTo(251 / 265);
    expect(view.podium.map(p => p.name)).toEqual(['Kabir', 'Riya', 'You']);
  });
  it('first: clear of second, and alone on it a race still to be made (W5)', () => {
    expect(card(answer(BOARD), standing({ place: 1, points: 300, behind: null }), 'h1').line).toBe('300 pts this week · 35 clear of Riya');
    const alone = card(answer([row(1, 'You', 42)], { last: null }), standing({ place: 1, points: 42 }), 'h1');
    expect(alone).toMatchObject({ title: "YOU'RE 1ST", line: '42 pts so far. 3 batters make it a race.', fresh: true, progress: 1 });
  });
  it('only the reigning Slogger wears the crown on the podium, wherever they stand', () => {
    const rows = [row(1, 'Kabir', 300, { crowns: 3 }), row(2, 'Riya', 200, { handle: 'hw', crowns: 1 })];
    const crowned = (a: WeekAnswer) => card(a, standing({ place: 2, behind: 100, points: 200 }), 'hw').podium.map(p => p.crowned);
    expect(crowned(answer(rows))).toEqual([false, true]);
    expect(crowned(answer(rows, { last: null }))).toEqual([false, false]);
    expect(crowned(answer(rows, { last: result(null) }))).toEqual([false, false]);
  });
});

describe('the board', () => {
  it('three tabs, this week’s clock and each past week’s winner', () => {
    const view = screen();
    expect(view.tabs.map(t => [t.label, t.line, t.on])).toEqual([
      ['THIS WEEK', '4d 6h left', true], ['LAST WEEK', 'Riya won', false], ['2 WEEKS AGO', 'No crown', false],
    ]);
  });
  it('rows say whose is whose, and days and 100-pointers', () => {
    const view = screen({ answer: answer([row(1, 'Kabir', 300, { days: 3, hundreds: 2 }), ...BOARD.slice(1)]) });
    expect(view.rows[0].sub).toBe('3 days batted · 2 100-pointers');
    expect(view.rows.filter(r => r.you).map(r => r.place)).toEqual([3]);
  });
  it('the dock: the place, what is between, and what one big innings does', () => {
    const view = screen();
    expect(view.dock).toMatchObject({ sentence: "You're <em>#3</em>", detail: '14 to #2 · one 100-point innings does it', score: '251', mine: true });
    expect(view.key).toEqual({ id: 'week-play', label: 'PLAY THE BLAST' });
  });
  it('on the last day it says when the week ends (S1)', () => {
    const late = weekEnd(WEEK) - 6 * 3_600_000;
    const view = screen({ now: late, answer: answer(BOARD, {}, WEEK, late), zone: 'Asia/Kolkata' });
    expect(view.clock.urgent).toBe(true);
    expect(view.dock?.detail).toContain('ends 11:59 PM');
    expect(screen({ now: late, answer: answer(BOARD, {}, WEEK, late), zone: 'America/New_York' }).dock?.detail).toContain('ends 1:29 PM');
  });
  it('a full week: a 100-point innings only adds what it beats', () => {
    const counted = [100, 85, 70, 55, 40].map(points => ({ mode: 'classic' as const, total: 0, points, day: '2026-12-14', at: points }));
    expect(topGain(standing({ counted }))).toBe(60);
    expect(topGain(standing({ counted: counted.slice(0, 3) }))).toBe(100);
    const view = screen({ standing: standing({ counted, behind: 70 }) });
    expect(view.dock?.detail).toBe('70 to #2 · a 100-point innings is +60');
  });
  it('a new week: everyone on 0, and last week’s Slogger for two days (S2)', () => {
    const monday = weekStart(WEEK) + 3_600_000;
    const view = screen({ now: monday, answer: answer([], {}, WEEK, monday), standing: standing({ place: null, points: 0 }) });
    expect(view.empty?.title).toBe('NEW WEEK. EVERYONE’S ON 0.');
    expect(view.banner).toMatchObject({ tone: 'gold', title: 'SLOGGER OF THE WEEK · Riya' });
    expect(view.dock).toMatchObject({ sentence: 'Not on the board yet', mine: false });
    expect(screen().banner).toBeNull();
  });
  it('a closed week is read only: CROWNED, and where the player finished (S3)', () => {
    const last = weekBefore(WEEK);
    const closed = answer([row(1, 'Riya', 454), row(2, 'Kabir', 400), row(3, 'Dev', 330), row(4, 'You', 309)], { result: result('Riya') }, last);
    const view = screen({ ago: 1, answer: closed, standing: standing({ week: last, place: 4, points: 309 }) });
    expect(view.clock.closed).toBe(true);
    expect(view.banner?.title).toBe('SLOGGER OF THE WEEK · Riya');
    expect(view.dock).toMatchObject({ sentence: 'You finished <em>#4</em> · 21 off the podium', detail: 'Crowned automatically · Sun 13 Dec, 11:59 PM' });
    expect(view.key?.label).toBe('PLAY THIS WEEK');
  });
  it('a closed week with no crown says why', () => {
    const last = weekBefore(WEEK);
    const view = screen({ ago: 1, answer: answer(BOARD, { result: result(null) }, last) });
    expect(view.banner).toMatchObject({ tone: 'grey', title: 'NO CROWN THIS WEEK', line: 'Fewer than three batters were on the board.' });
    const days = screen({ ago: 1, answer: answer(BOARD, { result: { ...result(null), reason: 'days' } }, last) });
    expect(days.banner?.line).toBe('Nobody who could be crowned batted on three days.');
  });
  it('a player with no name is asked for one, and no key plays (S5)', () => {
    const view = screen({ you: null, standing: null });
    expect(view.dock?.ghost).toBe(true);
    expect(view.key).toEqual({ id: 'week-claim', label: 'CLAIM A NAME' });
  });
  it('mid-innings the board is a look: no key', () => {
    expect(screen({ play: null }).key).toBeNull();
  });
});

describe('the player’s week (S6)', () => {
  it('the five that count, best first, then empty slots', () => {
    const view = yourWeekView(standing({
      counted: [
        { mode: 'classic', total: 124, points: 70, day: '2026-12-14', at: 1 },
        { mode: 'super10', total: 205, points: 100, day: '2026-12-16', at: 1 },
      ],
    }), NOW);
    expect(view.slots.slice(0, 2)).toEqual([
      { day: 'Wed', mode: 'Super10', runs: 205, points: 100 }, { day: 'Mon', mode: 'Blast', runs: 124, points: 70 },
    ]);
    expect(view.slots.filter(s => !s)).toHaveLength(3);
    expect(view.placeLine).toBe('#3 · 14 to #2');
    expect(view.bonuses).toEqual([{ label: '8 finished innings × 2', points: 16 }, { label: '1 new best', points: 25 }]);
  });
  it('the crown line', () => {
    expect(yourWeekView(standing(), NOW).crown).toEqual({ can: true, line: '3 OF 3 DAYS · YOU CAN BE CROWNED' });
    expect(yourWeekView(standing({ crown: { named: true, days: 1, career: true, can: false } }), NOW).crown.line).toBe('1 OF 3 DAYS · BAT 2 MORE DAYS TO BE CROWNED');
    expect(yourWeekView(standing({ crown: { named: true, days: 4, career: false, can: false } }), NOW).crown.line).toContain('CAREER');
  });
  it('today’s two', () => {
    const today = '2026-12-16';
    const two = yourWeekView(standing({ counted: [
      { mode: 'classic', total: 124, points: 70, day: today, at: 1 }, { mode: 'classic', total: 100, points: 55, day: today, at: 1 },
    ] }), NOW);
    expect(two.today).toBe('Today: 2 of 2 counted. Beat 55 pts to add more.');
    expect(yourWeekView(standing(), NOW).today).toBe('Today: 0 of 2 counted.');
  });
});

describe('in the game (Figma R)', () => {
  const TODAY = '2026-12-16';
  const k = (points: number, total: number, at: number, day = TODAY) => ({ mode: 'classic' as const, total, points, day, at });
  const fresh = standing({ points: 0, innings: 0, finish: 0, best: 0, finished: 0, counted: [], today: [], days: 0, place: null, behind: null });
  it('the chip, every state (R6)', () => {
    expect(weekChip({ standing: fresh, mode: 'classic', runs: 12, now: NOW })).toMatchObject({ lead: '', rest: '40 runs = your first points' });
    const s = standing({ counted: [k(40, 80, 1, '2026-12-14')] });
    expect(weekChip({ standing: s, mode: 'classic', runs: 86, now: NOW })).toMatchObject({ lead: '40 PTS', rest: '14 more → 55', tone: 'live', points: 40, counts: true });
    expect(weekChip({ standing: s, mode: 'classic', runs: 20, now: NOW })).toMatchObject({ lead: '', rest: '20 more → 10' });
    expect(weekChip({ standing: s, mode: 'classic', runs: 170, now: NOW })).toMatchObject({ lead: '100 PTS', rest: 'the most an innings gets' });
    const day = standing({ counted: [k(85, 142, 1), k(55, 104, 2)], today: [k(85, 142, 1), k(55, 104, 2)] });
    expect(weekChip({ standing: day, mode: 'classic', runs: 60, now: NOW })).toMatchObject({ lead: 'Today: 85 & 55', rest: '120+ runs adds pts', counts: false });
    const full = standing({ counted: [100, 85, 85, 70, 70].map((p, i) => k(p, 0, i, '2026-12-14')) });
    expect(weekChip({ standing: full, mode: 'classic', runs: 90, now: NOW })).toMatchObject({ lead: 'Your 5 are full', rest: '140+ beats your weakest' });
    expect(weekChip({ standing: null, mode: 'classic', runs: 90, now: NOW, practice: true })).toMatchObject({ rest: 'Practice · no points', tone: 'quiet' });
    expect(weekChip({ standing: null, mode: 'classic', runs: 90, now: NOW })).toBeNull();
    expect(chipPop(40, 55)).toBe('+15 · NOW 55 PTS');
  });
  it('the chip turns red in the final hours', () => {
    const sunday = weekEnd(WEEK) - 5 * 3_600_000;
    expect(weekChip({ standing: standing({ place: 3, behind: 9 }), mode: 'classic', runs: 30, now: sunday })).toMatchObject({ lead: '9 pts to #2', rest: '5h left', tone: 'final' });
    expect(weekChip({ standing: standing({ place: 1, behind: null }), mode: 'classic', runs: 30, now: sunday })).toMatchObject({ lead: 'You lead', tone: 'final' });
    expect(weekChip({ standing: standing({ place: 3, behind: 9 }), mode: 'classic', runs: 30, now: weekEnd(WEEK) - 7 * 3_600_000 })?.tone).toBe('live');
  });
  it('finishing now, measured against the week', () => {
    const full = standing({ finished: 4, counted: [100, 85, 85, 70, 55].map((p, i) => k(p, 0, i, '2026-12-14')) });
    expect(wouldGain(full, 'classic', 128, NOW)).toMatchObject({ points: 70, replaced: 55, gained: 17 });
  });
  const post = (extra: Partial<WeekPost> = {}, gain: Partial<WeekPost['gain']> = {}): WeekPost => ({
    week: WEEK, endsAt: weekEnd(WEEK), mode: 'classic', runs: 181, points: 100, kept: true, newBest: true, total: 353, gained: 127, days: 3,
    place: 2, of: 9, was: 5, crown: { named: true, days: 3, career: true, can: true },
    gain: { points: 100, kept: true, replaced: null, finish: 2, best: 25, gained: 127, five: [100, 85, 70, 55], fresh: 0, reason: null, beat: null, ...gain },
    ...extra,
  });
  it('the end card’s widget, every state (R8)', () => {
    const best = endWeekView({ post: post(), sending: false, guest: false, now: NOW })!;
    expect(best).toMatchObject({ state: 'named', big: '+127', place: '#2 THIS WEEK', total: '353 PTS', hot: true, note: null });
    expect(best.lines).toEqual([
      { label: '181 runs', value: '+100' }, { label: 'Finished', value: '+2' }, { label: 'New best', value: '+25', gold: true },
    ]);
    expect(best.move).toEqual({ text: '▲ UP 3', tone: 'up' });
    expect(best.boxes.map(b => b.points)).toEqual([100, 85, 70, 55, null]);
    expect(best.boxes[0].fresh).toBe(true);
    const net = endWeekView({ post: post({ runs: 142, was: 1, place: 1 }, { points: 85, replaced: 55, best: 0, gained: 32, five: [100, 85, 85, 70, 70], fresh: 1 }), sending: false, guest: false, now: NOW })!;
    expect(net.lines[1]).toEqual({ label: 'Replaces a 55', value: '−55' });
    expect(net.move?.tone).toBe('still');
    const first = endWeekView({ post: post({ runs: 82, was: null, place: 6 }, { points: 40, best: 0, gained: 42, five: [40] }), sending: false, guest: false, now: NOW })!;
    expect(first.move).toEqual({ text: 'ON THE BOARD', tone: 'new' });
    const day = endWeekView({ post: post({ runs: 64, was: 4, place: 4 }, { points: 25, kept: false, best: 0, gained: 2, fresh: -1, reason: 'day', beat: 100 }), sending: false, guest: false, now: NOW })!;
    expect(day.big).toBe('+2');
    expect(day.lines[0]).toEqual({ label: '64 runs = 25', value: 'not counted', quiet: true });
    expect(day.note).toBe('A 100+ today would count');
    expect(endWeekView({ post: post({}, { kept: false, reason: 'week', beat: 120, fresh: -1 }), sending: false, guest: false, now: NOW })?.note).toBe('120+ beats your weakest five');
    expect(endWeekView({ post: null, sending: true, guest: false, now: NOW })?.state).toBe('sending');
    expect(endWeekView({ post: null, sending: false, guest: false, now: NOW })).toBeNull();
    const guest = endWeekView({ post: post({ runs: 128, place: null, was: null }, { points: 70, best: 0 }), sending: false, guest: true, now: NOW })!;
    expect(guest).toMatchObject({ state: 'guest', big: '72', place: null });
    expect(guest.lines).toEqual([{ label: '128 runs', value: '70' }, { label: 'Finished', value: '2' }]);
  });
  it('names who the innings went past, nearest first (R8)', () => {
    const riya = { handle: 'hr', name: 'Riya', avatar: 1 }, dev = { handle: 'hd', name: 'Dev', avatar: 2 };
    const said = (extra: Partial<WeekPost>, guest = false) => endWeekView({ post: post(extra), sending: false, guest, now: NOW })!.passed;
    expect(said({ was: 3, passed: { count: 1, players: [riya] } })).toEqual({ lead: 'Surpassed', name: 'Riya', more: '', faces: [riya] });
    expect(said({ passed: { count: 3, players: [riya, dev] } })).toMatchObject({ name: 'Riya', more: 'and 2 more', faces: [riya, dev] });
    expect(said({ place: 1, passed: { count: 3, players: [riya, dev] } })).toEqual({ lead: 'Took #1 from', name: 'Riya', more: '', faces: [riya] });
    expect(said({})).toBeNull();
    expect(said({ passed: null })).toBeNull();
    expect(said({ passed: { count: 1, players: [riya] } }, true)).toBeNull();
  });
  it('the pause card: only once the innings is worth points (R9)', () => {
    expect(pauseWeekView(standing(), 'classic', 30, NOW)).toBeNull();
    expect(pauseWeekView(standing(), 'classic', 128, NOW)).toEqual({ line: '128 runs so far = 70 pts', finish: '+72' });
    expect(pauseWeekView(null, 'classic', 128, NOW)).toBeNull();
  });
  it('the cover’s weekly line (R3)', () => {
    const line = coverWeekLine(answer(BOARD), standing(), NOW)!;
    expect(line.line).toBe('Kabir leads with 300 pts · you’re #3');
    expect(line.label).toBe('WEEKLY SLOGGER · 4D 6H LEFT');
    expect(line.first).toBe(false);
    expect(line.podium).toHaveLength(3);
    const sunday = weekEnd(WEEK) - 5 * 3_600_000;
    const final = coverWeekLine(answer(BOARD, {}, WEEK, sunday), standing({ behind: 9 }), sunday)!;
    expect(final).toMatchObject({ line: 'Final hours · 9 pts to #2', first: true });
    const monday = weekStart(WEEK) + 3_600_000;
    const won = coverWeekLine(answer([], {}, WEEK, monday), null, monday)!;
    expect(won).toMatchObject({ label: 'SLOGGER OF THE WEEK', line: 'Riya won last week with 454 pts', first: true });
    expect(coverWeekLine(answer([], { last: null }), null, NOW)).toBeNull();
    expect(coverWeekLine(null, null, NOW)).toBeNull();
  });
});

describe('the week’s end: Monday’s one screen (P2 to P6)', () => {
  const LAST = weekBefore(WEEK);
  const podium = [
    { handle: 'hr', name: 'Riya', avatar: 1, points: 454, days: 3, look: { kit: 'home', bat: 'boom' } },
    { handle: 'hk', name: 'Kabir', avatar: 2, points: 423, days: 3, look: null },
    { handle: 'hm', name: 'Meera', avatar: 3, points: 269, days: 2, look: { kit: 'papaya', bat: 'plain' } },
  ];
  const settled = (extra: Partial<WeekResult> = {}): WeekResult => ({
    week: LAST, winner: 'hr', name: 'Riya', avatar: 1, points: 454, days: 3, look: podium[0].look, reason: null, podium, ranked: 12, crownable: 4, at: 0, ...extra,
  });
  const mine = (place: number, points: number, extra: Partial<PlayerWeek> = {}) => standing({ week: LAST, place, points, of: 12, days: 3, ...extra });
  const you = (handle: string) => ({ handle, name: 'You', avatar: 4, look: { kit: 'electric', bat: 'plain' } });
  it('the week’s number and days', () => {
    expect(weekNumber('2026-12-14')).toBe(51);
    expect(weekNumber('2026-12-28')).toBe(53);
    expect(weekDates('2026-12-14')).toBe('14–20 DEC');
    expect(weekDates('2026-12-28')).toBe('28 DEC–3 JAN');
  });
  it('the winner’s banner, with the two beside them', () => {
    const view = weekEndView({ result: settled(), mine: mine(1, 454), you: you('hr') })!;
    expect(view).toMatchObject({ kind: 'winner', label: 'WEEK 50 · 7–13 DEC', stat: '454 PTS · 3 DAYS · +31 CLEAR' });
    expect(view.sides.map(p => p.name)).toEqual(['Kabir', 'Meera']);
  });
  it('second and third as a monument', () => {
    const second = weekEndView({ result: settled(), mine: mine(2, 423), you: you('hk') })!;
    expect(second).toMatchObject({ kind: 'podium', over: 'WEEK 50 IS OVER', figure: '2', suffix: 'ND', line: '423 PTS · 3 DAYS · 31 SHORT OF RIYA' });
    expect(second.slogger).toEqual({ name: 'Riya', avatar: 1, points: 454 });
    const third = weekEndView({ result: settled(), mine: mine(3, 269, { days: 2 }), you: you('hm') })!;
    expect(third).toMatchObject({ figure: '3', suffix: 'RD', line: '269 PTS · 2 DAYS · OF 12 BATTERS' });
  });
  it('first on points but not crowned stands on the podium screen', () => {
    const view = weekEndView({ result: settled({ winner: 'hk', name: 'Kabir', points: 423 }), mine: mine(1, 454, { days: 2 }), you: you('hr') })!;
    expect(view).toMatchObject({ kind: 'podium', figure: '1', suffix: 'ST', line: '454 PTS · 2 DAYS · TOP OF 12 BATTERS' });
  });
  it('fourth onwards, from the crease: near the podium, or how many behind', () => {
    const near = weekEndView({ result: settled(), mine: mine(4, 248), you: you('hy') })!;
    expect(near).toMatchObject({ kind: 'field', figure: '4', suffix: 'TH', line: 'OF 12 BATTERS · 248 PTS · 3 DAYS', pill: '21 PTS FROM THE PODIUM' });
    expect(near.podium.map(p => p.crowned)).toEqual([true, false, false]);
    const far = weekEndView({ result: settled({ ranked: 214 }), mine: mine(23, 96, { of: 214, days: 2 }), you: you('hy') })!;
    expect(far).toMatchObject({ figure: '23', suffix: 'RD', pill: 'AHEAD OF 191 BATTERS' });
  });
  it('a week with no crown says why', () => {
    const view = weekEndView({ result: settled({ winner: null, name: '', reason: 'few' }), mine: mine(2, 423), you: you('hk') })!;
    expect(view.slogger).toBeNull();
    expect(view.noCrown).toBe('NO CROWN: FEWER THAN 3 ON THE BOARD');
    expect(weekEndView({ result: settled({ winner: null, name: '', reason: 'days' }), mine: mine(2, 423), you: you('hk') })!.noCrown).toBe('NO CROWN: IT TAKES 3 DAYS BATTED');
  });
  it('nothing without a result, a name, or points that week', () => {
    expect(weekEndView({ result: null, mine: mine(2, 423), you: you('hk') })).toBeNull();
    expect(weekEndView({ result: settled(), mine: mine(2, 423), you: null })).toBeNull();
    expect(weekEndView({ result: settled(), mine: standing({ week: LAST, points: 0, place: null }), you: you('hk') })).toBeNull();
    expect(weekEndView({ result: settled(), mine: mine(2, 423, { week: WEEK }), you: you('hk') })).toBeNull();
  });
});

describe('Sunday night (AD)', () => {
  const zone = 'Asia/Kolkata', end = weekEnd(WEEK), at = (minutes: number) => end + minutes * 60_000;

  it('the chip in the last half hour: when to be done by, all red, whatever the innings is worth (AD8)', () => {
    const chip = (now: number, extra: Partial<PlayerWeek> = {}, where = zone) => weekChip({ standing: standing(extra), mode: 'classic', runs: 86, now, zone: where })!;
    expect(chip(at(-20))).toMatchObject({ rest: 'Finish by 11:59 PM to count this week · 19m', tone: 'late' });
    expect(chip(at(-20), { place: null, behind: null }).tone).toBe('late');
    expect(chip(at(-0.2)).rest).toContain('· 1m');
    expect(chip(end - LATE_CHIP_MS - 1000).tone).toBe('final');
    expect(chip(at(-20), {}, 'America/New_York').rest).toBe('Finish by 1:29 PM to count this week · 19m');
  });
  it('an innings still going at midnight is measured against the new week, everybody on 0', () => {
    const full = standing({ counted: [100, 85, 70, 55, 40].map(points => ({ mode: 'classic' as const, total: 0, points, day: '2026-12-14', at: points })) });
    expect(standingAt(full, at(-1))).toBe(full);
    expect(standingAt(full, at(1))).toMatchObject({ week: '2026-12-21', points: 0, counted: [], place: null, endsAt: weekEnd('2026-12-21') });
    expect(weekChip({ standing: full, mode: 'classic', runs: 45, now: at(1), zone })).toMatchObject({ lead: '10 PTS', tone: 'live', counts: true });
    expect(pauseWeekView(full, 'classic', 45, at(1))?.finish).toBe('+12');
  });
  it('a Marathon or a Super10 that will outlast the week is told before the first ball, with a Blast offered (AD7)', () => {
    expect(weekLateView('marathon', at(-41), zone)).toBeNull();
    expect(weekLateView('marathon', at(-40), zone)).toEqual({
      eyebrow: 'WEEKLY SLOGGER · SUN 11:20 PM', title: 'THIS ONE COUNTS FOR NEXT WEEK', blast: true, bat: 'BAT THE MARATHON ANYWAY',
      line: 'A Test Marathon takes about 40 minutes, so it will likely end after 11:59 PM. An innings counts for the week it ends in. A Blast takes about 6.',
    });
    expect(weekLateView('super10', at(-16), zone)).toBeNull();
    expect(weekLateView('super10', at(-15), zone)).toMatchObject({ blast: true, bat: 'BAT SUPER10 ANYWAY' });
    expect(weekLateView('classic', at(-1), zone)).toBeNull();
    // Too late for a Blast as well, and none is offered.
    const last = weekLateView('marathon', at(-5), zone)!;
    expect(last.blast).toBe(false);
    expect(last.line).not.toContain('Blast');
    expect(weekLateView('marathon', at(1), zone)).toBeNull();
    expect(weekLateView('marathon', at(-20), 'America/New_York')).toMatchObject({ eyebrow: 'WEEKLY SLOGGER · SUN 1:10 PM' });
  });
  it('the board for the two minutes it is closed, however early the store answered (AD4)', () => {
    for (const asked of [at(-1), at(1)]) {
      const view = screen({ now: at(1), answer: answer(BOARD, {}, WEEK, asked), zone });
      expect(view.closing).toBe(true);
      expect(view.clock.closed).toBe(false);
      expect(view.tabs[0]).toMatchObject({ line: 'Closed', on: true });
      expect(view.banner).toEqual({ tone: 'red', title: 'THE WEEK IS CLOSED', line: 'An innings that ended by 11:59 PM still counts as it lands. Slogger of the Week at 12:02 AM.' });
      expect(view.dock).toMatchObject({ sentence: 'The week is closed · you’re <em>#3</em>', detail: '251 pts · the new week has started', score: '251' });
      expect(view.key?.label).toBe('PLAY THE NEW WEEK');
    }
    expect(screen({ now: at(-1), answer: answer(BOARD, {}, WEEK, at(-1)), zone }).closing).toBe(false);
    expect(screen({ now: end + GRACE_MS, answer: answer(BOARD, {}, WEEK, at(1)), zone }).closing).toBe(false);
  });
  it('a standing already on the new week is not the old board’s: the place is read off its row', () => {
    const view = screen({ now: at(1), answer: answer(BOARD, {}, WEEK, at(1)), standing: standing({ week: '2026-12-21', place: 1, points: 12 }), you: { handle: 'h4', avatar: 0 }, zone });
    expect(view.dock).toMatchObject({ sentence: 'The week is closed · you’re <em>#4</em>', score: '200', mine: false });
  });
  it('the card on Choose a mode and the cover say it is closed', () => {
    const closed = answer(BOARD, {}, WEEK, at(1));
    expect(weekCardView({ answer: closed, standing: standing(), you: 'h3', state: 'ready', now: at(1), zone }))
      .toMatchObject({ title: "YOU'RE 3RD", line: 'Slogger of the Week at 12:02 AM', left: 'CLOSED', urgent: true });
    expect(coverWeekLine(closed, standing(), at(1), zone)).toMatchObject({ label: 'WEEKLY SLOGGER · CLOSED', line: 'Slogger of the Week at 12:02 AM', first: true });
  });
  it('the end card: an innings across midnight opened the new week (AD9), one that landed in the grace is the closed week’s', () => {
    const next = '2026-12-21', gain = gainOf(cleanWeek(null, next), { mode: 'marathon', total: 194, at: at(4), newBest: false }).gain;
    const posted: WeekPost = {
      week: next, endsAt: weekEnd(next), mode: 'marathon', runs: 194, points: gain.points, kept: true, newBest: false, total: gain.gained, gained: gain.gained,
      days: 1, place: 1, of: 1, was: null, gain, crown: { named: true, days: 1, career: true, can: false },
    };
    const said = { sending: false, guest: false, zone };
    expect(endWeekView({ ...said, post: posted, now: at(4), began: at(-35), ended: at(4) }))
      .toMatchObject({ left: 'NEW WEEK', place: '#1 THIS WEEK', move: { text: 'ENDED 12:04 AM', tone: 'new' }, total: '' });
    expect(endWeekView({ ...said, post: posted, now: at(4), began: at(1), ended: at(4) })).toMatchObject({ left: '6D 23H LEFT', move: { text: 'ON THE BOARD' } });
    expect(endWeekView({ ...said, post: { ...posted, week: WEEK, endsAt: end }, now: at(1), began: at(-35), ended: at(-0.1) })).toMatchObject({ left: 'CLOSED' });
  });
  it('the rules give the deadline in the player’s own time where it is not India’s', () => {
    expect(weekRules(NOW, zone).join(' ')).not.toContain('where you are');
    expect(weekRules(NOW, 'America/New_York').join(' ')).toContain('India time (Sun 1:29 PM where you are)');
  });
});

describe('the week on My profile', () => {
  const five = [{}, {}, {}] as PlayerWeek['counted'];
  it('says the place, the points and how many of the best five are in, beside what has been won', () => {
    expect(profileWeekView(standing({ counted: five }), NOW)).toEqual({
      crowns: 2, top3: 4, slots: 3, of: 5, title: '#3 this week · 251 pts', line: `3 of 5 · ${timeLeft(weekEnd(WEEK), NOW).text.toLowerCase()}`,
    });
  });
  it('says so where they are not on it yet, and that a week over is closed', () => {
    expect(profileWeekView(standing({ place: null, points: 0 }), NOW)).toMatchObject({ title: 'Not on it yet', slots: 0 });
    expect(profileWeekView(standing({ counted: five }), weekEnd(WEEK) + 1)?.line).toBe('3 of 5 · closed');
  });
  it('is nothing until the store has said', () => {
    expect(profileWeekView(null, NOW)).toBeNull();
  });
  it('shows a count only once there is one', () => {
    expect(honoursMarkup({ crowns: 0, top3: 0 })).toBe('');
    expect(honoursMarkup(null)).toBe('');
    expect(honoursMarkup({ crowns: 0, top3: 1 })).not.toContain('SLOGGER');
    expect(honoursMarkup({ crowns: 3, top3: 6 })).toMatch(/3× SLOGGER OF THE WEEK.*TOP 3 ×6/);
  });
});
