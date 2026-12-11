import { describe, expect, it } from 'vitest';
import type { PlayerWeek, WeekAnswer, WeekRow } from '../src/server/week-store';
import { DAY_MS, weekBefore, weekEnd, weekStart, type WeekResult } from '../src/game/week-race';
import { ordinal, timeLeft, topGain, weekCardView, weekRules, weekScreenView, yourWeekView } from '../src/game/week-view';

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
  counted: [], days: 3, place: 3, of: 9, behind: 14, crown: { named: true, days: 3, career: true, can: true }, crowns: 2, top3: 4, ...extra,
});
const BOARD = [row(1, 'Kabir', 300), row(2, 'Riya', 265), row(3, 'You', 251), row(4, 'Dev', 200)];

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
    expect(view).toMatchObject({ state: 'ranked', title: "YOU'RE 3RD", line: '14 pts to Riya · 251 this week', crowns: 2 });
    expect(view.progress).toBeCloseTo(251 / 265);
    expect(view.podium.map(p => p.name)).toEqual(['Kabir', 'Riya', 'You']);
  });
  it('first: clear of second, and alone on it a race still to be made (W5)', () => {
    expect(card(answer(BOARD), standing({ place: 1, points: 300, behind: null }), 'h1').line).toBe('35 pts clear of Riya · 300 this week');
    const alone = card(answer([row(1, 'You', 42)], { last: null }), standing({ place: 1, points: 42 }), 'h1');
    expect(alone).toMatchObject({ title: "YOU'RE 1ST", line: '42 pts so far. 3 batters make it a race.', fresh: true, progress: 1 });
  });
  it('a past Slogger on the podium wears the crown', () => {
    const view = card(answer([row(1, 'Kabir', 300, { crowns: 1 }), row(2, 'Riya', 200)]), standing({ place: 2, behind: 100, points: 200 }), 'h2');
    expect(view.podium.map(p => p.crowned)).toEqual([true, false]);
  });
});

describe('the board', () => {
  const screen = (extra: Partial<Parameters<typeof weekScreenView>[0]> = {}) => weekScreenView({
    ago: 0, answer: answer(BOARD), state: 'ready', standing: standing(), you: { handle: 'h3', avatar: 3 },
    results: { 1: result('Riya'), 2: result(null) }, play: 'PLAY THE BLAST', now: NOW, ...extra,
  });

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
    const view = screen({ now: late, answer: answer(BOARD, {}, WEEK, late) });
    expect(view.clock.urgent).toBe(true);
    expect(view.dock?.detail).toContain('ends 11:59 PM');
  });
  it('a full week: a 100-point innings only adds what it beats', () => {
    const counted = [100, 85, 70, 55, 40].map(points => ({ mode: 'classic' as const, total: 0, points, day: '2026-12-14' }));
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
    expect(view.banner).toMatchObject({ tone: 'grey', title: 'NO CROWN THIS WEEK' });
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
        { mode: 'classic', total: 124, points: 70, day: '2026-12-14' },
        { mode: 'super10', total: 205, points: 100, day: '2026-12-16' },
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
      { mode: 'classic', total: 124, points: 70, day: today }, { mode: 'classic', total: 100, points: 55, day: today },
    ] }), NOW);
    expect(two.today).toBe('Today: 2 of 2 counted. Beat 55 pts to add more.');
    expect(yourWeekView(standing(), NOW).today).toBe('Today: 0 of 2 counted.');
  });
});
