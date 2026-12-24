import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GAME } from '../src/config/gameplay';
import { SURVIVE } from '../src/config/survive';
import { CLASSIC_PLAN, DeliveryGenerator, MARATHON_PLAN, SUPER10_PLAN } from '../src/game/DeliveryGenerator';
import { SeededRandom } from '../src/game/SeededRandom';
import { handleOf } from '../src/game/handle';
import { GRACE_MS, cleanWeek, weekEnd, weekStart, type WeekMode } from '../src/game/week-race';
import { InningsStart, START_RETRY_MS } from '../src/game/week-start';
import { endWeekView, weekScreenView } from '../src/game/week-view';
import { BALL_FLOOR_MS, START_LIMIT, answerWeek, isHeld, memoryStarts, openStart, takeWeekInnings, type StartStore } from '../src/server/week-guard';
import { memoryWeek, readWeek, readWeekBoard, readWeekStanding, recordWeekInnings, settleWeek, voidWeek, type WeekPost } from '../src/server/week-store';

const WEEK = '2026-12-14';
const DAY = 86_400_000;
const NOON = weekStart(WEEK) + 12 * 3_600_000;
const ids = ['a', 'b', 'c', 'd', 'e'].map(l => `mfabc123-${l.repeat(16)}`);

const open = (starts: StartStore, i: number, mode: unknown, now: number, address = 'x') => openStart(starts, { playerId: ids[i], mode, address, now });
const take = (week: ReturnType<typeof memoryWeek>, starts: StartStore, i: number, now: number, extra: { mode?: string; total?: number; balls?: number } = {}, pace = 1) =>
  takeWeekInnings(week, starts, {
    playerId: ids[i], mode: 'classic', total: 160, balls: 30, career: { innings: 30, highest: 170 }, name: `P${'abcde'[i]}`, avatar: 1, now, ...extra,
  }, pace);

describe('an innings the store saw start', () => {
  it('is worth its points, and how long it took is kept but never told', async () => {
    const week = memoryWeek(), starts = memoryStarts();
    expect(await open(starts, 0, 'classic', NOON)).toEqual({ ok: true });
    const post = await take(week, starts, 0, NOON + 150_000) as WeekPost;
    expect(post).toMatchObject({ points: 100, total: 102, place: 1 });
    expect(cleanWeek(await week.read(WEEK, ids[0]), WEEK).kept[0]).toMatchObject({ took: 150_000, balls: 30 });
    const standing = await readWeekStanding(week, WEEK, ids[0], NOON);
    expect(JSON.stringify([standing, await readWeekBoard(week, WEEK, NOON)])).not.toContain('took');
  });

  it('is turned away without a start, and nothing in the week moves', async () => {
    const week = memoryWeek(), starts = memoryStarts();
    const post = await take(week, starts, 0, NOON);
    expect(post).toEqual({ held: 'unseen', mode: 'classic', runs: 160 });
    expect(isHeld(post!)).toBe(true);
    expect(await week.read(WEEK, ids[0])).toBeNull();
    expect(await week.count(WEEK)).toBe(0);
  });

  it('uses a start once, and one in another mode or another player\'s is no use', async () => {
    const week = memoryWeek(), starts = memoryStarts();
    await open(starts, 0, 'classic', NOON);
    expect(await take(week, starts, 1, NOON + 200_000)).toMatchObject({ held: 'unseen' });
    expect(await take(week, starts, 0, NOON + 200_000, { mode: 'super10', balls: 60 })).toMatchObject({ held: 'unseen' });
    expect(await take(week, starts, 0, NOON + 200_000)).toMatchObject({ points: 100 });
    expect(await take(week, starts, 0, NOON + 400_000)).toMatchObject({ held: 'unseen' });
  });

  it('is turned away when it is over sooner than its balls could be bowled', async () => {
    const week = memoryWeek(), starts = memoryStarts();
    await open(starts, 0, 'classic', NOON);
    expect(await take(week, starts, 0, NOON + 30 * BALL_FLOOR_MS.classic - 1)).toMatchObject({ held: 'quick' });
    await open(starts, 0, 'classic', NOON);
    expect(await take(week, starts, 0, NOON + 30 * BALL_FLOOR_MS.classic)).toMatchObject({ points: 100 });
  });

  it('starts again with the innings: a restart is timed from itself', async () => {
    const week = memoryWeek(), starts = memoryStarts();
    await open(starts, 0, 'classic', NOON);
    await open(starts, 0, 'classic', NOON + 100_000);
    expect(await take(week, starts, 0, NOON + 130_000)).toMatchObject({ held: 'quick' });
  });

  it('keeps an innings in one mode open while another is batted', async () => {
    const week = memoryWeek(), starts = memoryStarts();
    await open(starts, 0, 'marathon', NOON);
    await open(starts, 0, 'classic', NOON + 60_000);
    expect(await take(week, starts, 0, NOON + 300_000)).toMatchObject({ points: 100 });
    expect(await take(week, starts, 0, NOON + 3_600_000, { mode: 'marathon', balls: 200, total: 410 })).toMatchObject({ points: 100 });
  });

  it('is asked only of the race\'s modes, players and a fair number an address', async () => {
    const starts = memoryStarts();
    expect(await takeWeekInnings(memoryWeek(), starts, { playerId: ids[0], mode: 'survive', total: 40, balls: 60, career: { innings: 1, highest: 40 }, name: 'P', avatar: 1, now: NOON })).toBeNull();
    expect(await open(starts, 0, 'survive', NOON)).toMatchObject({ status: 400 });
    expect(await openStart(starts, { playerId: 'nope', mode: 'classic', address: 'x', now: NOON })).toMatchObject({ status: 400 });
    for (let i = 0; i < START_LIMIT; i++) await open(starts, 0, 'classic', NOON, 'busy');
    expect(await open(starts, 0, 'classic', NOON, 'busy')).toMatchObject({ status: 429 });
  });
});

describe('an innings sent twice, its answer lost on the way', () => {
  const input = (now: number) => ({ playerId: ids[0], mode: 'classic', total: 160, balls: 30, career: { innings: 30, highest: 170 }, name: 'Pa', avatar: 1, now });
  it('is told the same thing again, and adds nothing', async () => {
    const week = memoryWeek(), starts = memoryStarts();
    await open(starts, 0, 'classic', NOON);
    const first = await answerWeek(week, starts, true, 'nonce-one', input(NOON + 150_000));
    expect(first).toMatchObject({ points: 100, total: 102, place: 1 });
    // The next innings has begun by the time the repeat lands: its start is left alone.
    await open(starts, 0, 'classic', NOON + 158_000);
    expect(await answerWeek(week, starts, false, 'nonce-one', input(NOON + 160_000))).toEqual(first);
    expect(cleanWeek(await week.read(WEEK, ids[0]), WEEK).kept).toHaveLength(1);
    expect(await starts.take(ids[0], 'classic')).toBe(NOON + 158_000);
  });
  it('and one the week turned away is told so again', async () => {
    const week = memoryWeek(), starts = memoryStarts();
    const first = await answerWeek(week, starts, true, 'nonce-two', input(NOON));
    expect(first).toMatchObject({ held: 'unseen' });
    expect(await answerWeek(week, starts, false, 'nonce-two', input(NOON))).toEqual(first);
  });
  it('but an innings the career did not take is told nothing', async () => {
    const week = memoryWeek(), starts = memoryStarts();
    await open(starts, 0, 'classic', NOON);
    await answerWeek(week, starts, true, 'nonce-one', input(NOON + 150_000));
    expect(await answerWeek(week, starts, false, 'nonce-other', input(NOON + 155_000))).toBeNull();
  });
  it('and an answer that could not be kept is still given', async () => {
    const week = memoryWeek(), starts = memoryStarts();
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    week.remember = async () => { throw new Error('out of reach'); };
    await open(starts, 0, 'classic', NOON);
    expect(await answerWeek(week, starts, true, 'nonce-one', input(NOON + 150_000))).toMatchObject({ points: 100 });
  });
});

describe('the floor', () => {
  /** The least a ball can take by the game's own clock: the walk back, the run-up, the quickest over-after-over of flights, the shortest stroke and the call. */
  const least = (mode: WeekMode) => {
    const [plan, balls] = mode === 'classic' ? [CLASSIC_PLAN, 30] as const : mode === 'super10' ? [SUPER10_PLAN, 60] as const : [MARATHON_PLAN, 120] as const;
    let flight = Infinity;
    for (let seed = 1; seed <= 60; seed++) {
      const generator = new DeliveryGenerator(new SeededRandom(seed), plan);
      let sum = 0;
      for (let i = 0; i < balls; i++) sum += generator.next(0).durationMs;
      flight = Math.min(flight, sum / balls);
    }
    const [ready, result] = mode === 'marathon' ? [SURVIVE.readyMs, SURVIVE.resultMs] : [GAME.readyMs, GAME.resultMs];
    return ready + GAME.runupMs + flight + GAME.hitAnimationMs * .7 + result;
  };
  for (const mode of ['classic', 'super10', 'marathon'] as const) {
    it(`is well under the quickest a ball can be bowled in the ${mode}, so a start that landed late still counts`, () => {
      expect(BALL_FLOOR_MS[mode]).toBeLessThan(least(mode) * .75);
      expect(BALL_FLOOR_MS[mode]).toBeGreaterThan(least(mode) * .5);
    });
  }
});

describe('the browser telling the store', () => {
  beforeEach(() => { vi.useFakeTimers(); });
  afterEach(() => { vi.useRealTimers(); });

  it('tries again until it gets through, and then not again', async () => {
    const answers = ['again', 'again', 'told'] as const;
    let sent = 0;
    const start = new InningsStart(async () => answers[sent++]);
    start.begin(ids[0], 'classic');
    await vi.advanceTimersByTimeAsync(0);
    expect(sent).toBe(1);
    await vi.advanceTimersByTimeAsync(START_RETRY_MS[0]);
    expect(sent).toBe(2);
    await vi.advanceTimersByTimeAsync(START_RETRY_MS[1]);
    expect(sent).toBe(3);
    await vi.advanceTimersByTimeAsync(600_000);
    expect(sent).toBe(3);
  });

  it('stops with the innings, and a refusal is not argued with', async () => {
    let sent = 0;
    const start = new InningsStart(async () => { sent++; return 'again'; });
    start.begin(ids[0], 'classic');
    await vi.advanceTimersByTimeAsync(0);
    start.stop();
    await vi.advanceTimersByTimeAsync(600_000);
    expect(sent).toBe(1);
    let refused = 0;
    new InningsStart(async () => { refused++; return 'refused'; }).begin(ids[0], 'classic');
    await vi.advanceTimersByTimeAsync(600_000);
    expect(refused).toBe(1);
  });
});

describe('the end card, where the week did not take it', () => {
  it('says so, with nothing added, for a guest as for anybody', () => {
    for (const guest of [false, true]) {
      const view = endWeekView({ post: { held: 'unseen', mode: 'classic', runs: 82 }, sending: false, guest, now: NOON })!;
      expect(view).toMatchObject({ state: 'held', big: '+0', place: null, note: 'The board missed the start of this innings' });
      expect(view.lines).toEqual([{ label: '82 runs = 40', value: 'not counted', quiet: true }]);
    }
  });
});

describe('a player taken off a week', () => {
  const bat = (store: ReturnType<typeof memoryWeek>, i: number, total: number, at: number) =>
    recordWeekInnings(store, { playerId: ids[i], mode: 'classic', total, career: { innings: 30, highest: 300 }, name: `P${'abcde'[i]}`, avatar: 1, now: at });
  /** Five players over three days, first to last. */
  const filled = async () => {
    const store = memoryWeek();
    for (let i = 0; i < 5; i++) for (let d = 0; d < 3; d++) await bat(store, i, 160 - i * 20, NOON + d * DAY + i);
    return store;
  };
  const after = weekEnd(WEEK) + GRACE_MS;

  it('goes off a week still on, and batting on does not bring them back', async () => {
    const store = await filled();
    expect(await voidWeek(store, WEEK, ids[0], NOON)).toMatchObject({ crown: false, podium: false });
    expect(await store.count(WEEK)).toBe(4);
    const post = await bat(store, 0, 180, NOON + 4 * DAY);
    expect(post).toMatchObject({ place: null, of: null });
    expect((await readWeekBoard(store, WEEK, NOON)).rows[0].handle).toBe(handleOf(ids[1]));
    expect((await settleWeek(store, WEEK, after))!.winner).toBe(handleOf(ids[1]));
    expect(await voidWeek(store, WEEK, ids[0], NOON)).toBeNull();
  });

  it('loses the crown, which goes to nobody, and the places move up', async () => {
    const store = await filled();
    await settleWeek(store, WEEK, after);
    expect(await voidWeek(store, WEEK, ids[0], after)).toMatchObject({ crown: true, podium: true });
    const { result, board } = await readWeek(store, () => store, 1, after + 1000);
    expect(result).toMatchObject({ winner: null, name: '', points: 0, reason: 'void', ranked: 4 });
    expect(result!.podium.map(p => p.handle)).toEqual([1, 2, 3].map(i => handleOf(ids[i])));
    expect(board.rows).toHaveLength(4);
    const counts = async (i: number) => { const s = await readWeekStanding(store, WEEK, ids[i], after); return [s!.crowns, s!.top3]; };
    expect(await Promise.all([0, 1, 2, 3, 4].map(counts))).toEqual([[0, 0], [0, 1], [0, 1], [0, 1], [0, 0]]);
    // Settled already, so a later read does not crown the next one.
    expect((await settleWeek(store, WEEK, after + DAY))!.winner).toBeNull();
    const screen = weekScreenView({ answer: { board, result, last: null }, results: { 1: result }, standing: null, you: null, play: null, ago: 1, state: 'ready', now: after + 1000 });
    expect(JSON.stringify(screen)).toContain('The crown was taken back.');
  });

  it('off the podium under a Slogger who stands, the Slogger keeps the crown', async () => {
    const store = await filled();
    await settleWeek(store, WEEK, after);
    expect(await voidWeek(store, WEEK, ids[2], after)).toMatchObject({ crown: false, podium: true });
    const result = await store.result(WEEK);
    expect(result!.winner).toBe(handleOf(ids[0]));
    expect(result!.podium.map(p => p.handle)).toEqual([0, 1, 3].map(i => handleOf(ids[i])));
    expect(await readWeekStanding(store, WEEK, ids[2], after)).toMatchObject({ top3: 0 });
    expect(await readWeekStanding(store, WEEK, ids[0], after)).toMatchObject({ crowns: 1, top3: 1 });
  });

  it('with nothing in the week there is nothing to take', async () => {
    expect(await voidWeek(memoryWeek(), WEEK, ids[0], NOON)).toBeNull();
  });
});
