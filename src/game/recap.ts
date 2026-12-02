import type { BlastTally, CareerMode, MarathonTally, Super10Tally, SurviveTally } from './career.js';
import { standingOf } from './survive-board.js';
import { FREE_BATS, FREE_OUTFITS, isBat, lookOf, type BatId, type GuardId, type OutfitId } from './dressing-ids.js';
import { SUPER10_KIT_IDS, type Super10KitId } from './super10-kits.js';

/** The cameras an innings can be watched through (`src/game/camera.ts`), as the recap takes them from what a browser sends. */
const CAMERA_IDS = ['classic', 'close', 'pro', 'dynamic', 'broadcast'] as const;
export type RecapCamera = typeof CAMERA_IDS[number];
/** The camera sent with an innings, or null for anything that is not one. */
export const cameraOf = (raw: unknown): RecapCamera | null => (CAMERA_IDS as readonly unknown[]).includes(raw) ? raw as RecapCamera : null;

/**
 * What an innings was played in, as the recap counts it: a Dressing Room kit,
 * bat and guard — or, in Super10, the team's kit he batted in, with the bat he
 * held. A team's kit has its own gloves and pads, so a Super10 innings counts
 * no guard.
 */
export interface InningsLook { kit: OutfitId | Super10KitId; bat: BatId; guard: GuardId | null }

/**
 * A look as sent with an innings, or null if it names anything that is not on
 * the shelves. Super10 takes only a team's kit and every other mode only the
 * Dressing Room's, so neither is ever counted against the other: a Super10
 * innings from a browser that still sent the room's kit counts no look at all.
 */
export function inningsLookOf(raw: unknown, mode: CareerMode): InningsLook | null {
  if (mode !== 'super10') return lookOf(raw);
  if (!raw || typeof raw !== 'object') return null;
  const { kit, bat } = raw as Record<string, unknown>;
  const team = typeof kit === 'string' && (SUPER10_KIT_IDS as readonly string[]).includes(kit);
  return team && isBat(bat) ? { kit: kit as Super10KitId, bat, guard: null } : null;
}

/**
 * A player's year, kept for the recap at the end of it.
 *
 * A career is a sum since the first innings and cannot say what happened in
 * one year, on which days, in which kit. So every innings counted toward a
 * career is also folded into the player's record for its year, and into the
 * year's totals for everybody: the figures a December recap tells — innings,
 * runs, best and milestones a mode, the kit and the bat played in most, the
 * days and hours played, the date each piece of the Dressing Room was won —
 * and what the whole game did beside them.
 *
 * It is folded on the server, from the same innings the career takes and only
 * when the career takes it (`counted`), so a repeat is never counted twice and
 * nothing here can be asked for by a browser on its own. Dates are the
 * server's, read in India's time, where the game is played: a day is a day
 * there, and so is an hour.
 */

/** India's time, ahead of UTC by five and a half hours, with no summer time to follow. */
const ZONE_MS = 330 * 60_000;

/** What one mode added up to over the year. */
export interface RecapMode {
  innings: number;
  runs: number;
  balls: number;
  fours: number;
  sixes: number;
  /** The most runs in one innings: one batter's in the Blast and Survival, the side's in a Marathon. */
  best: number;
  /** Batters' scores of fifty to ninety-nine, and of a hundred or more. */
  fifties: number;
  hundreds: number;
  /** Test Survivals won; nought for the other two, which are not won. */
  wins: number;
}

export interface YearRecap {
  innings: number;
  /** When the year's first and last innings were counted. */
  first: number;
  last: number;
  modes: Partial<Record<CareerMode, RecapMode>>;
  /** Innings played in each kit and with each bat, by id. */
  kits: Record<string, number>;
  bats: Record<string, number>;
  /** The innings in each guard (gloves and pads); none in a record from before there were any to choose. */
  guard: Record<string, number>;
  /** Innings on each day (`MM-DD`) and in each hour (`0`–`23`), in India's time. */
  days: Record<string, number>;
  hours: Record<string, number>;
  /** When each piece of the Dressing Room was won, by its seen key (`kit:electric`). */
  unlocked: Record<string, number>;
  /**
   * The innings finished under each camera, and the runs made under it, by its
   * id: which cameras are batted in, and whether one scores differently. None in
   * a record from before the cameras, or for an innings that sent none.
   */
  cams: Record<string, number>;
  camRuns: Record<string, number>;
  /**
   * The runs made in each kit and with each bat, by id, beside `kits` and
   * `bats`. Kept from 23 November 2026, six weeks after the innings counts
   * began, so the 2026 recap does not read them: set against a whole season's
   * innings they would understate every kit. The 2027 recap has them from its
   * first innings. None in a record from before them.
   */
  kitRuns: Record<string, number>;
  batRuns: Record<string, number>;
  /**
   * Whether the year earned a recap, judged once and kept: written as the
   * first innings after the year's cutoff is counted (`RECAP_CUTOFFS`), from
   * the record as it stood before it, so nothing played after the cutoff ever
   * moves it. None until then, and none for a year with no cutoff.
   */
  earned?: boolean;
}

/**
 * The line a year has to cross to be made into a recap: five innings and fifty
 * runs, every mode added up. Under it the posters run on nothing (a runs poster
 * of 0 RUNS, a busiest day of one innings), so a player under it, a new one
 * included, is never shown posters.
 */
export const RECAP_LINE = { innings: 5, runs: 50 } as const;

/**
 * When each year's line is judged, and then never again: 2026's at midnight
 * at the end of 2 December in India, the day the recap went live (the owner's
 * word: "count stats till today"). A player under the line then sees the
 * not-much-yet screens all December however much they play, and their recap
 * is next year's. A player past it keeps their recap, which reads the whole
 * year, December included.
 */
export const RECAP_CUTOFFS: Partial<Record<number, number>> = { 2026: Date.UTC(2026, 11, 3) - 330 * 60_000 };

type Judged = Pick<YearRecap, 'innings' | 'modes'> & Partial<Pick<YearRecap, 'first' | 'last' | 'days' | 'earned'>>;

const runsOf = (record: Pick<YearRecap, 'modes'>) => Object.values(record.modes).reduce((sum, mode) => sum + (mode?.runs ?? 0), 0);

/**
 * Whether a year's record earned a recap: the verdict kept at the cutoff where
 * there is one, the line on the record itself while nothing after the cutoff
 * is in it, and for a record that took innings after the cutoff before the
 * verdict was kept (a deployment landing late), the innings by the day before
 * it and the year's runs, which are not kept by the day.
 */
export function recapEarned(record: Judged | null | undefined, year = record?.first ? whenOf(record.first).year : undefined): boolean {
  if (!record) return false;
  if (typeof record.earned === 'boolean') return record.earned;
  const cut = year === undefined ? undefined : RECAP_CUTOFFS[year];
  const runs = runsOf(record);
  if (cut === undefined || (record.last ?? 0) < cut) return record.innings >= RECAP_LINE.innings && runs >= RECAP_LINE.runs;
  const lastDay = whenOf(cut - 1).day;
  const before = Object.entries(record.days ?? {}).reduce((sum, [day, n]) => (day <= lastDay ? sum + n : sum), 0);
  return before >= RECAP_LINE.innings && runs >= RECAP_LINE.runs;
}

/** The year, the day and the hour a moment falls in, in India's time. */
export function whenOf(at: number): { year: number; day: string; hour: number } {
  const there = new Date(at + ZONE_MS);
  const day = `${String(there.getUTCMonth() + 1).padStart(2, '0')}-${String(there.getUTCDate()).padStart(2, '0')}`;
  return { year: there.getUTCFullYear(), day, hour: there.getUTCHours() };
}

/** One innings' figures, the same whichever mode it was. */
export interface InningsFacts {
  runs: number;
  balls: number;
  fours: number;
  sixes: number;
  fifties: number;
  hundreds: number;
  won: boolean;
}

export function factsOf(mode: CareerMode, tally: BlastTally | SurviveTally | MarathonTally | Super10Tally): InningsFacts {
  const milestones = (scores: number[]) => ({
    fifties: scores.filter(runs => runs >= 50 && runs < 100).length,
    hundreds: scores.filter(runs => runs >= 100).length,
  });
  if (mode === 'marathon') {
    const t = tally as MarathonTally;
    return { runs: t.runs, balls: t.balls, fours: t.fours, sixes: t.sixes, ...milestones(t.batters.map(b => b.runs)), won: false };
  }
  // Super10's milestones are the team's, as its kits are: a hundred is a total of a hundred.
  if (mode === 'super10') {
    const t = tally as Super10Tally;
    return { runs: t.runs, balls: t.balls, fours: t.fours, sixes: t.sixes, ...milestones([t.runs]), won: false };
  }
  if (mode === 'survive') {
    const t = tally as SurviveTally;
    return { runs: t.runs, balls: t.balls, fours: t.fours, sixes: t.sixes, ...milestones([t.runs]), won: standingOf(t) === 'WON' };
  }
  // A Blast tally knows its best batsman's score and how many reached a hundred,
  // so a fifty is that best score short of a hundred.
  const t = tally as BlastTally;
  return {
    runs: t.runs, balls: t.balls, fours: t.fours, sixes: t.sixes,
    fifties: Number(t.individual >= 50 && t.individual < 100), hundreds: t.hundreds, won: false,
  };
}

/** One mode's career as the year's record counts it (`withCareers`). */
export interface CareerFigures {
  innings: number; runs: number; balls: number; fours: number; sixes: number;
  best?: number; fifties?: number; hundreds?: number; wins?: number;
}

/**
 * The year whose careers are all its own: the game began in September 2026
 * and the careers on 20 September, while the year's record began only when it
 * went live on 13 October, so a player's season card showed their innings since
 * then and not their year (a player's 29,505 runs, 2 December 2026).
 */
export const CAREERS_YEAR = 2026;

/**
 * The year's record with each mode's career laid over it wherever the career
 * has more, in the year whose careers are all its own. Figures only: the days,
 * hours, kits and bats are the record's, and who has a recap at all is judged
 * on the record as it was, so the line moves for nobody (`earned`).
 */
export function withCareers(record: YearRecap | null, careers: Partial<Record<CareerMode, CareerFigures | null>>, year: number): YearRecap | null {
  if (!record || year !== CAREERS_YEAR) return record;
  const modes = { ...record.modes };
  for (const [mode, c] of Object.entries(careers) as [CareerMode, CareerFigures | null][]) {
    if (!c || c.innings < 1) continue;
    const m = modes[mode] ?? { innings: 0, runs: 0, balls: 0, fours: 0, sixes: 0, best: 0, fifties: 0, hundreds: 0, wins: 0 };
    modes[mode] = {
      innings: Math.max(m.innings, c.innings), runs: Math.max(m.runs, c.runs), balls: Math.max(m.balls, c.balls),
      fours: Math.max(m.fours, c.fours), sixes: Math.max(m.sixes, c.sixes), best: Math.max(m.best, c.best ?? 0),
      fifties: Math.max(m.fifties, c.fifties ?? 0), hundreds: Math.max(m.hundreds, c.hundreds ?? 0), wins: Math.max(m.wins, c.wins ?? 0),
    };
  }
  const innings = Math.max(record.innings, Object.values(modes).reduce((sum, m) => sum + (m?.innings ?? 0), 0));
  return { ...record, modes, innings, earned: recapEarned(record, year) };
}

export function emptyRecap(at: number): YearRecap {
  return { innings: 0, first: at, last: at, modes: {}, kits: {}, bats: {}, guard: {}, days: {}, hours: {}, unlocked: {}, cams: {}, camRuns: {}, kitRuns: {}, batRuns: {} };
}

const bump = (counts: Record<string, number>, key: string, by = 1) => ({ ...counts, [key]: (counts[key] ?? 0) + by });

/** A counted innings, added to the player's year. */
export function foldInnings(held: YearRecap | null, mode: CareerMode, facts: InningsFacts, look: InningsLook | null, at: number, camera: RecapCamera | null = null): YearRecap {
  const was = held ?? emptyRecap(at);
  const { day, hour, year } = whenOf(at);
  // The first innings past the cutoff keeps the verdict the record had before it.
  const cut = RECAP_CUTOFFS[year];
  const earned = was.earned ?? (cut !== undefined && at >= cut ? recapEarned(was, year) : undefined);
  const m = was.modes[mode] ?? { innings: 0, runs: 0, balls: 0, fours: 0, sixes: 0, best: 0, fifties: 0, hundreds: 0, wins: 0 };
  return {
    ...was,
    innings: was.innings + 1,
    first: Math.min(was.first, at),
    last: Math.max(was.last, at),
    modes: {
      ...was.modes,
      [mode]: {
        innings: m.innings + 1, runs: m.runs + facts.runs, balls: m.balls + facts.balls,
        fours: m.fours + facts.fours, sixes: m.sixes + facts.sixes, best: Math.max(m.best, facts.runs),
        fifties: m.fifties + facts.fifties, hundreds: m.hundreds + facts.hundreds, wins: m.wins + Number(facts.won),
      },
    },
    kits: look ? bump(was.kits, look.kit) : was.kits,
    bats: look ? bump(was.bats, look.bat) : was.bats,
    kitRuns: look ? bump(was.kitRuns, look.kit, facts.runs) : was.kitRuns,
    batRuns: look ? bump(was.batRuns, look.bat, facts.runs) : was.batRuns,
    guard: look?.guard ? bump(was.guard, look.guard) : was.guard,
    days: bump(was.days, day),
    hours: bump(was.hours, String(hour)),
    cams: camera ? bump(was.cams, camera) : was.cams,
    camRuns: camera ? bump(was.camRuns, camera, facts.runs) : was.camRuns,
    ...(earned === undefined ? {} : { earned }),
  };
}

/** What every player has from the start: in a seen list, never won. */
const FREE = new Set([...FREE_OUTFITS.map(id => `kit:${id}`), ...FREE_BATS.map(id => `bat:${id}`)]);

/**
 * Pieces of the Dressing Room newly won, dated. One already dated keeps its
 * first date, and the free kit and bat are never won.
 */
export function foldUnlocks(held: YearRecap | null, keys: readonly string[], at: number): { recap: YearRecap; dated: string[] } {
  const was = held ?? emptyRecap(at);
  const dated = keys.filter(key => !FREE.has(key) && !(key in was.unlocked));
  if (!dated.length) return { recap: was, dated };
  return { recap: { ...was, unlocked: { ...was.unlocked, ...Object.fromEntries(dated.map(key => [key, at])) } }, dated };
}

/**
 * What one innings adds to the year's totals for everybody, as counters to
 * raise. Flat names, so the store can keep them as one hash of numbers and
 * raise each in place: two players counted at once both land.
 */
export function totalsOf(mode: CareerMode, facts: InningsFacts, look: InningsLook | null, at: number, firstOfYear: boolean, camera: RecapCamera | null = null): Record<string, number> {
  const { day, hour } = whenOf(at);
  const counts: Record<string, number> = {
    innings: 1, [`innings:${mode}`]: 1, runs: facts.runs, balls: facts.balls, fours: facts.fours, sixes: facts.sixes,
    [`day:${day}`]: 1, [`hour:${hour}`]: 1,
  };
  if (facts.fifties) counts.fifties = facts.fifties;
  if (facts.hundreds) counts.hundreds = facts.hundreds;
  if (facts.won) counts[`wins:${mode}`] = 1;
  if (look) {
    counts[`kit:${look.kit}`] = 1; counts[`bat:${look.bat}`] = 1; if (look.guard) counts[`guard:${look.guard}`] = 1;
    counts[`kitruns:${look.kit}`] = facts.runs; counts[`batruns:${look.bat}`] = facts.runs;
  }
  if (camera) { counts[`cam:${camera}`] = 1; counts[`camruns:${camera}`] = facts.runs; }
  if (firstOfYear) counts.players = 1;
  return counts;
}

/** Newly won pieces, as counters on the year's totals: how many players won each. */
export const unlockTotals = (dated: readonly string[]): Record<string, number> =>
  Object.fromEntries(dated.map(key => [`unlock:${key}`, 1]));

/** A held record as read back, or null for anything that is not one. */
export function cleanRecap(raw: unknown): YearRecap | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Partial<YearRecap>;
  if (typeof r.innings !== 'number' || typeof r.first !== 'number' || typeof r.last !== 'number') return null;
  const counts = (v: unknown) => (v && typeof v === 'object' ? v as Record<string, number> : {});
  return {
    innings: r.innings, first: r.first, last: r.last,
    modes: counts(r.modes) as YearRecap['modes'],
    kits: counts(r.kits), bats: counts(r.bats), guard: counts(r.guard), days: counts(r.days), hours: counts(r.hours), unlocked: counts(r.unlocked),
    cams: counts(r.cams), camRuns: counts(r.camRuns), kitRuns: counts(r.kitRuns), batRuns: counts(r.batRuns),
    ...(typeof r.earned === 'boolean' ? { earned: r.earned } : {}),
  };
}
