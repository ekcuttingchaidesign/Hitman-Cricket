import { ADVANCE } from '../config/gameplay';
import type { BallLine, DeliveryStyle, ShotOutcome, ShotType, TimingGrade } from './types';

/**
 * The portal build's first three balls for a new player (`Game.starter`): a
 * win inside the first ten seconds, then the two strokes worth knowing. The
 * first ball is a stock ball on the stumps, driven straight back for six when
 * the timing is perfect and four otherwise; the second is pitched up outside
 * off, driven through the covers for four; the third is a bouncer on leg
 * stump, pulled for six. Then the meter is filled, whatever came of the three,
 * and the fourth is the charge (the owner's ask, 14 December 2026): a ball he
 * can walk at, and any upward swipe that finds it — straight, the on drive's
 * or the cover's, so it goes straight, over long-on or inside out over cover
 * — is the charge out of the ground, however it was timed. Each is told before the bowler runs in, slowed as it
 * reaches him (`STARTER_SLOWMO`), and paid as long as the stroke asked for was
 * played and found the ball, whatever the timing. A ball he missed or played
 * the wrong stroke at is never a wicket, and the same ball comes again, up to
 * `STARTER_TRIES` times, so the lesson is the stroke and not a lost innings.
 * On a portal only: a portal's player arrives with no idea how the game plays,
 * and a quarter of them were leaving inside the first minute.
 */
export interface StarterStep {
  style: DeliveryStyle;
  line: BallLine;
  /** The strokes that count as the one asked for. */
  shots: readonly ShotType[];
  /** Its lane in `ShotsIntro` (`laneFor`), for the cue drawn from the bat. */
  lane: number;
  /** What the ball is worth, played, by how it was timed. */
  pays: (grade: TimingGrade) => 4 | 6;
  /** The charge: bowled with the meter full, at a ball he can walk at, and the swipe timed for him (`Game.starterCharge`). */
  charge?: true;
}

export const STARTER: readonly StarterStep[] = [
  { style: 'NORMAL', line: 'MIDDLE', shots: ['STRAIGHT', 'LONG_ON'], lane: 2, pays: grade => grade === 'PERFECT' ? 6 : 4 },
  { style: 'NORMAL', line: 'OFF', shots: ['COVER_LONG_OFF'], lane: 3, pays: () => 4 },
  { style: 'SHORT', line: 'LEG', shots: ['LEG', 'HOOK'], lane: 0, pays: () => 6 },
  { style: 'NORMAL', line: 'MIDDLE', shots: ADVANCE.shots, lane: 2, pays: () => 6, charge: true },
];

/** How often one ball comes again when it was not played as asked. */
export const STARTER_TRIES = 3;
/** The game's clock as a starter ball reaches the bat: room to see it and swipe. */
export const STARTER_SLOWMO = 0.42;
/** How long before the ball reaches the bat the slow-motion begins, and for how long after. */
export const STARTER_SLOW_FROM = 560;
export const STARTER_SLOW_TO = 160;

/** Whether the stroke asked for was played and found the ball. */
export function playedAsAsked(step: StarterStep, shot: ShotType | null | undefined, grade: TimingGrade): boolean {
  return !!shot && step.shots.includes(shot) && grade !== 'MISS';
}

/**
 * The outcome to show, given the real one and a way to resolve the same
 * stroke again at a chosen timing (`reroll`, which takes milliseconds from the
 * ideal contact). Played as asked, the first resolution worth what the step
 * pays is taken, a few timings tried; failing that the real outcome is kept
 * with its runs set. Not played as asked, a wicket is turned into a ball
 * beaten, and anything else stands.
 */
export function starterOutcome(step: StarterStep, real: ShotOutcome, shot: ShotType | null | undefined, grade: TimingGrade,
  reroll: (offsetMs: number) => ShotOutcome, goodOffsetMs: number): { outcome: ShotOutcome; paid: boolean } {
  if (!playedAsAsked(step, shot, grade)) {
    if (!real.isWicket) return { outcome: real, paid: false };
    return { outcome: { ...real, isWicket: false, wicketType: undefined, runs: 0, madeBatContact: false, edged: false, aerial: false,
      feedback: shot ? 'BEATEN!' : 'WATCH THE BALL' }, paid: false };
  }
  const want = step.pays(grade);
  if (real.runs === want && !real.isWicket) return { outcome: real, paid: true };
  const offsets = want === 6 ? [0, 0, 0, -goodOffsetMs * .4, goodOffsetMs * .4] : [goodOffsetMs, -goodOffsetMs, 0, goodOffsetMs, 0, -goodOffsetMs];
  for (let i = 0; i < 12; i++) {
    const tried = reroll(offsets[i % offsets.length]);
    if (tried.runs === want && !tried.isWicket) return { outcome: tried, paid: true };
  }
  return { outcome: { ...real, runs: want, isWicket: false, wicketType: undefined, madeBatContact: true, feedback: want === 6 ? 'SIX!' : 'FOUR!' }, paid: true };
}
