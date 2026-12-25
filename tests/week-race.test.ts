import { describe, expect, it } from 'vitest';
import { handleOf } from '../src/game/handle';
import { weekOf } from '../src/game/knockout-points';
import {
  BEST_BONUS, DAY_MS, FINISH_CAP, GRACE_MS, gainOf, runsOver, POINTS_TABLES, WEEK_MODES, countedAt, crownCheck, emptyMeta, emptyWeek, foldWeek, nextBand,
  noteBest, packWeek, pointsFor, scoreOf, settle, settles, weekBefore, weekCounted, weekEnd, weekStart,
  type WeekEntry, type WeekMeta, type WeekRecord,
} from '../src/game/week-race';
import { leftOutOf, memoryWeek, readWeek, readWeekBoard, readWeekStanding, weekAgo, recordWeekInnings, settleWeek } from '../src/server/week-store';

/**
 * The Weekly Slogger Leaderboard (`week-race.ts`, `week-store.ts`): the
 * tables, a week added up from its best innings, the bonuses and their caps,
 * the tie-breaks, who can be crowned, and a closed week settled once.
 */
const ids = Array.from({ length: 12 }, (_, i) => `abcd${String(i).padStart(2, '0')}-abcdefghijkl${i}`);
/** Monday 14 December 2026, 10 AM in India. */
const MON = Date.UTC(2026, 11, 14, 4, 30);
const WEEK = '2026-12-14';
const on = (day: number, hour = 0) => MON + day * DAY_MS + hour * 3_600_000;
const entry = (total: number, at: number, mode: WeekEntry['mode'] = 'classic', newBest = false): WeekEntry => ({ mode, total, at, newBest });
const fold = (entries: WeekEntry[], record = emptyWeek(WEEK)) => entries.reduce(foldWeek, record);

describe('the points tables', () => {
  it('pays each band from its least total', () => {
    expect(pointsFor('classic', 39)).toBe(0);
    expect(pointsFor('classic', 40)).toBe(10);
    expect(pointsFor('classic', 124)).toBe(70);
    expect(pointsFor('classic', 159)).toBe(85);
    expect(pointsFor('classic', 160)).toBe(100);
    expect(pointsFor('classic', 180)).toBe(100);
    expect(pointsFor('marathon', 99)).toBe(0);
    expect(pointsFor('marathon', 220)).toBe(55);
    expect(pointsFor('marathon', 400)).toBe(100);
    expect(pointsFor('super10', 64)).toBe(10);
    expect(pointsFor('super10', 165)).toBe(85);
    expect(pointsFor('super10', 200)).toBe(100);
  });

  it('runs every table down from 100 in the same seven steps', () => {
    for (const mode of WEEK_MODES) {
      expect(POINTS_TABLES[mode].map(([, points]) => points)).toEqual([100, 85, 70, 55, 40, 25, 10]);
      const froms = POINTS_TABLES[mode].map(([from]) => from);
      expect([...froms].sort((a, b) => b - a)).toEqual(froms);
    }
  });

  it('names the next band up, and none at the top', () => {
    expect(nextBand('classic', 124)).toEqual({ from: 140, points: 85, more: 16 });
    expect(nextBand('classic', 0)).toEqual({ from: 40, points: 10, more: 40 });
    expect(nextBand('classic', 160)).toBeNull();
  });
});

describe('the week', () => {
  it('turns over at midnight on Monday in India', () => {
    const midnight = Date.UTC(2026, 11, 13, 18, 30);
    expect(weekOf(midnight - 1)).toBe('2026-12-07');
    expect(weekOf(midnight)).toBe(WEEK);
    expect(weekStart(WEEK)).toBe(midnight);
    expect(weekEnd(WEEK)).toBe(midnight + 7 * DAY_MS);
    expect(weekBefore(WEEK)).toBe('2026-12-07');
    expect(weekBefore(WEEK, 2)).toBe('2026-11-30');
  });

  it("believes the browser's end of an innings only inside the grace", () => {
    const now = weekStart(WEEK) + 30_000;
    expect(weekCounted(now, now - 60_000)).toBe('2026-12-07');
    expect(weekCounted(now, now - GRACE_MS - 1)).toBe(WEEK);
    expect(weekCounted(now, now + 5_000)).toBe(WEEK);
    expect(weekCounted(now, 'soon')).toBe(WEEK);
    expect(countedAt(now)).toBe(now);
  });

  it('is settled only once its end and the grace have passed', () => {
    expect(settles(WEEK, weekEnd(WEEK))).toBe(false);
    expect(settles(WEEK, weekEnd(WEEK) + GRACE_MS)).toBe(true);
  });
});

describe('a week added up', () => {
  it("keeps a day's best two innings", () => {
    const week = fold([entry(160, on(0, 1)), entry(100, on(0, 2)), entry(140, on(0, 3))]);
    expect(week.kept.map(k => k.total)).toEqual([160, 140]);
    expect(week.finished).toBe(3);
    expect(week.days).toEqual(['2026-12-14']);
    expect(scoreOf(week).innings).toBe(185);
  });

  it("counts the week's best five", () => {
    const week = fold(Array.from({ length: 7 }, (_, d) => entry(160 - d * 20, on(d))));
    expect(scoreOf(week).counted.map(k => k.points)).toEqual([100, 85, 70, 55, 40]);
    expect(scoreOf(week).days).toBe(7);
  });

  it('adds two a finished innings, up to a hundred', () => {
    const week = fold(Array.from({ length: 60 }, (_, i) => entry(10, on(i % 7, i % 12))));
    expect(scoreOf(week).finish).toBe(FINISH_CAP);
    expect(scoreOf(week).innings).toBe(0);
  });

  it('adds 25 for a new best once a mode', () => {
    const week = fold([
      entry(100, on(0), 'classic', true), entry(120, on(1), 'classic', true), entry(200, on(1, 2), 'marathon', true),
    ]);
    expect(scoreOf(week).best).toBe(2 * BEST_BONUS);
  });

  it('comes to 675 at the most', () => {
    const tons = Array.from({ length: 10 }, (_, i) => entry(180, on(i % 5, i)));
    const bests = WEEK_MODES.map((mode, i) => entry(0, on(5, i), mode, true));
    const finishes = Array.from({ length: 40 }, (_, i) => entry(0, on(6, i % 12)));
    expect(scoreOf(fold([...tons, ...bests, ...finishes])).points).toBe(675);
  });

  it('notes when the points last went up, not when an innings added nothing', () => {
    const week = fold(Array.from({ length: 50 }, (_, i) => entry(0, on(0, i % 12))));
    const later = foldWeek(week, entry(0, on(1)));
    expect(later.reachedAt).toBe(week.reachedAt);
  });
});

describe('the ranking', () => {
  it('breaks a tie on points by days batted, then hundreds, then who got there first', () => {
    const a: WeekRecord = { ...emptyWeek(WEEK), kept: [], finished: 0, days: ['a', 'b', 'c'], reachedAt: on(3) };
    const b: WeekRecord = { ...a, days: ['a', 'b'], reachedAt: on(1) };
    expect(scoreOf(a).points).toBe(scoreOf(b).points);
    expect(packWeek(a)).toBeGreaterThan(packWeek(b));
    const c: WeekRecord = { ...a, reachedAt: on(2) };
    expect(packWeek(c)).toBeGreaterThan(packWeek(a));
    // Two hundreds and three 25s against five 55s: 275 either way.
    const tons = fold([entry(160, on(0)), entry(160, on(1)), entry(60, on(2)), entry(60, on(3)), entry(60, on(4)), entry(0, on(5)), entry(0, on(6))]);
    const steady = fold([entry(100, on(0)), entry(100, on(1)), entry(100, on(2)), entry(100, on(3)), entry(100, on(4)), entry(0, on(5)), entry(0, on(6))]);
    expect(scoreOf(tons).points).toBe(scoreOf(steady).points);
    expect(packWeek(tons)).toBeGreaterThan(packWeek(steady));
  });

  it('puts points first, however the rest fall', () => {
    const more: WeekRecord = { ...emptyWeek(WEEK), finished: 1, days: ['a'], reachedAt: weekEnd(WEEK) };
    const fewer: WeekRecord = { ...emptyWeek(WEEK), finished: 0, days: ['a', 'b', 'c', 'd', 'e', 'f', 'g'], reachedAt: weekStart(WEEK) };
    expect(packWeek(more)).toBeGreaterThan(packWeek(fewer));
  });
});

describe('a new personal best', () => {
  it("is never the race's first innings in a mode, which sets the best to beat", () => {
    const first = noteBest(emptyMeta(MON), 'classic', 150, { innings: 40, highest: 150 });
    expect(first.newBest).toBe(false);
    expect(first.meta.best.classic).toBe(150);
    expect(noteBest(first.meta, 'classic', 150, { innings: 41, highest: 150 }).newBest).toBe(false);
    expect(noteBest(first.meta, 'classic', 151, { innings: 41, highest: 151 }).newBest).toBe(true);
  });

  it('keeps each mode apart', () => {
    const blast = noteBest(emptyMeta(MON), 'classic', 150, { innings: 4, highest: 150 }).meta;
    expect(noteBest(blast, 'super10', 90, { innings: 1, highest: 90 }).newBest).toBe(false);
  });
});

describe('who can be crowned', () => {
  const meta = (innings: number, since = MON): WeekMeta => ({ ...emptyMeta(since), careers: { classic: innings } });
  const week = (name: string, days: number): WeekRecord => ({ ...emptyWeek(WEEK), name, days: Array.from({ length: days }, (_, i) => `d${i}`) });

  it('wants a name, three days batted and a career seven days old or ten innings deep', () => {
    expect(crownCheck(week('Riya', 3), meta(10)).can).toBe(true);
    expect(crownCheck(week('', 3), meta(10)).can).toBe(false);
    expect(crownCheck(week('Riya', 2), meta(10)).can).toBe(false);
    expect(crownCheck(week('Riya', 3), meta(9, MON)).can).toBe(false);
    expect(crownCheck(week('Riya', 3), meta(2, weekEnd(WEEK) - 7 * DAY_MS)).can).toBe(true);
    expect(crownCheck(week('Riya', 3), null).can).toBe(false);
  });

  const standing = (i: number, name: string, days: number) => ({ id: ids[i], handle: handleOf(ids[i]), record: week(name, days), meta: meta(20) });

  it('crowns the best placed who can be, once three are on the board', () => {
    const result = settle(WEEK, [standing(0, 'Kabir', 2), standing(1, 'Riya', 3), standing(2, 'Meera', 4), standing(3, 'Dev', 3)], 0);
    expect(result.winner).toBe(handleOf(ids[1]));
    expect(result.name).toBe('Riya');
    expect(result.crownable).toBe(3);
    expect(result.podium.map(p => p.name)).toEqual(['Kabir', 'Riya', 'Meera']);
  });

  it('asks the three days of the winner alone', () => {
    const one = settle(WEEK, [standing(0, 'Riya', 5), standing(1, 'Kabir', 1), standing(2, 'Dev', 1)], 0);
    expect(one).toMatchObject({ winner: handleOf(ids[0]), reason: null, crownable: 1 });
    // The only one who batted three days wins it from the bottom of the three.
    expect(settle(WEEK, [standing(0, 'Kabir', 2), standing(1, 'Dev', 1), standing(2, 'Riya', 3)], 0).name).toBe('Riya');
  });

  it('crowns nobody with fewer than three on the board, or with nobody on it who can be, and leaves out who is left out', () => {
    expect(settle(WEEK, [standing(0, 'Riya', 7), standing(1, 'Meera', 3)], 0)).toMatchObject({ winner: null, reason: 'few' });
    expect(settle(WEEK, [standing(0, 'Riya', 2), standing(1, 'Meera', 2), standing(2, 'Dev', 1)], 0)).toMatchObject({ winner: null, reason: 'days' });
    // The owner is not one of the three either.
    expect(settle(WEEK, [standing(0, 'Owner', 7), standing(1, 'Riya', 3), standing(2, 'Meera', 3)], 0, new Set([ids[0]]))).toMatchObject({ winner: null, reason: 'few' });
    const owner = settle(WEEK, [standing(0, 'Owner', 7), standing(1, 'Riya', 3), standing(2, 'Meera', 3), standing(3, 'Dev', 3)], 0, new Set([ids[0]]));
    expect(owner.name).toBe('Riya');
    expect(owner.podium.map(p => p.name)).toEqual(['Riya', 'Meera', 'Dev']);
    expect(settle(WEEK, [], 0).reason).toBe('none');
  });

  it('reads the left-out ids off a list, players only', () => {
    expect([...leftOutOf(` ${ids[0]},nonsense,${ids[1]}`)]).toEqual([ids[0], ids[1]]);
    expect(leftOutOf(undefined).size).toBe(0);
  });
});

describe('the store', () => {
  const post = (store: ReturnType<typeof memoryWeek>, i: number, total: number, at: number, extra: Partial<Parameters<typeof recordWeekInnings>[1]> = {}) =>
    recordWeekInnings(store, {
      playerId: ids[i], mode: 'classic', total, career: { innings: 30, highest: 300 }, name: `P${'abcdefghijkl'[i]}`, avatar: 1, now: at, ...extra,
    });

  it('takes the race\'s modes only, and ranks only the named', async () => {
    const store = memoryWeek();
    expect(await post(store, 0, 100, on(0), { mode: 'survive' })).toBeNull();
    expect(await post(store, 0, 100, on(0), { playerId: 'nope' })).toBeNull();
    const nameless = await post(store, 1, 124, on(0), { name: '' });
    expect(nameless).toMatchObject({ points: 70, kept: true, total: 72, place: null, of: null });
    const named = await post(store, 0, 160, on(0));
    expect(named).toMatchObject({ week: WEEK, points: 100, total: 102, gained: 102, place: 1, of: 1, days: 1 });
    expect((await readWeekStanding(store, WEEK, ids[1], on(0)))!.place).toBeNull();
  });

  it('says when an innings did not make the best two of its day', async () => {
    const store = memoryWeek();
    await post(store, 0, 160, on(0, 1));
    await post(store, 0, 150, on(0, 2));
    const third = await post(store, 0, 40, on(0, 3));
    expect(third).toMatchObject({ points: 10, kept: false, gained: 2 });
  });

  it('counts an innings into the week it ended in, inside the grace', async () => {
    const store = memoryWeek();
    const now = weekStart(WEEK) + 40_000;
    expect((await post(store, 0, 100, now, { endedAt: now - 60_000 }))!.week).toBe('2026-12-07');
    expect((await post(store, 0, 100, now + 20_000))!.week).toBe(WEEK);
  });

  it('answers the board with handles and never an id', async () => {
    const store = memoryWeek();
    await post(store, 0, 100, on(0));
    await post(store, 1, 160, on(0));
    const board = await readWeekBoard(store, WEEK, on(0));
    expect(board.rows.map(r => r.handle)).toEqual([handleOf(ids[1]), handleOf(ids[0])]);
    expect(board.of).toBe(2);
    expect(JSON.stringify(board)).not.toContain(ids[0]);
    const standing = await readWeekStanding(store, WEEK, ids[0], on(0));
    expect(standing).toMatchObject({ place: 2, of: 2, points: 57, behind: 45 });
  });

  it('settles a closed week once, crowning and counting the top three once', async () => {
    const store = memoryWeek();
    for (let i = 0; i < 4; i++) for (let d = 0; d < 3; d++) await post(store, i, 160 - i * 20, on(d, i));
    expect(await settleWeek(store, WEEK, weekEnd(WEEK))).toBeNull();
    const after = weekEnd(WEEK) + GRACE_MS;
    const result = await settleWeek(store, WEEK, after);
    expect(result).toMatchObject({ winner: handleOf(ids[0]), ranked: 4, reason: null });
    expect(await settleWeek(store, WEEK, after + 1000)).toEqual(result);
    const first = await readWeekStanding(store, WEEK, ids[0], after);
    expect(first).toMatchObject({ crowns: 1, top3: 1 });
    expect(await readWeekStanding(store, WEEK, ids[2], after)).toMatchObject({ crowns: 0, top3: 1 });
    expect(await readWeekStanding(store, WEEK, ids[3], after)).toMatchObject({ crowns: 0, top3: 0 });
  });

  it('crowns the one who batted three days over two who batted one, and counts all three finishes', async () => {
    const store = memoryWeek();
    for (let d = 0; d < 3; d++) await post(store, 0, 160, on(d));
    for (const i of [1, 2]) await post(store, i, 100, on(0, i));
    const after = weekEnd(WEEK) + GRACE_MS;
    expect(await settleWeek(store, WEEK, after)).toMatchObject({ winner: handleOf(ids[0]), ranked: 3, reason: null });
    expect(await readWeekStanding(store, WEEK, ids[0], after)).toMatchObject({ crowns: 1, top3: 1 });
    expect(await readWeekStanding(store, WEEK, ids[2], after)).toMatchObject({ crowns: 0, top3: 1 });
  });

  it('looks past the first hundred for somebody who can be crowned', async () => {
    const store = memoryWeek(), id = (i: number) => `abcd${String(i).padStart(4, '0')}-abcdefghijkl`;
    const put = (i: number, total: number, now: number) => recordWeekInnings(store, { playerId: id(i), mode: 'classic', total, career: { innings: 20, highest: total }, name: `P${i}`, avatar: 1, now });
    for (let i = 0; i < 105; i++) await put(i, 180, on(0, i % 10));
    for (let d = 0; d < 3; d++) await put(200, 1, on(d));
    expect(await settleWeek(store, WEEK, weekEnd(WEEK) + GRACE_MS)).toMatchObject({ name: 'P200', ranked: 106 });
  });

  it('counts no top three in a week with no crown', async () => {
    const store = memoryWeek();
    for (let i = 0; i < 2; i++) for (let d = 0; d < 3; d++) await post(store, i, 160, on(d, i));
    const result = await settleWeek(store, WEEK, weekEnd(WEEK) + GRACE_MS);
    expect(result).toMatchObject({ winner: null, reason: 'few' });
    expect(await readWeekStanding(store, WEEK, ids[0], weekEnd(WEEK) + GRACE_MS)).toMatchObject({ top3: 0 });
  });

  it('answers last week with its result, settling it on the first read', async () => {
    const store = memoryWeek();
    for (let i = 0; i < 3; i++) for (let d = 0; d < 3; d++) await post(store, i, 160, on(d, i));
    const nextWeek = weekEnd(WEEK) + GRACE_MS + 1000;
    const now = await readWeek(store, () => store, 0, nextWeek);
    expect(now.board.week).toBe('2026-12-21');
    expect(now.result).toBeNull();
    expect(now.last?.winner).toBe(handleOf(ids[0]));
    const back = await readWeek(store, () => store, 1, nextWeek);
    expect(back.board.week).toBe(WEEK);
    expect(back.board.closed).toBe(true);
    expect(back.result).toEqual(now.last);
  });

  it('for the two minutes after it closes, this week is still the closed one until it is settled: innings that ended in it land on the board, and nobody is crowned', async () => {
    const store = memoryWeek();
    for (let i = 0; i < 3; i++) for (let d = 0; d < 3; d++) await post(store, i, 160 - i * 20, on(d, i));
    const grace = weekEnd(WEEK) + 60_000;
    // One that ended at 23:59:30 and landed a minute and a half later is the closed week's; one that ended after midnight is the new one's.
    expect((await post(store, 3, 180, grace, { endedAt: weekEnd(WEEK) - 30_000 }))!.week).toBe(WEEK);
    expect((await post(store, 4, 180, grace, { endedAt: weekEnd(WEEK) + 30_000 }))!.week).toBe('2026-12-21');
    const shut = await readWeek(store, () => store, 0, grace);
    expect(shut.board).toMatchObject({ week: WEEK, closed: true, of: 4 });
    expect(shut.result).toBeNull();
    expect(weekAgo(grace, 1)).toBe('2026-12-07');
    const open = await readWeek(store, () => store, 0, weekEnd(WEEK) + GRACE_MS);
    expect(open.board).toMatchObject({ week: '2026-12-21', closed: false, of: 1 });
    expect(open.last?.winner).toBe(handleOf(ids[0]));
  });
});

describe('what one innings did to a week (the end card, R8)', () => {
  it('a first innings: its points and the finish, the four other places empty', () => {
    const { gain } = gainOf(emptyWeek(WEEK), entry(82, on(0)));
    expect(gain).toMatchObject({ points: 40, kept: true, replaced: null, finish: 2, best: 0, gained: 42, five: [40], fresh: 0, reason: null, beat: null });
  });
  it('a new best adds its +25 once', () => {
    const { gain } = gainOf(emptyWeek(WEEK), entry(181, on(0), 'classic', true));
    expect(gain.best).toBe(BEST_BONUS);
    expect(gain.gained).toBe(100 + 2 + 25);
  });
  it('a full five: a better innings takes the weakest one’s place, and the figure is the net', () => {
    const held = fold([entry(160, on(0)), entry(140, on(1)), entry(140, on(2)), entry(120, on(3)), entry(100, on(4))]);
    const { gain } = gainOf(held, entry(142, on(5)));
    expect(gain.kept).toBe(true);
    expect(gain.replaced).toBe(55);
    expect(gain.gained).toBe(85 - 55 + 2);
    expect(gain.five).toEqual([100, 85, 85, 85, 70]);
    expect(gain.fresh).toBe(3);
  });
  it('not one of the day’s best two: +2 alone, and the runs that would have counted', () => {
    const held = fold([entry(140, on(2, 1)), entry(100, on(2, 2))]);
    const { gain } = gainOf(held, entry(110, on(2, 3)));
    expect(gain).toMatchObject({ kept: false, reason: 'day', gained: 2, beat: 120 });
  });
  it('a better third innings of the day pushes the day’s weaker one out', () => {
    const held = fold([entry(140, on(2, 1)), entry(100, on(2, 2))]);
    const { gain } = gainOf(held, entry(125, on(2, 3)));
    expect(gain).toMatchObject({ kept: true, replaced: 55, gained: 70 - 55 + 2 });
  });
  it('not one of the week’s best five', () => {
    const held = fold([160, 160, 160, 140, 140].map((t, i) => entry(t, on(i))));
    const { gain } = gainOf(held, entry(96, on(5)));
    expect(gain).toMatchObject({ kept: false, reason: 'week', gained: 2, beat: 160 });
    expect(gain.fresh).toBe(-1);
  });
  it('nothing beats a full hundred: no runs are named', () => {
    const held = fold([0, 1, 2, 3, 4].map(i => entry(170, on(i))));
    expect(gainOf(held, entry(170, on(5))).gain.beat).toBeNull();
  });
  it('the fewest runs worth more than a bar, ties going to the innings first', () => {
    expect(runsOver('classic', 55)).toBe(120);
    expect(runsOver('marathon', 0)).toBe(100);
    expect(runsOver('super10', 100)).toBeNull();
  });
  it('the store answers the parts with the place before', async () => {
    const store = memoryWeek();
    const a = await recordWeekInnings(store, { playerId: ids[0], mode: 'classic', total: 120, career: { innings: 20, highest: 200 }, name: 'Kabir', avatar: 1, now: on(0) });
    const b = await recordWeekInnings(store, { playerId: ids[1], mode: 'classic', total: 82, career: { innings: 20, highest: 200 }, name: 'Riya', avatar: 2, now: on(0, 1) });
    expect(a?.was).toBeNull();
    expect(b?.place).toBe(2);
    const c = await recordWeekInnings(store, { playerId: ids[1], mode: 'classic', total: 160, career: { innings: 21, highest: 200 }, name: 'Riya', avatar: 2, now: on(1) });
    expect(c).toMatchObject({ was: 2, place: 1, runs: 160 });
    expect(c?.gain.gained).toBe(102);
    const standing = await readWeekStanding(store, WEEK, ids[1], on(1, 1));
    expect(standing?.today.map(k => k.total)).toEqual([160]);
  });
});
