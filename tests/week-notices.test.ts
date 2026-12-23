import { describe, expect, it } from 'vitest';
import { handleOf } from '../src/game/handle';
import { noticeGroups, noticesOf, unseenCount, weekNotices, type WeekNews } from '../src/game/notices';
import { DAY_MS, GRACE_MS, WEEK_MS, weekBefore, weekEnd, weekStart, type WeekResult } from '../src/game/week-race';
import { PASS_NOTED, memoryWeek, readWeekStanding, recordWeekInnings, voidWeek, type PlayerWeek } from '../src/server/week-store';
import { noticesBodyMarkup } from '../src/ui/Notices';

const WEEK = '2026-12-21', LAST = weekBefore(WEEK), HOUR = 3_600_000, ENDS = weekEnd(WEEK), START = weekStart(WEEK);
const zone = 'Asia/Kolkata', you = { handle: 'me', name: 'Mojo', avatar: 4 };
const line = (extra: Partial<PlayerWeek> = {}): PlayerWeek => ({
  week: WEEK, endsAt: ENDS, points: 269, innings: 257, finish: 12, best: 0, finished: 6, counted: [], today: [], days: 3, place: 3, of: 9, behind: 9,
  crown: { named: true, days: 3, career: true, can: true }, crowns: 0, top3: 0, passed: null, ...extra,
});
const settled = (winner: string | null): WeekResult => ({
  week: LAST, winner, name: winner === 'me' ? 'Mojo' : winner ? 'Riya' : '', avatar: 1, points: winner ? 454 : 0, days: 3, look: null, reason: winner ? null : 'few', podium: [], ranked: 12, crownable: 3, at: 0,
});
const rows = (extra: Partial<WeekNews>, now: number, last: WeekResult | null = null) => weekNotices({
  answer: { board: { week: WEEK, endsAt: ENDS, closed: false, rows: [], of: 9 }, result: null, last }, standing: null, last: null, you, zone, ...extra,
}, now);

describe('the week on Notifications: while it is on', () => {
  const evening = ENDS - 5 * HOUR;
  it('who went past them, once, with the place they are on', () => {
    const passed = { handle: 'hk', name: 'Kabir', avatar: 2, at: evening - 2 * HOUR };
    const [row, final, ...more] = rows({ standing: line({ passed }) }, evening).sort((a, b) => b.at - a.at);
    expect(more).toEqual([]);
    expect(final).toMatchObject({ title: 'Kabir surpassed you', sub: 'You’re #3 · 2h', kind: 'board', mode: 'week', key: { kind: 'play' }, face: { handle: 'hk' } });
    expect(row).toMatchObject({ title: 'Final hours: 9 pts to #2', sub: 'Ends 11:59 PM', key: { kind: 'play' }, at: ENDS - 6 * HOUR, week: { ago: 0, crown: true } });
  });
  it('the final hours only from 6 PM on Sunday, and only for a place that can still be won', () => {
    const titles = (standing: PlayerWeek | null, now: number) => rows({ standing }, now).map(one => one.title);
    expect(titles(line(), ENDS - 6 * HOUR - 1)).toEqual([]);
    expect(titles(line(), ENDS - 6 * HOUR)).toHaveLength(1);
    expect(titles(line({ behind: 0 }), evening)).toEqual(['Final hours: level with #2']);
    expect(titles(line({ behind: 1 }), evening)).toEqual(['Final hours: 1 pt to #2']);
    expect(titles(line({ place: 1, behind: null }), evening)).toEqual([]);
    expect(titles(line({ behind: 260 }), evening)).toEqual([]);
    expect(titles(line({ place: null, behind: null, points: 0 }), evening)).toEqual([]);
    expect(titles(null, evening)).toEqual([]);
    expect(titles(line(), ENDS)).toEqual([]);
    // Two hundreds in today already: only a finish or two is left to earn.
    const today = [1, 2].map(at => ({ mode: 'classic' as const, total: 180, points: 100, day: '2026-12-27', at }));
    expect(titles(line({ behind: 9, today, counted: today }), evening)).toEqual([]);
  });
});

describe('the week on Notifications: Monday', () => {
  const monday = START + HOUR;
  const last = (place: number, points: number, extra: Partial<PlayerWeek> = {}) => line({ week: LAST, endsAt: START, place, points, of: 12, ...extra });
  it('the result, over the new week', () => {
    const [over, fresh] = rows({ last: last(4, 248) }, monday, settled('hr'));
    expect(over).toMatchObject({ title: 'Riya is Slogger of the Week', sub: 'You finished #4', key: { kind: 'week', ago: 1 }, face: { handle: 'hr' }, week: { ago: 1, gold: false, crown: false } });
    expect(fresh).toMatchObject({ title: 'New week. All start on 0.', sub: '6d 23h left', key: { kind: 'play' }, week: { ago: 0, crown: true } });
    expect(noticesOf([], null, 'abcdef-abcdefghijkl', monday, null, { answer: null, standing: null, last: null, you })).toEqual([]);
  });
  it('the winner’s own is the gold one, and sends the picture', () => {
    const [over, fresh] = rows({ last: last(1, 454, { crowns: 2 }) }, monday, settled('me'));
    expect(over).toMatchObject({ title: 'You’re Slogger of the Week', sub: 'Your 2nd crown', key: { kind: 'share' }, face: you, week: { gold: true } });
    expect(fresh.title).toBe('New week. Keep your crown.');
    expect(rows({ last: last(1, 454, { crowns: 1 }) }, monday, settled('me'))[0].sub).toBe('Your first crown');
  });
  it('second and third have a picture too', () => {
    expect(rows({ last: last(2, 423) }, monday, settled('hr'))[0]).toMatchObject({ key: { kind: 'share' }, week: { gold: false } });
  });
  it('a week with no crown says so', () => {
    expect(rows({ last: last(4, 40) }, monday, settled(null))[0]).toMatchObject({ title: 'Nobody took the crown', week: { crown: true } });
  });
  it('a player who did not score last week gets the new week alone, on its first day, until they bat', () => {
    expect(rows({}, monday, settled('hr')).map(one => one.title)).toEqual(['New week. All start on 0.']);
    expect(rows({ last: last(4, 0) }, monday, settled('hr'))).toHaveLength(1);
    expect(rows({ standing: line({ points: 12 }) }, monday, settled('hr'))).toEqual([]);
    expect(rows({}, START + DAY_MS + GRACE_MS, settled('hr'))).toEqual([]);
    expect(rows({}, START + GRACE_MS - 1, settled('hr'))).toEqual([]);
  });
  it('goes under Board, newest first, and counts on the bell until it is looked at', () => {
    const news: WeekNews = { answer: { board: { week: WEEK, endsAt: ENDS, closed: false, rows: [], of: 0 }, result: null, last: settled('me') }, standing: null, last: last(1, 454, { crowns: 1 }), you, zone };
    const all = noticesOf([], null, 'abcdef-abcdefghijkl', monday, null, news);
    expect(noticeGroups(all, 'board', monday).map(group => [group.title, group.notices.map(one => one.title)])).toEqual([['TODAY', ['You’re Slogger of the Week', 'New week. Keep your crown.']]]);
    expect(noticeGroups(all, 'results', monday)).toEqual([]);
    expect(unseenCount(all, START)).toBe(2);
    expect(unseenCount(all, monday)).toBe(0);
    const html = noticesBodyMarkup({ notices: all, filter: 'board', seenAt: 0, you: { avatar: 4 }, now: monday });
    expect(html).toContain('is-gold');
    expect(html).toMatch(/SHARE<\/button>[\s\S]*nt-crown[\s\S]*PLAY<\/button>/);
    expect(html).toContain('Weekly Slogger');
  });
});

describe('who went past whom, in the store', () => {
  const ids = Array.from({ length: 30 }, (_, i) => `player${String(i).padStart(2, '0')}-abcdefghijkl`);
  const NOON = START + 12 * HOUR;
  const bat = (store: ReturnType<typeof memoryWeek>, i: number, total: number, at: number, name = `P${i}`) =>
    recordWeekInnings(store, { playerId: ids[i], mode: 'classic', total, career: { innings: 30, highest: 300 }, name, avatar: i % 5, now: at });
  const told = async (store: ReturnType<typeof memoryWeek>, i: number, at = NOON) => (await readWeekStanding(store, WEEK, ids[i], at))?.passed ?? null;

  it('tells the latest, by handle, and lets it go once they are passed back', async () => {
    const store = memoryWeek();
    await bat(store, 0, 82, NOON);
    expect(await told(store, 0)).toBeNull();
    await bat(store, 1, 110, NOON + 1);
    expect(await told(store, 0)).toEqual({ handle: handleOf(ids[1]), name: 'P1', avatar: 1, at: NOON + 1 });
    await bat(store, 2, 130, NOON + 2);
    expect((await told(store, 0))?.name).toBe('P2');
    expect((await told(store, 1))?.name).toBe('P2');
    expect(JSON.stringify(await readWeekStanding(store, WEEK, ids[0], NOON))).not.toContain(ids[2]);
    // Back over both of them.
    await bat(store, 0, 180, NOON + DAY_MS);
    expect(await told(store, 0, NOON + DAY_MS)).toBeNull();
    // Batting on in the same place passes nobody again.
    await bat(store, 0, 180, NOON + 2 * DAY_MS);
    expect((await told(store, 2, NOON + 2 * DAY_MS))?.at).toBe(NOON + DAY_MS);
  });
  it('and tells the player who did it whom, for the end card', async () => {
    const store = memoryWeek();
    expect((await bat(store, 0, 82, NOON))?.passed).toBeNull();
    for (let i = 1; i < 5; i++) await bat(store, i, 82 + i * 20, NOON + i);
    const post = await bat(store, 0, 180, NOON + DAY_MS);
    expect(post).toMatchObject({ place: 1, was: 5, passed: { count: 4 } });
    expect(post?.passed?.players[0]).toMatchObject({ handle: handleOf(ids[4]), name: 'P4' });
    expect(post?.passed?.players).toHaveLength(3);
    expect(JSON.stringify(post)).not.toMatch(/player\d/);
    expect((await bat(store, 0, 60, NOON + DAY_MS + 1))?.passed).toBeNull();
  });
  it('says nothing of a player off the board, of somebody taken off it, or of a week that is over', async () => {
    const store = memoryWeek();
    await bat(store, 0, 82, NOON);
    await bat(store, 1, 110, NOON, '');
    expect(await told(store, 0)).toBeNull();
    await bat(store, 2, 130, NOON);
    expect(await told(store, 1)).toBeNull();
    expect((await told(store, 0))?.name).toBe('P2');
    expect(await told(store, 0, START + WEEK_MS)).toBeNull();
    await voidWeek(store, WEEK, ids[2], NOON);
    expect(await told(store, 0)).toBeNull();
  });
  it('notes the nearest few only, and never costs the innings its points', async () => {
    const store = memoryWeek();
    for (let i = 0; i < 29; i++) await bat(store, i, 60, NOON + i);
    await bat(store, 29, 180, NOON + 100);
    const noted = await Promise.all(ids.slice(0, 29).map((_, i) => told(store, i)));
    expect(noted.filter(one => one?.name === 'P29')).toHaveLength(PASS_NOTED);
    store.notePass = async () => { throw new Error('out of reach'); };
    expect(await bat(store, 3, 180, NOON + 200)).toMatchObject({ gained: 102 });
  });
});
