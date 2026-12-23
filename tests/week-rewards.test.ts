import { beforeEach, describe, expect, it, vi } from 'vitest';
import { emptyBlast, emptyMarathon, emptySuper10, emptySurvive } from '../src/game/career';
import { ALL_BATS, ALL_OUTFITS, BATS, OUTFITS, batOwned, earned, outfitOwned, shirtsClash, weeklySteps, type DressingRecord } from '../src/game/dressing';
import { WEEKLY_BAT_IDS, WEEKLY_OUTFIT_IDS } from '../src/game/dressing-ids';
import { GLOVES, gloveOf, guardWith } from '../src/entities/gloves';
import { WEEKLY_PATTERNS } from '../src/entities/weeklyPrint';
import { WEEKLY_KITS } from '../src/game/weekly-shelf';
import { NO_WEEKS, REWARDS, daysToNext, nextWeekly, rewardLine, rewardOf, rewardText, rewardsBy, type WeekCounts } from '../src/game/week-rewards';
import { heldRewards, noteRewards } from '../src/game/week-rewards-store';
import { DAY_MS, GRACE_MS, cleanMeta, weekEnd, weekStart } from '../src/game/week-race';
import { memoryWeek, readWeekStanding, recordWeekInnings, settleWeek, voidWeek } from '../src/server/week-store';
import { footMarkup, shelfMarkup, type DressingView } from '../src/ui/DressingRoom';
import { lockerMarkup, stateOf, stumpsMarkup } from '../src/ui/WeeklyLocker';
import { unlockWords } from '../src/ui/Unlock';

const counts = (patch: Partial<WeekCounts> = {}): WeekCounts => ({ ...NO_WEEKS, ...patch });
const record = (weekly?: Partial<WeekCounts>): DressingRecord => ({
  careers: { classic: emptyBlast(), survive: emptySurvive(), marathon: emptyMarathon(), super10: emptySuper10() },
  rivals: { won: 0, beaten: 0 }, launch: { classic: 0, survive: 0, marathon: 0, super10: 0 }, welcomed: true, weekly: weekly && counts(weekly),
});
const owned = (r: DressingRecord) => [...WEEKLY_BAT_IDS.filter(id => batOwned(id, r)), ...WEEKLY_OUTFIT_IDS.filter(id => outfitOwned(id, r))].sort();

describe('the ladder', () => {
  it('has each of the forty-one once, on the shelf it belongs to, with a look of its own', () => {
    expect(REWARDS.map(one => one.id).sort()).toEqual([...WEEKLY_BAT_IDS, ...WEEKLY_OUTFIT_IDS].sort());
    for (const one of REWARDS) expect((one.shelf === 'bat' ? ALL_BATS : ALL_OUTFITS).some(item => item.id === one.id), one.id).toBe(true);
    for (const kit of WEEKLY_KITS) {
      expect(kit.print?.weekly || kit.print?.heritage, kit.id).toBeTruthy();
      if (typeof kit.gloves === 'string') expect(GLOVES.some(g => g.id === kit.gloves), kit.id).toBe(true);
      if (kit.print?.weekly) expect(WEEKLY_PATTERNS).toContain(kit.print.weekly.pattern);
    }
  });

  it('brings one a week for ten weeks, then one every second week, to the forty-second', () => {
    expect(rewardsBy('weeks').map(one => one.of)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30, 32, 34, 36, 38, 40, 42]);
    expect(rewardsBy('top3').map(one => one.of)).toEqual([1, 2, 3, 5, 7, 9, 12, 15, 20]);
    expect(rewardsBy('crowns').map(one => one.id)).toEqual(['supernova', 'aura', 'prism', 'rambla', 'miami', 'majesty']);
  });

  it('leaves the career shelves as they were', () => {
    expect([...OUTFITS, ...BATS].some(one => rewardOf(one.id))).toBe(false);
    expect(owned(record())).toEqual([]);
    expect(earned(record({ weeks: 2 })).bats).toEqual(expect.arrayContaining(['laced', 'panther']));
  });

  it('says what each takes and what earned it', () => {
    expect(rewardText(rewardOf('laced')!)).toBe('Bat 3 days a week');
    expect(rewardText(rewardOf('phoenix')!)).toBe('Bat 3 days a week, 7 times');
    expect(rewardText(rewardOf('cyclone')!)).toBe('Finish a week in the top 3, 3 times');
    expect(rewardLine(rewardOf('laced')!)).toBe('1 week batted');
    expect(rewardLine(rewardOf('ghost')!)).toBe('2 top 3 finishes');
  });

  it('counts the days to the next only while this week can bring it', () => {
    expect(nextWeekly(counts({ weeks: 6 }))!.id).toBe('phoenix');
    expect(daysToNext(counts({ weeks: 6, days: 2 }))).toBe(1);
    // This week is in already, or the next is two weeks off.
    expect(daysToNext(counts({ weeks: 6, days: 3 }))).toBeNull();
    expect(daysToNext(counts({ weeks: 10, days: 2 }))).toBeNull();
    expect(nextWeekly(counts({ weeks: 42 }))).toBeNull();
  });
});

describe('the champion\'s six', () => {
  it('are all the reigning Slogger\'s to wear, one kept a win, and only the kept counted as earned', () => {
    const reigning = record({ crowns: 1, top3: 1, champion: true });
    expect(owned(reigning)).toEqual(['aura', 'glitch', 'majesty', 'miami', 'prism', 'rambla', 'supernova']);
    expect(earned(reigning).bats).toContain('supernova');
    expect(earned(reigning).bats).not.toContain('aura');
    expect(earned(reigning).outfits).not.toContain('miami');
    // Their week over: only what was kept.
    expect(owned(record({ crowns: 1, top3: 1 }))).toEqual(['glitch', 'supernova']);
    expect(owned(record({ crowns: 6 })).length).toBe(6);
  });

  it('say the week that lends one and the weeks that keep it', () => {
    expect(weeklySteps('miami', record({ crowns: 1, champion: true }))).toEqual([
      { text: 'Win a week, wear it for 7 days', now: 1, of: 1 }, { text: 'Win 5 weeks, keep it', now: 1, of: 5 },
    ]);
    expect(weeklySteps('supernova', record())).toEqual([{ text: 'Win a week', now: 0, of: 1 }]);
  });
});

describe('the store\'s count of weeks', () => {
  const WEEK = '2026-12-14', id = 'abcd01-abcdefghijkl1';
  const on = (day: number, hour = 12) => weekStart(WEEK) + day * DAY_MS + hour * 3_600_000;
  const bat = (store: ReturnType<typeof memoryWeek>, at: number, playerId = id, total = 100) =>
    recordWeekInnings(store, { playerId, mode: 'classic', total, career: { innings: 30, highest: 300 }, name: 'Rahul', avatar: 1, now: at });

  it('counts a week on its third day, once, and says so on that innings', async () => {
    const store = memoryWeek();
    expect((await bat(store, on(0)))!.rewards).toMatchObject({ weeks: 0, days: 1, week: WEEK });
    expect((await bat(store, on(0, 20)))!.rewards!.weeks).toBe(0);
    expect((await bat(store, on(2)))!.rewards!.weeks).toBe(0);
    expect((await bat(store, on(4)))!.rewards).toMatchObject({ weeks: 1, days: 3 });
    expect((await bat(store, on(5)))!.rewards!.weeks).toBe(1);
    // A week of two days costs nothing, and the next full one is the second.
    for (const day of [7, 8]) await bat(store, on(day));
    for (const day of [21, 22, 23]) await bat(store, on(day));
    expect((await readWeekStanding(store, WEEK, id, on(23)))!.rewards!.weeks).toBe(2);
  });

  it('keeps the count through the week\'s settling, and says who reigns and until when', async () => {
    const store = memoryWeek(), ids = [1, 2, 3].map(n => `abcd0${n}-abcdefghijkl${n}`);
    for (const [i, one] of ids.entries()) for (const day of [0, 1, 2]) await bat(store, on(day, i + 1), one, 160 - i * 20);
    const monday = weekEnd(WEEK) + GRACE_MS;
    await settleWeek(store, WEEK, monday);
    const first = (await readWeekStanding(store, '2026-12-21', ids[0], monday))!.rewards!;
    expect(first).toMatchObject({ weeks: 1, top3: 1, crowns: 1, days: 0, until: weekEnd('2026-12-21') + GRACE_MS });
    // The same whichever week is asked for, and nobody else reigns.
    expect((await readWeekStanding(store, WEEK, ids[0], monday))!.rewards!.until).toBe(first.until);
    expect((await readWeekStanding(store, '2026-12-21', ids[1], monday))!.rewards).toMatchObject({ weeks: 1, top3: 1, crowns: 0, until: 0 });
  });

  it('takes a voided week off the count, and none that never counted', async () => {
    const store = memoryWeek();
    for (const day of [0, 1, 2]) await bat(store, on(day));
    await voidWeek(store, WEEK, id, on(3));
    expect((await readWeekStanding(store, WEEK, id, on(3)))!.rewards!.weeks).toBe(0);
    expect((await bat(store, on(4)))!.rewards!.weeks).toBe(0);
  });

  it('reads a record from before the count as none', () => {
    expect(cleanMeta({ since: 1, crowns: 2, top3: 3 }, 5)).toMatchObject({ weeks: 0, stamped: '', crowns: 2 });
  });
});

describe('the browser\'s copy', () => {
  const now = weekStart('2026-12-21') + DAY_MS;
  beforeEach(() => {
    const held = new Map<string, string>();
    vi.stubGlobal('localStorage', { getItem: (k: string) => held.get(k) ?? null, setItem: (k: string, v: string) => void held.set(k, v) });
  });
  const news = { weeks: 6, top3: 1, crowns: 1, days: 2, week: '2026-12-21', until: now + 1000 };

  it('is one player\'s, and lets the reign and the days go when their time is up', () => {
    expect(noteRewards('me', news)).toBe(true);
    expect(noteRewards('me', news)).toBe(false);
    expect(heldRewards('me', now)).toEqual({ weeks: 6, top3: 1, crowns: 1, champion: true, days: 2 });
    expect(heldRewards('me', now + 7 * DAY_MS)).toEqual({ weeks: 6, top3: 1, crowns: 1, champion: false, days: 0 });
    expect(heldRewards('them', now)).toEqual(NO_WEEKS);
    expect(heldRewards(null, now)).toEqual(NO_WEEKS);
  });

  it('keeps the reign through an innings, whose answer says nothing of it', () => {
    noteRewards('me', news);
    noteRewards('me', { weeks: 7, top3: 1, crowns: 1, days: 3, week: '2026-12-21' });
    expect(heldRewards('me', now)).toMatchObject({ weeks: 7, champion: true, days: 3 });
  });
});

describe('the WEEKLY tab', () => {
  const view = (weekly: Partial<WeekCounts>, patch: Partial<DressingView> = {}): DressingView => ({
    shelf: 'weekly', kit: 'home', bat: 'plain', guard: 'sterling', wearing: 'home', holding: 'plain', wearingGuard: 'sterling', wearingSuper10: null, super10: false, weekly: true, pictures: {}, record: record(weekly), ...patch,
  });

  it('opens on the next one, with the weeks done and this week\'s days as stumps', () => {
    const next = view({ weeks: 6, days: 2 });
    expect(shelfMarkup(next)).toMatch(/is-picked[^>]*data-id="phoenix"/);
    expect(shelfMarkup(next).match(/class="dr-item[ "]/g)).toHaveLength(26);
    const foot = footMarkup(next);
    expect(foot).toContain('Bat 3 days a week, 7 times');
    expect(foot).toContain('2 of 3 days batted this week');
    expect(foot).toContain('>PLAY<');
    // One further on says how many more weeks.
    expect(footMarkup(view({ weeks: 6, days: 2 }, { reward: 'fullthrottle' }))).toContain('3 to go');
  });

  it('puts one won on its shelf too, ahead of what is locked, with EQUIP IT for a bat', () => {
    const shelf = shelfMarkup(view({ weeks: 4 }, { shelf: 'bat' }));
    expect([...shelf.matchAll(/data-id="(\w+)"/g)].map(m => m[1]).slice(0, 6)).toEqual(['plain', 'boom', 'laced', 'panther', 'undisputed', 'rage']);
    expect(shelf).toMatch(/data-id="laced"[^>]*aria-label="Laced"/);
    const foot = footMarkup(view({ weeks: 6, days: 2 }, { reward: 'laced' }));
    expect(foot).toContain('1 week batted');
    expect(foot).toContain('EQUIP IT');
    expect(foot).toContain('Bat 1 more day');
    expect(footMarkup(view({ weeks: 6 }, { reward: 'laced', holding: 'laced' }))).toContain('IN HAND');
  });

  it('says a champion\'s piece is theirs till Monday, or what would bring it', () => {
    const lent = footMarkup(view({ crowns: 1, top3: 1, champion: true }, { reward: 'miami' }));
    expect(lent).toContain('Till Monday');
    expect(lent).toContain('WEAR IT');
    expect(lent).toContain('1<span>/5</span>');
    const locked = footMarkup(view({}, { reward: 'miami' }));
    expect(locked).toContain('Champion');
    expect(locked).not.toContain('Till Monday');
    expect(locked).toContain('PLAY');
    // Kept for good, it is earned like any other, reigning or not.
    expect(footMarkup(view({ crowns: 5 }, { reward: 'miami' }))).toContain('5 weeks won');
  });

  it('opens on the champion\'s six in their week, at the next to keep', () => {
    const shelf = shelfMarkup(view({ weeks: 6, crowns: 1, champion: true }));
    expect(shelf).toMatch(/is-picked[^>]*data-id="aura"/);
    expect(shelf.match(/class="dr-item[ "]/g)).toHaveLength(6);
    expect(shelfMarkup(view({ weeks: 6, crowns: 1 }))).toMatch(/is-picked[^>]*data-id="phoenix"/);
    expect(shelfMarkup(view({ crowns: 8, champion: true }))).toMatch(/is-picked[^>]*data-id="majesty"/);
  });

  it('lays all forty-one out, the champion\'s first in their week', () => {
    const page = lockerMarkup(record({ weeks: 6, days: 2 }));
    expect(new Set([...page.matchAll(/data-id="(\w+)"/g)].map(m => m[1])).size).toBe(41);
    expect(page.indexOf('Weeks batted')).toBeLessThan(page.indexOf('Champion’s locker'));
    const reigning = lockerMarkup(record({ crowns: 1, champion: true }));
    expect(reigning.indexOf('Champion’s locker')).toBeLessThan(reigning.indexOf('Weeks batted'));
    expect(stateOf(rewardOf('miami')!, record({ crowns: 1, champion: true }))).toBe('lent');
    expect(stateOf(rewardOf('supernova')!, record({ crowns: 1, champion: true }))).toBe('kept');
  });

  it('stands a stump a day, and the bails only on three', () => {
    expect(stumpsMarkup(2)).not.toContain('wl-bails');
    expect(stumpsMarkup(3)).toContain('wl-bails');
  });
});

describe('an unlock', () => {
  const bat = ALL_BATS.find(b => b.id === 'phoenix')!, home = ALL_OUTFITS[0], prism = ALL_OUTFITS.find(o => o.id === 'prism')!;
  it('is EQUIP IT for a bat, and says the weeks that brought it', () => {
    expect(unlockWords({ moment: { kind: 'bat', bat } })).toMatchObject({ key: 'EQUIP IT', line: '7 weeks batted' });
  });
  it('opens the Champion\'s Locker with the piece just kept named', () => {
    const moment = { kind: 'kit' as const, from: home, to: prism, bat };
    expect(unlockWords({ moment, locker: { kept: 1, bat: 'supernova' } })).toMatchObject({ eyebrow: 'Slogger of the week', key: 'SUIT UP', line: 'Supernova is yours. All six till Monday.' });
    expect(unlockWords({ moment, locker: { kept: 7, bat: 'supernova' } }).line).toBe('All six are yours.');
  });
});

describe('the gloves a kit comes with', () => {
  it('stand in for the free guard and give way to one picked', () => {
    const miami = ALL_OUTFITS.find(o => o.id === 'miami')!, rambla = ALL_OUTFITS.find(o => o.id === 'rambla')!;
    expect(guardWith(miami, gloveOf('sterling')).pads.body).toBe('#111D49');
    expect(guardWith(rambla, gloveOf('sterling')).id).toBe('midnight');
    expect(guardWith(miami, gloveOf('volt')).id).toBe('volt');
    expect(guardWith(ALL_OUTFITS[0], gloveOf('sterling')).id).toBe('sterling');
  });
});

describe('the side in the field', () => {
  it('is never in a shirt that could be taken for his, and always has several to draw from', () => {
    const shirt = (id: string) => ALL_OUTFITS.find(o => o.id === id)!.shirt;
    for (const red of ['redline', 'vendetta', 'oktober', 'gunpowder', 'metal', 'solaris', 'devils']) expect(shirtsClash(shirt(red), shirt('crimson')), red).toBe(true);
    expect(shirtsClash(shirt('emerald'), shirt('forest'))).toBe(true);
    expect(shirtsClash(shirt('blueblood'), shirt('electric'))).toBe(true);
    expect(shirtsClash(shirt('home'), shirt('crimson'))).toBe(false);
    const sides = OUTFITS.filter(o => !o.print && !o.limited);
    for (const his of ALL_OUTFITS) expect(sides.filter(o => o.id !== his.id && !shirtsClash(o.shirt, his.shirt)).length, his.id).toBeGreaterThanOrEqual(4);
  });
});
