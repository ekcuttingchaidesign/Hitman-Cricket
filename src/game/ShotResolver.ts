import { ADVANCE, HELI, COMPATIBILITY, CUT, DEFENCE, FLAT_SWEEP, FLICK, FLIGHT, GAME, GROUND_RUNS, HOOK, LATE_CUT, PUNCH, SCOOP, SOLID_SHOT, SPIN_CUT, SPIN_PULL, SQUARE_DRIVE, STYLES, SWEEP, TIMING_SCORE, CHOP_ON, RETURN_CATCH } from '../config/gameplay.js';
import { ballPosition, effectiveLine, stumpIntersection } from './DeliveryTrajectory.js';
import { spun } from './DeliveryGenerator.js';
import type { Delivery, ShotAttempt, ShotOutcome, ShotType, TimingGrade } from './types.js';
/**
 * How well a stroke was timed, by the size of the error and nothing else. The
 * sign is thrown away here and always has been: which side of the ball a
 * classic stroke was played on has never changed what it was worth. Survive
 * reads the sign separately, in `timingSide`, and leaves this exactly as it is.
 *
 * `windows` and `scale` default to the classic innings', so every existing call
 * means what it has always meant.
 */
export type Windows = { perfect: number; good: number; ok: number; poor: number };
export function gradeTiming(
  delta: number,
  fast = false,
  windows: Windows = GAME.timing,
  scale: number = GAME.fastTimingScale,
): TimingGrade {
  const value = Math.abs(delta) / (fast ? scale : 1);
  return value <= windows.perfect ? 'PERFECT' : value <= windows.good ? 'GOOD'
    : value <= windows.ok ? 'OK' : value <= windows.poor ? 'POOR' : 'MISS';
}
const award = (runs: ShotOutcome['runs']) =>
  runs === 6 ? 'SIX!' : runs === 4 ? 'FOUR!' : runs ? `${runs} RUN${runs > 1 ? 'S' : ''}` : 'DOT BALL';
/** What a ball kept along the ground is worth, by the weights in the config. */
function groundRuns(rng: { next(): number }): ShotOutcome['runs'] {
  let roll = rng.next();
  for (const [value, weight] of GROUND_RUNS) {
    roll -= weight;
    if (roll <= 0) return value;
  }
  return GROUND_RUNS[GROUND_RUNS.length - 1][0];
}
/**
 * The cut at the spinner: he makes room for it, so it is played at any line
 * (`SPIN_CUT`). Read by the rig and by the score, so the stroke he plays and the
 * line it is judged on are the same.
 */
export function spinCut(delivery: Delivery, attempt: Pick<ShotAttempt, 'shotType'> | null) {
  return attempt?.shotType === 'SQUARE_CUT' && spun(delivery);
}
/**
 * The pull off the spinner (`SPIN_PULL`): the leg-side input at his ball
 * dropped short, which sits up at the waist and is too short to sweep, and at
 * the arm ball timed well enough to be in position for it. The arm ball timed
 * worse is still worked off the pads, the flick. `grade` is the mode's own, so
 * the stroke he plays and the one he is paid for are the same. Read by the rig
 * and by every mode's score.
 */
export function spinPull(delivery: Delivery, attempt: Pick<ShotAttempt, 'shotType'> | null, grade: TimingGrade) {
  if (attempt?.shotType !== 'LEG' || !spun(delivery)) return false;
  if (delivery.dragged) return true;
  return delivery.style === 'ARM_BALL' && (grade === 'PERFECT' || grade === 'GOOD');
}
/**
 * The pull off the spinner once he is playing it, off the grade of whichever
 * mode is playing it: middled six, a shade under four, held back one or two;
 * poor off the top edge, caught three times in four and otherwise a single off
 * the bottom of the bat. Missed is not read here: the ball goes on, and is
 * judged as any ball that beat the bat.
 */
export function spinPulled(outcome: ShotOutcome, rng: { next(): number }): ShotOutcome {
  const met = { ...outcome, spinPulled: true, compatibility: 1, quality: TIMING_SCORE[outcome.timingGrade], madeBatContact: true };
  switch (outcome.timingGrade) {
    case 'PERFECT': return { ...met, quality: 1, runs: 6, feedback: award(6) };
    case 'GOOD': return { ...met, runs: 4, feedback: award(4) };
    case 'OK': { const runs = rng.next() < SPIN_PULL.two ? 2 : 1; return { ...met, runs, feedback: award(runs) }; }
    default:
      return rng.next() < SPIN_PULL.caught
        ? { ...met, runs: 0, aerial: true, isWicket: true, wicketType: 'CAUGHT', feedback: SPIN_PULL.feedback.topEdge }
        : { ...met, runs: 1, feedback: SPIN_PULL.feedback.bottomEdge };
  }
}
/**
 * The straight drive or the on drive at the spinner's ball dropped short: up
 * at the waist, it is driven for four at the most and never over the top.
 */
export function droveShort(delivery: Delivery, attempt: Pick<ShotAttempt, 'shotType'> | null) {
  return !!delivery.dragged && (attempt?.shotType === 'STRAIGHT' || attempt?.shotType === 'LONG_ON');
}
/**
 * What that drive comes to, once the bat is on it: middled four, a shade under
 * two, held back one or two, and poor up in the air and caught three times in
 * four, a single off the edge otherwise.
 */
function droveShortBall(outcome: ShotOutcome, rng: { next(): number }): ShotOutcome {
  const met = { ...outcome, madeBatContact: true };
  // Driven across a line it does not suit, it is as good as poor, as the punch is.
  switch (outcome.compatibility < SOLID_SHOT ? 'POOR' : outcome.timingGrade) {
    case 'PERFECT': return { ...met, runs: 4, feedback: award(4) };
    case 'GOOD': return { ...met, runs: 2, feedback: award(2) };
    case 'OK': { const runs = rng.next() < SPIN_PULL.two ? 2 : 1; return { ...met, runs, feedback: award(runs) }; }
    default:
      return rng.next() < GAME.mishitCaught
        ? { ...met, runs: 0, aerial: true, isWicket: true, wicketType: 'CAUGHT', feedback: 'CAUGHT!' }
        : { ...met, runs: 1, feedback: award(1) };
  }
}
/** How well this stroke suits the line this ball finishes on: the table's, but the spinner's cut its own. */
/**
 * The cut off the spinner at a ball finishing outside leg, which keeps coming
 * into him as he backs away: see `SPIN_CUT.cramped`.
 */
export function crampedCut(delivery: Delivery, attempt: Pick<ShotAttempt, 'shotType'> | null) {
  return spinCut(delivery, attempt) && effectiveLine(delivery) === 'OUTSIDE_LEG';
}
/**
 * What a cramped cut comes to, off the grade of whichever mode is playing it.
 * The most it is worth is `best`: one or two in the Blast, one in a Test.
 */
export function cramped(outcome: ShotOutcome, rng: { next(): number }, best: 1 | 2): ShotOutcome {
  const { cramped: rules } = SPIN_CUT, said = rules.feedback;
  const padded = { ...outcome, runs: 0 as const, madeBatContact: true, padded: true, feedback: said.padded };
  switch (outcome.timingGrade) {
    case 'PERFECT': {
      const runs = best === 2 && rng.next() < rules.two ? 2 : 1;
      return { ...outcome, runs, madeBatContact: true, feedback: award(runs) };
    }
    case 'GOOD':
      return rng.next() < rules.single
        ? { ...outcome, runs: 1, madeBatContact: true, feedback: award(1) }
        : { ...outcome, runs: 0, madeBatContact: true, feedback: said.fielded };
    case 'OK': return padded;
    case 'POOR':
      return rng.next() < rules.caught
        ? { ...outcome, runs: 0, madeBatContact: true, edged: true, isWicket: true, wicketType: 'CAUGHT', feedback: said.caught }
        : padded;
    default: return { ...outcome, runs: 0, madeBatContact: false, feedback: said.missed };
  }
}
/**
 * Whether a late cut gets bat on this ball: played in time, at a ball going
 * past off stump. Across one on the stumps he is beaten, whatever the timing.
 */
export function lateCutMeets(outcome: Pick<ShotOutcome, 'timingGrade' | 'compatibility'>) {
  return outcome.timingGrade !== 'MISS' && outcome.compatibility >= LATE_CUT.minFit;
}
/**
 * What a late cut that met the ball comes to, off the grade of whichever mode
 * is playing it: see `LATE_CUT`. In a Test nobody runs three.
 */
export function lateCut(outcome: ShotOutcome, rng: { next(): number }, test: boolean): ShotOutcome {
  const met = { ...outcome, madeBatContact: true, lateCut: true };
  const ran = (runs: ShotOutcome['runs']) => ({ ...met, runs, feedback: award(runs) });
  switch (outcome.timingGrade) {
    case 'PERFECT': return { ...met, runs: 4, quality: 1, feedback: LATE_CUT.feedback.four };
    case 'GOOD': return test ? ran(rng.next() < .5 ? 2 : 1) : ran(rng.next() < LATE_CUT.good.three ? 3 : 2);
    case 'OK': return test ? ran(1) : ran(rng.next() < LATE_CUT.ok.two ? 2 : 1);
    default:
      return rng.next() < LATE_CUT.caught
        ? { ...met, runs: 0, edged: true, isWicket: true, wicketType: 'CAUGHT', feedback: LATE_CUT.feedback.caught }
        : { ...met, runs: 1, feedback: LATE_CUT.feedback.edged };
  }
}
/**
 * Whether the straight or on drive's swipe at this ball is the helicopter: at
 * a pace bowler's yorker always, and at the fuller ball on middle or leg when
 * `roll` (off the seed and the ball, the caller's) falls under `HELI.fullShare`.
 */
export function helicopterBall(delivery: Delivery, shot: ShotType, roll: number) {
  if ((shot !== 'STRAIGHT' && shot !== 'LONG_ON') || spun(delivery)) return false;
  return delivery.style === 'YORKER' || (!!delivery.full && HELI.lines.includes(delivery.line) && roll < HELI.fullShare);
}
/**
 * What a helicopter comes to (`HELI`): six middled, four a shade under; held
 * back a single or two off the toe half the time; and otherwise out by the
 * line, bowled whipping across one on the stumps, caught off the toe on leg.
 */
export function helicoptered(outcome: ShotOutcome, delivery: Delivery, rng: { next(): number }): ShotOutcome {
  // Anywhere between straight and midwicket, clear of both lines (`HELI.spread`), drawn afresh each ball.
  const [wide, fine] = HELI.spread;
  const met = { ...outcome, compatibility: 1, madeBatContact: true, helicopter: true, angle: wide + (fine - wide) * rng.next() };
  const onStumps = Math.abs(delivery.finalTargetX) <= GAME.stumpZone;
  const out: ShotOutcome = onStumps
    ? { ...met, runs: 0, quality: 0, madeBatContact: false, isWicket: true, wicketType: 'BOWLED', feedback: HELI.feedback.bowled }
    : { ...met, runs: 0, quality: TIMING_SCORE.POOR, aerial: true, isWicket: true, wicketType: 'CAUGHT', feedback: HELI.feedback.caught };
  switch (outcome.timingGrade) {
    case 'PERFECT': return { ...met, runs: 6, quality: 1, feedback: HELI.feedback.six };
    case 'GOOD': return { ...met, runs: 4, quality: TIMING_SCORE.GOOD, feedback: HELI.feedback.four };
    case 'OK': return rng.next() < HELI.okOut ? out : { ...met, runs: onStumps ? 1 : 2, quality: TIMING_SCORE.OK, feedback: HELI.feedback.toe };
    default: return out;
  }
}
export function fitOf(delivery: Delivery, shot: ShotType) {
  const line = effectiveLine(delivery);
  return shot === 'SQUARE_CUT' && spun(delivery) ? SPIN_CUT.fit[line] : COMPATIBILITY[line][shot];
}
/**
 * Whether this ball can be charged at all. Line, length and pace each have to be
 * right: you cannot walk at a yorker or a bouncer, and neither a slower ball nor
 * an express one leaves you the time.
 */
export function chargeable(delivery: Delivery) {
  return chargeableSpin(delivery) || (Math.abs(delivery.finalTargetX) <= GAME.stumpZone
    && delivery.speedKph >= ADVANCE.minKph && delivery.speedKph <= ADVANCE.maxKph
    && delivery.bounceZ >= ADVANCE.minBounceZ && delivery.bounceZ <= ADVANCE.maxBounceZ);
}
/**
 * The spinner's turning ball he can step out to (`ADVANCE.spinLine`): an off
 * break or a leg break, pitched up, never the one dropped short, aimed near
 * the stumps. Met before it has turned, so where it was aimed is the line.
 */
export function chargeShots(delivery: Delivery): readonly ShotType[] {
  // At the spinner the on drive's swipe is the slog sweep's (`SWEEP.shots`),
  // so he steps out to the straight and cover swipes.
  return chargeableSpin(delivery) ? ADVANCE.shots.filter(shot => !SWEEP.shots.includes(shot)) : ADVANCE.shots;
}
export function chargeableSpin(delivery: Delivery) {
  return (delivery.style === 'OFF_SPIN' || delivery.style === 'LEG_SPIN') && !delivery.dragged
    && Math.abs(delivery.baseTargetX) <= ADVANCE.spinLine;
}
/**
 * Down the pitch at the spinner and beaten: the charge's input at his
 * turning ball with a full meter, timed on `ADVANCE.stumpedOn`. Known the
 * moment the player swings, as the charge is, so the rig walks him down the
 * pitch at it and the score stumps him from the same rule.
 */
export function steppedOut(delivery: Delivery, attempt: ShotAttempt | null, charged: boolean) {
  return charged && !!attempt && chargeShots(delivery).includes(attempt.shotType) && chargeableSpin(delivery)
    && ADVANCE.stumpedOn.includes(gradeTiming(attempt.inputTimeMs - delivery.idealContactTimeMs, STYLES[delivery.style].tight));
}
/**
 * The charge itself: a full meter, the right ball, the straight-drive input, and
 * perfect timing. Known the moment the player swings, so the animation and the
 * result read it from the same place.
 */
export function advanceShot(delivery: Delivery, attempt: ShotAttempt | null, charged: boolean) {
  return charged && !!attempt && chargeShots(delivery).includes(attempt.shotType) && chargeable(delivery)
    && ADVANCE.timing.includes(gradeTiming(attempt.inputTimeMs - delivery.idealContactTimeMs, STYLES[delivery.style].tight));
}
/**
 * Whether this ball can be swept: the turning ball, pitched up enough to get
 * under. A sweep at one dropped short is a top edge, and there is no sweeping
 * a quick at all.
 */
export function sweepable(delivery: Delivery) {
  // The flighted ball is pitched up, the sweeper's ball, whatever its figure.
  return SWEEP.styles.includes(delivery.style) && (delivery.bounceZ >= SWEEP.minBounceZ || !!delivery.flighted);
}
/**
 * The slog sweep: a full meter, the spinner's ball, a leg-side input, and
 * timing good enough to have middled it. Known the moment the player swings,
 * so the stroke he watches and the runs he is given come from one rule.
 *
 * Mistime it past `GOOD` and this returns false, the meter is not spent, and
 * what he played is the ordinary leg-side stroke — the same bargain the charge
 * offers.
 */
export function slogSweep(delivery: Delivery, attempt: ShotAttempt | null, charged: boolean) {
  return charged && !!attempt && SWEEP.shots.includes(attempt.shotType) && sweepable(delivery)
    && SWEEP.timing.includes(gradeTiming(attempt.inputTimeMs - delivery.idealContactTimeMs, STYLES[delivery.style].tight));
}
/**
 * The orthodox sweep: the slog's ball and the slog's body, without the meter
 * and without the arc. It asks nothing of the batter but the right ball and the
 * leg-side swipe — the grade he gets it on decides what it is worth, and there
 * is no grade short of a miss that is worth nothing.
 *
 * Read after `slogSweep`, never before it: with a full meter and the timing to
 * match, the same input is the slog, and this is what that input becomes the
 * rest of the time.
 */
/**
 * Which way the ball is turning, as the batter sees it: negative is into the
 * right-hander, positive is away towards off. Read off the ball rather than off
 * the bowler's label, the same way `effectiveLine` reads where it finished — a
 * style name is what the bowler is called, and this is what the ball did.
 */
export function turn(delivery: Delivery) {
  return delivery.finalTargetX - delivery.baseTargetX;
}
/** Turning in to him: the ball the sweep is for. */
export function turningIn(delivery: Delivery) {
  return sweepable(delivery) && turn(delivery) < 0;
}
/**
 * The grade this attempt earns at this ball, in one place so nothing disagrees.
 * `windows` are a newcomer's when the innings is helped (`newcomer.ts`), and
 * the rig asks with the same ones the score does.
 */
export function gradeOf(delivery: Delivery, attempt: ShotAttempt, windows: Windows = GAME.timing) {
  return gradeTiming(attempt.inputTimeMs - delivery.idealContactTimeMs, STYLES[delivery.style].tight, windows);
}
/**
 * Whether he commits to the sweep at all — read by the rig and by the score, so
 * the stroke he watches is always the stroke he is given.
 *
 * Into him, he sweeps: that is the ball the shot is for. Away from him he does
 * not, and plays the ordinary leg-side stroke instead — unless he has already
 * mistimed it, which is the one case where the stroke comes out anyway, because
 * by then the decision is made and the bat is on its way.
 */
export function sweeps(delivery: Delivery, attempt: ShotAttempt | null, grade: TimingGrade): boolean {
  if (!attempt || !FLAT_SWEEP.shots.includes(attempt.shotType) || !sweepable(delivery)) return false;
  return turningIn(delivery) || grade === 'POOR' || grade === 'MISS';
}
/**
 * Swept at, and missed.
 *
 * The bat is over his shoulder and travelling across the line, so there is
 * nothing behind it: the ball meets the pad, and the stumps are behind that.
 * Whether the pad saves him is the one law every sweeper leans on — a ball
 * pitched outside leg stump cannot be LBW, however dead in front it strikes
 * him. It can still bowl him, and here it does.
 */
function sweptPast(outcome: ShotOutcome, delivery: Delivery, rng: { next(): number }): ShotOutcome {
  if (!stumpIntersection(delivery)) return { ...outcome, feedback: 'PLAYED AND MISSED' };
  const outsideLeg = delivery.baseTargetX <= FLAT_SWEEP.outsideLegX;
  const lbw = !outsideLeg && rng.next() < FLAT_SWEEP.lbwChance;
  return { ...outcome, isWicket: true, wicketType: lbw ? 'LBW' : 'BOWLED', feedback: lbw ? 'LBW!' : 'BOWLED!' };
}
/**
 * Whether a straight drive is going to be middled for six.
 *
 * The batter has to commit to a follow-through at the moment he plays, and the
 * two straight drives finish differently — the four is checked and controlled,
 * the six goes up and over the shoulder. So the animation has to read the same
 * rule the score does, from the same inputs, rather than guessing: middled on
 * a line that suits the stroke is the six, and everything short of that is the
 * classic drive, which is also everything that is not worth six.
 */
export function loftedDrive(delivery: Delivery, attempt: ShotAttempt | null) {
  // The on drive has a six of its own now, on the same rule. Not at the
  // spinner's ball dropped short, which is driven for four at the most.
  if (!attempt || (attempt.shotType !== 'STRAIGHT' && attempt.shotType !== 'LONG_ON') || delivery.style === 'SHORT' || delivery.dragged) return false;
  if (COMPATIBILITY[effectiveLine(delivery)][attempt.shotType] < SOLID_SHOT) return false;
  return gradeTiming(attempt.inputTimeMs - delivery.idealContactTimeMs, STYLES[delivery.style].tight) === 'PERFECT';
}
/**
 * Whether version one of the flick is going to be middled for six, which is
 * when he plays it as the Supla shot (`supla.ts`): the same reading of the score
 * before it is made as `loftedDrive`'s. `grade` is the mode's own, and `slot`
 * whether the mode pays six for this ball (a Test asks `inTheSlot`; the Blast
 * always does). Anything short of six is the flick he always played. Never off
 * the spinner, whose ball is picked up for four (`pickupFour`).
 */
export function suplaShot(delivery: Delivery, attempt: ShotAttempt | null, grade: TimingGrade, slot = true) {
  return slot && !spun(delivery) && middledFlick(delivery, attempt, grade);
}
/**
 * Whether version one of the flick is middled off the spinner: always the
 * pick-up (`pickup.ts`), never the Supla shot, and four in every mode, as the
 * owner asked. Asked once the ball is known to be neither swept nor pulled,
 * which most of his are. Read by the rig and by every mode's score.
 */
export function pickupFour(delivery: Delivery, attempt: ShotAttempt | null, grade: TimingGrade) {
  return spun(delivery) && middledFlick(delivery, attempt, grade);
}
const middledFlick = (delivery: Delivery, attempt: ShotAttempt | null, grade: TimingGrade) =>
  !!attempt && attempt.shotType === 'LEG' && !attempt.flicked && grade === 'PERFECT'
    && delivery.style !== 'SHORT' && fitOf(delivery, 'LEG') >= SOLID_SHOT;
/** The two strokes played off the downward diagonals. */
export const isScoop = (shot: ShotType | undefined): shot is 'SCOOP' | 'REVERSE_SCOOP' => shot === 'SCOOP' || shot === 'REVERSE_SCOOP';
/**
 * Whether this ball can be scooped at all: anything but the one over his
 * head. A yorker is the scoop's favourite ball, and a slower ball or a quick
 * one is scooped the same way — it is the height that matters, not the pace.
 */
export function scoopable(delivery: Delivery) {
  return delivery.style !== 'SHORT' && delivery.style !== 'RIB';
}
/** Whether the ball is on a line this scoop can get under, where it finishes. */
export function scoopLine(delivery: Delivery, shot: 'SCOOP' | 'REVERSE_SCOOP') {
  return SCOOP.lines[shot].includes(effectiveLine(delivery));
}
/**
 * Which scoop he is playing, if any: a full meter, a scoop input and a ball
 * that is not a bouncer. The line is not read here — a scoop at the wrong
 * ball is still a scoop, and is paid for as one.
 */
export function scoopShot(delivery: Delivery, attempt: ShotAttempt | null, charged: boolean) {
  return charged && !!attempt && isScoop(attempt.shotType) && scoopable(delivery) ? attempt.shotType : null;
}
/**
 * Whether this is the bouncer the hook answers: short, and on off stump or
 * wider where it finishes. Down and to leg is the hook at this ball, and only
 * at this one.
 */
export function hookable(delivery: Delivery) {
  return delivery.style === 'SHORT' && HOOK.lines.includes(effectiveLine(delivery));
}
/**
 * What a scoop input is played as. With the meter full and a ball he can get
 * under, the scoop; without either, the swipe was still a swipe down, so it is
 * the block. At a bouncer he can hook, the scoop's diagonal is the hook — the
 * keys' S and A, which the swipe reads as the hook itself — and a hook at any
 * other ball is the block too. Read by the rig and by the score, so what he
 * plays and what he is given are always the same stroke.
 */
export function playedAs(delivery: Delivery, attempt: ShotAttempt, charged: boolean): ShotAttempt {
  // At a bouncer the ball's line picks the leg-side stroke, not the thumb: on
  // off stump or wider it is the hook, anywhere else the pull, whichever way
  // round the leg side it was asked for — the pull's key, the scoop's
  // diagonal or the hook's.
  const leg = attempt.shotType === 'LEG' || attempt.shotType === 'SCOOP' || attempt.shotType === 'HOOK';
  if (leg && delivery.style === 'SHORT') return { ...attempt, shotType: hookable(delivery) ? 'HOOK' : 'LEG' };
  if (attempt.shotType === 'HOOK') return { ...attempt, shotType: 'DEFEND' };
  if (!isScoop(attempt.shotType) || scoopShot(delivery, attempt, charged)) return attempt;
  // Down and to off with no reverse scoop to play is the late cut; the
  // keyboard's down and to leg is still the block.
  return { ...attempt, shotType: attempt.shotType === 'REVERSE_SCOOP' ? 'LATE_CUT' : 'DEFEND' };
}
/**
 * Whether there is room to cut: the ball has to be far enough outside off that
 * the arms can be freed at it. Read off where the ball finishes rather than the
 * line it was bowled on, so a ball that swings away into the cut is cuttable and
 * one that comes back in is not.
 */
export function cuttable(delivery: Delivery) {
  return delivery.finalTargetX >= CUT.minWidth;
}
/**
 * What the lofted cut at a bouncer pays (`ShotAttempt.highCut`), laid over the
 * cut's own ladder in every mode: hit well it is over the infield for four, and
 * six only `CUT.loftedSix` of the way out into the mode's own PERFECT window.
 * Less than that, or edged, it is the cut it was.
 */
export function highCutPays(outcome: ShotOutcome, attempt: ShotAttempt | null, perfect: number): ShotOutcome {
  if (!attempt?.highCut || !outcome.madeBatContact || outcome.isWicket || outcome.runs < 4) return outcome;
  if (Math.abs(outcome.timingDeltaMs ?? Infinity) <= perfect * CUT.loftedSix) return outcome;
  return { ...outcome, runs: 4, pickedUp: true, feedback: award(4) };
}
/** Feathered off the face and taken behind. */
const edge = (outcome: ShotOutcome, feedback: string): ShotOutcome =>
  ({ ...outcome, madeBatContact: true, edged: true, isWicket: true, wicketType: 'CAUGHT', feedback });
/** Driven at the flighted ball: the stroke its height invites (`FLIGHT`). */
export function droveFlighted(delivery: Delivery, attempt: Pick<ShotAttempt, 'shotType'> | null) {
  return !!delivery.flighted && !!attempt && FLIGHT.shots.includes(attempt.shotType);
}
/**
 * What the flighted ball takes off a drive in the Blast, or null where it is
 * the drive it always was. Beaten, he was drawn out of his crease to it and is
 * stumped half the time; timed OK but early, the dip has him through the
 * stroke before it arrives and it goes up off the bat; timed OK but late, the
 * drift has it on the outside edge. Poor timing goes up as every poor stroke
 * does, early held in the deep and late off the edge. A drive middled or a
 * shade under is left alone: the flighted ball is the one with something to
 * hit, and pays the six and the four it always did.
 */
function flightedDrive(outcome: ShotOutcome, delta: number | null, rng: { next(): number }): ShotOutcome | null {
  const deceived = { ...outcome, aerial: true, madeBatContact: true, isWicket: true, wicketType: 'CAUGHT' as const, feedback: FLIGHT.feedback.deceived };
  if (!outcome.madeBatContact) return rng.next() < FLIGHT.stumped
    ? { ...outcome, isWicket: true, wicketType: 'STUMPED', feedback: FLIGHT.feedback.stumped } : null;
  const early = delta !== null && delta < 0;
  if (outcome.timingGrade === 'POOR') return early ? deceived : edge(outcome, FLIGHT.feedback.drift);
  if (outcome.timingGrade !== 'OK') return null;
  if (early) return rng.next() < FLIGHT.miscued ? deceived : null;
  return rng.next() < FLIGHT.drifted ? edge(outcome, FLIGHT.feedback.drift) : null;
}
/**
 * A stroke played at a ball wide enough to free the arms at, once it is settled
 * that this IS that ball. Timing alone names the result — the line has already
 * done its work in deciding the stroke is on, so reading it twice would only
 * punish him for the width that made the shot available.
 *
 * Middled it goes away square for six or four, held back it is worked along the
 * ground, and anything later or earlier than that takes the edge. Both the cut
 * and the square drive are this bargain; they differ only in which ball brings
 * it about and what the scorecard says afterwards.
 */
function squareStroke(outcome: ShotOutcome, rng: { next(): number },
    spec: { timing: { six: TimingGrade; four: TimingGrade }; edged: string }): ShotOutcome {
  const middled = { ...outcome, compatibility: 1, quality: TIMING_SCORE[outcome.timingGrade], madeBatContact: true };
  if (outcome.timingGrade === spec.timing.six) return { ...middled, quality: 1, runs: 6, feedback: award(6) };
  if (outcome.timingGrade === spec.timing.four) return { ...middled, runs: 4, feedback: award(4) };
  if (outcome.timingGrade === 'OK') { const runs = groundRuns(rng); return { ...middled, runs, feedback: award(runs) }; }
  return edge(middled, spec.edged);
}
/**
 * The hook, at the bouncer it answers. Timing alone names it, as it does the
 * cut's: middled over fine leg for six, a shade under for four, held back
 * helped round for ones and twos. Worse than that and which side of the ball
 * he was decides how he is out: late, the ball is on him before the bat is
 * and it takes the glove through to the keeper; early, the bat is through
 * and it goes off the top of it, straight up.
 */
export function hooked(outcome: ShotOutcome, rng: { next(): number }): ShotOutcome {
  const middled = { ...outcome, hooked: true, compatibility: 1, quality: TIMING_SCORE[outcome.timingGrade], madeBatContact: true };
  if (outcome.timingGrade === 'PERFECT') return { ...middled, quality: 1, runs: 6, feedback: HOOK.feedback.six };
  if (outcome.timingGrade === 'GOOD') return { ...middled, runs: 4, feedback: HOOK.feedback.four };
  if (outcome.timingGrade === 'OK') { const runs = groundRuns(rng); return { ...middled, runs, feedback: award(runs) }; }
  if ((outcome.timingDeltaMs ?? 0) > 0) return edge(middled, HOOK.gloved);
  return { ...middled, aerial: true, isWicket: true, wicketType: 'CAUGHT', feedback: HOOK.skied };
}
/**
 * The scoop, once it is settled that he is playing one. The line decides
 * whether there is a ball there to hit; timing decides everything after that.
 */
function scooped(outcome: ShotOutcome, delivery: Delivery, shot: 'SCOOP' | 'REVERSE_SCOOP', rng: { next(): number }): ShotOutcome {
  const base = { ...outcome, scooped: true };
  const onLine = scoopLine(delivery, shot);
  // Wrong ball, or the right one and too late to get under it: he has ramped
  // at air, crouched in front of his own stumps with the bat nowhere near
  // them. On the stumps' line that is the end of him.
  if (!onLine || outcome.timingGrade === 'MISS') {
    const beaten = { ...base, compatibility: 0, quality: 0, madeBatContact: false, feedback: onLine ? 'PLAYED AND MISSED' : SCOOP.wrongLine[shot] };
    if (!stumpIntersection(delivery)) return beaten;
    const lbw = rng.next() < SCOOP.lbwChance;
    return { ...beaten, isWicket: true, wicketType: lbw ? 'LBW' : 'BOWLED', feedback: lbw ? 'LBW!' : 'BOWLED!' };
  }
  const middled = { ...base, compatibility: 1, quality: TIMING_SCORE[outcome.timingGrade], madeBatContact: true };
  // Under it late: the top edge, straight up, and the keeper is under it.
  if (outcome.timingGrade === 'POOR') return edge(middled, SCOOP.topEdge);
  if (outcome.timingGrade === 'PERFECT') return { ...middled, quality: 1, runs: 6, feedback: SCOOP.feedback[shot].six };
  if (outcome.timingGrade === 'GOOD') return { ...middled, runs: 4, feedback: SCOOP.feedback[shot].four };
  const runs = groundRuns(rng);
  return { ...middled, runs, feedback: award(runs) };
}
/**
 * Whether this is the ball the square drive answers: wide of off, and full
 * enough to get under. Measured off the contact point rather than the line it
 * was aimed on, because that is what the rig measures — if these two ever
 * disagreed the batter would play one stroke and be scored for another.
 */
export function squareDrivable(delivery: Delivery) {
  const contact = ballPosition(delivery, 1);
  return contact.x >= SQUARE_DRIVE.minWidth && contact.y <= SQUARE_DRIVE.maxBallY;
}
export function squareDrive(delivery: Delivery, attempt: ShotAttempt | null) {
  return !!attempt && attempt.shotType === 'COVER_LONG_OFF' && squareDrivable(delivery);
}
/**
 * Whether the square drive is going to be paid six, which is when he may play
 * it as the lofted one (`loftedSquare.ts`): the same reading of the score
 * before it is made as `suplaShot`'s, on the mode's own grade, and `slot`
 * whether the mode pays six for this ball at all.
 */
export function squareSix(delivery: Delivery, attempt: ShotAttempt | null, grade: TimingGrade, slot = true) {
  return slot && squareDrive(delivery, attempt) && grade === 'PERFECT' && delivery.style !== 'SHORT';
}
/**
 * Whether this is the ball the back-foot punch answers: up above `PUNCH.minBallY`
 * when it reaches him, which every ball short of a length is and none pitched
 * up is. Read off the contact point, as the rig reads it, so the stroke he
 * plays and the one he is scored for are the same.
 */
export function punchable(delivery: Delivery) {
  return ballPosition(delivery, 1).y > PUNCH.minBallY;
}
/** The cover drive's swipe at that ball: the punch. */
export function punch(delivery: Delivery, attempt: Pick<ShotAttempt, 'shotType'> | null) {
  return attempt?.shotType === 'COVER_LONG_OFF' && punchable(delivery);
}
/**
 * A punch that met the ball, off the grade of whichever mode is playing it:
 * see `PUNCH`. At a bouncer (`bouncer`) only ones and twos. Played across a ball on the legs (a fit under `SOLID_SHOT`) it
 * is as good as poor. In a Test nobody runs three.
 */
export function punched(outcome: ShotOutcome, rng: { next(): number }, test: boolean, bouncer = false): ShotOutcome {
  const met = { ...outcome, madeBatContact: true, punched: true };
  const ran = (runs: ShotOutcome['runs']) => ({ ...met, runs, feedback: award(runs) });
  const grade = outcome.compatibility < SOLID_SHOT ? 'POOR' : outcome.timingGrade;
  // Up at his chest it is pushed for ones and twos, and poor it is taken behind: see `PUNCH.bouncer`.
  if (bouncer) switch (grade) {
    case 'PERFECT': return ran(rng.next() < PUNCH.bouncer.two ? 2 : 1);
    case 'GOOD': return ran(!test && rng.next() < PUNCH.bouncer.goodTwo ? 2 : 1);
    case 'OK': return ran(1);
    default:
      return rng.next() < PUNCH.bouncer.caught
        ? { ...met, runs: 0, edged: true, isWicket: true, wicketType: 'CAUGHT', feedback: PUNCH.feedback.caught }
        : { ...met, runs: 1, feedback: PUNCH.feedback.edged };
  }
  switch (grade) {
    case 'PERFECT': return { ...met, runs: 4, quality: 1, feedback: PUNCH.feedback.four };
    case 'GOOD': return test ? ran(rng.next() < .5 ? 2 : 1) : ran(rng.next() < PUNCH.good.three ? 3 : 2);
    case 'OK': return test ? ran(1) : ran(rng.next() < .35 ? 2 : 1);
    default:
      return rng.next() < PUNCH.caught
        ? { ...met, runs: 0, edged: true, isWicket: true, wicketType: 'CAUGHT', feedback: PUNCH.feedback.caught }
        : { ...met, runs: 1, feedback: PUNCH.feedback.edged };
  }
}
/**
 * The flick off the pads, version two, once the bat is on the ball, off the
 * grade of whichever mode is playing it: see `FLICK`. Middled or a shade under
 * it is four along the ground; held back or mistimed, ones, twos and threes,
 * or chipped up and caught. Played across a ball it does not suit it is as
 * good as mistimed. In a Test nobody runs three.
 */
export function flicked(outcome: ShotOutcome, rng: { next(): number }, test: boolean): ShotOutcome {
  const met = { ...outcome, madeBatContact: true };
  const grade = outcome.compatibility < SOLID_SHOT ? 'POOR' : outcome.timingGrade;
  if (grade === 'PERFECT' || grade === 'GOOD') return { ...met, runs: 4, feedback: FLICK.feedback.four };
  const rules = grade === 'OK' ? FLICK.ok : FLICK.poor;
  if (rng.next() < rules.caught) return { ...met, runs: 0, aerial: true, isWicket: true, wicketType: 'CAUGHT', feedback: FLICK.feedback.caught };
  let roll = rng.next(), runs: 1 | 2 | 3 = rules.runs[rules.runs.length - 1][0];
  for (const [value, weight] of rules.runs) { roll -= weight; if (roll <= 0) { runs = value; break; } }
  if (test && runs === 3) runs = 2;
  return { ...met, runs, feedback: award(runs) };
}
/**
 * `charged` is the batter's confidence being full — the shot still has to be
 * played. `windows` are the classic ones unless a newcomer is being helped,
 * which only ever widens OK: the special strokes and the boundaries are graded
 * on PERFECT and GOOD, and those are never moved.
 */
export function resolveShot(
  delivery: Delivery, attempt: ShotAttempt | null, rng: { next(): number }, charged = false, windows: Windows = GAME.timing,
): ShotOutcome {
  return howOut(settle(delivery, attempt, rng, charged, windows), attempt, rng);
}
/**
 * Two dismissals laid over the ones a ladder has already settled, each a share
 * of a wicket that had fallen anyway (`CHOP_ON`, `RETURN_CATCH`): a cut edged
 * behind is sometimes chopped onto the stumps, and a straight drive skied and
 * held is sometimes held by the bowler. The dice are thrown only once he is
 * out, so no ball he survives is moved by them.
 */
let always = false;
/** `?howout=1`: every wicket that can be one of the two is, for looking at them. Practice. */
export function alwaysHowOut(on: boolean) { always = on; }
export function howOut(outcome: ShotOutcome, attempt: Pick<ShotAttempt, 'shotType'> | null, rng: { next(): number }): ShotOutcome {
  // Not the helicopter's skier, which goes up to the leg side, never back to the bowler.
  if (!outcome.isWicket || outcome.wicketType !== 'CAUGHT' || !attempt || outcome.fielder || outcome.steppedOut || outcome.helicopter) return outcome;
  if (attempt.shotType === 'SQUARE_CUT' && outcome.edged && (always || rng.next() >= 1 - CHOP_ON.share))
    return { ...outcome, edged: false, aerial: false, wicketType: 'BOWLED', madeBatContact: true, feedback: CHOP_ON.feedback };
  if (attempt.shotType === 'STRAIGHT' && outcome.aerial && !outcome.edged && (always || rng.next() >= 1 - RETURN_CATCH.share))
    return { ...outcome, returned: true, hangMs: undefined, feedback: RETURN_CATCH.feedback };
  return outcome;
}
function settle(
  delivery: Delivery, attempt: ShotAttempt | null, rng: { next(): number }, charged = false, windows: Windows = GAME.timing,
): ShotOutcome {
  // A scoop input with nothing to spend on it is the block it would otherwise
  // have been, here as in the rig.
  if (attempt) attempt = playedAs(delivery, attempt, charged);
  const delta = attempt ? attempt.inputTimeMs - delivery.idealContactTimeMs : null;
  const timingGrade = delta === null ? 'MISS' : gradeTiming(delta, STYLES[delivery.style].tight, windows);
  const compatibility = attempt ? fitOf(delivery, attempt.shotType) : 0;
  const quality = TIMING_SCORE[timingGrade] * compatibility;
  const madeBatContact = !!attempt && timingGrade !== 'MISS' && compatibility >= 0.25;
  const outcome: ShotOutcome = { runs: 0, isWicket: false, quality, feedback: 'DOT BALL', timingGrade,
    timingDeltaMs: delta, compatibility, madeBatContact, aerial: false };

  // Full of confidence, on the right ball, driven straight and middled: he walks
  // at it and hits it out of the ground. Mistime it and it is just the shot he
  // played, so the meter is spent only on the real thing.
  if (advanceShot(delivery, attempt, charged)) {
    return { ...outcome, runs: 6, advance: true, compatibility: 1, quality: 1, madeBatContact: true,
      feedback: attempt!.shotType === 'COVER_LONG_OFF' ? ADVANCE.coverFeedback : attempt!.shotType === 'LONG_ON' ? ADVANCE.onFeedback : ADVANCE.feedback };
  }
  // Down the pitch at the spinner, mistimed: it turns past the bat and the
  // keeper, up to the stumps, has the bails off before he is back.
  if (steppedOut(delivery, attempt, charged)) {
    return { ...outcome, runs: 0, madeBatContact: false, quality: 0, isWicket: true, wicketType: 'STUMPED', steppedOut: true,
      feedback: ADVANCE.stumpedFeedback };
  }
  // Behind the wicket, off the downward diagonals. Its own bargain from the
  // ball onwards: see `scooped`.
  const scoop = scoopShot(delivery, attempt, charged);
  if (scoop) return scooped(outcome, delivery, scoop, rng);
  // Whipped round with the wrists off a ball at his toes: see `HELI`. Missed, it is any ball he missed.
  if (attempt?.helicopter && timingGrade !== 'MISS') return helicoptered(outcome, delivery, rng);
  // Off the knee at the spinner. Middled it goes over midwicket; a shade under
  // and it still beats the field, on the bounce.
  if (slogSweep(delivery, attempt, charged)) {
    const six = timingGrade === 'PERFECT';
    return { ...outcome, runs: six ? 6 : 4, swept: true, compatibility: 1, quality: six ? 1 : TIMING_SCORE.GOOD,
      madeBatContact: true, feedback: six ? SWEEP.feedback.six : SWEEP.feedback.four };
  }
  // The same ball without the meter, or with it and mistimed: the orthodox
  // sweep. The blade stays level, so nothing goes up and nothing goes for six —
  // it is paid in singles and boundaries off the timing alone. Miss it and the
  // pads are all that is left behind the bat, which is what playing across a
  // turning ball costs.
  if (sweeps(delivery, attempt, timingGrade)) {
    // Swept at and missed, whichever way it was turning. There is no bat on the
    // ball to edge, so what is behind the bat decides: the pads, then the
    // stumps — and the leg-stump law decides which of the two it is given as.
    if (timingGrade === 'MISS') return sweptPast(outcome, delivery, rng);
    // Into him, and he has middled it to whatever degree he has. Four down to
    // one, along the ground, square of the wicket.
    if (turningIn(delivery)) {
      const runs = FLAT_SWEEP.runs[timingGrade];
      return { ...outcome, runs, sweptFlat: true, compatibility: 1, quality: TIMING_SCORE[timingGrade],
        madeBatContact: true, feedback: award(runs) };
    }
    // Turning away, and mistimed: the face is going to leg and the ball is
    // going to off, so he gets a glove on it rather than a bat and it goes up.
    // `sweeps` has already established that only a mistime reaches this.
    return { ...outcome, sweptFlat: true, aerial: true, madeBatContact: true, compatibility: 1,
      isWicket: true, wicketType: 'CAUGHT', feedback: FLAT_SWEEP.topEdge };
  }
  // Pulled off the spinner: his ball dropped short, or the arm ball read early.
  // Missed, it goes on and is judged below as any ball that beat the bat.
  if (spinPull(delivery, attempt, timingGrade) && timingGrade !== 'MISS') return spinPulled(outcome, rng);
  // Driven at his ball dropped short: four at the most, never six.
  if (droveShort(delivery, attempt) && madeBatContact) return droveShortBall(outcome, rng);
  // The cover drive's swipe at a ball short of a length: punched off the back
  // foot through cover, along the ground. Missed, a bouncer goes on through
  // to the keeper and one back of a length is beaten like any other stroke.
  if (punch(delivery, attempt) && timingGrade !== 'MISS') return punched(outcome, rng, false, delivery.style === 'SHORT');
  // A bouncer is over the stumps, so it can never bowl you — but it can only be
  // pulled, and only if it is middled, or blocked, off the back foot with the
  // bat up in front of his chest. Anything else and it flies through.
  if (delivery.style === 'SHORT') {
    if (attempt?.shotType === 'DEFEND' && DEFENCE.timing.includes(timingGrade))
      return { ...outcome, defended: true, madeBatContact: true, feedback: DEFENCE.feedback };
    if (attempt?.shotType === 'LEG' && timingGrade === 'PERFECT')
      return { ...outcome, runs: 6, feedback: award(6), compatibility: 1, quality: 1, madeBatContact: true };
    // On off stump or wider, round to fine leg off the diagonal. `playedAs`
    // has already settled that this is the ball for it.
    if (attempt?.shotType === 'HOOK' && timingGrade !== 'MISS') return hooked(outcome, rng);
    // Short and wide is the cut's ball: it sits up at chest height with room to
    // free the arms at it, and the stroke is judged on timing alone. Cutting at
    // one too close to the body is cramped, and cramped is the edge.
    if (attempt?.shotType === 'SQUARE_CUT' && cuttable(delivery) && timingGrade !== 'MISS')
      return highCutPays(squareStroke(outcome, rng, CUT), attempt, windows.perfect * (STYLES[delivery.style].tight ? GAME.fastTimingScale : 1));
    return { ...outcome, madeBatContact: false, feedback: attempt ? 'THROUGH TO THE KEEPER' : 'LEFT ALONE' };
  }
  // The block. Get the bat down in time and the ball dies at his feet: a dot,
  // and nothing off the middle of a dead bat carries to a fielder, so it can
  // never be caught. Get it down late and the ball simply goes past — and a
  // ball going past a bat that is on the stumps' line bowls him.
  if (attempt?.shotType === 'DEFEND') {
    if (DEFENCE.timing.includes(timingGrade))
      return { ...outcome, defended: true, madeBatContact: true, feedback: DEFENCE.feedback };
    if (!stumpIntersection(delivery)) return { ...outcome, madeBatContact: false, feedback: 'PLAYED AND MISSED' };
    const lbw = Math.abs(delivery.finalTargetX) < 0.12 && rng.next() < GAME.lbwChance;
    return { ...outcome, madeBatContact: false, isWicket: true, wicketType: lbw ? 'LBW' : 'BOWLED', feedback: lbw ? 'LBW!' : 'BOWLED!' };
  }
  // Run down to third man off the open face. Missed, or played across the
  // stumps, it is beaten like any other stroke, below.
  if (attempt?.shotType === 'LATE_CUT' && lateCutMeets(outcome)) return lateCut(outcome, rng, false);
  // Cut at the spinner's ball going on down the leg side: cramped.
  if (crampedCut(delivery, attempt)) return cramped(outcome, rng, 2);
  // Driven at the ball tossed up: lured out, deceived in the flight or
  // beaten by the drift. Asked before the square drive, which a flighted
  // ball wide of off is otherwise, so the drift reaches that stroke too.
  if (droveFlighted(delivery, attempt)) {
    const taken = flightedDrive(outcome, delta, rng);
    if (taken) return taken;
  }
  // Wide of off and full: the half-volley. Until now this was the one ball in
  // the game with no stroke worth full value — the cut owns the wide line but
  // only answers a short ball, so a full one left the drive's 0.9 as the
  // ceiling, and width made the easiest ball to hit score WORSE. It is now the
  // same bargain the cut offers, edge and all.
  if (squareDrive(delivery, attempt) && timingGrade !== 'MISS')
    return { ...squareStroke(outcome, rng, SQUARE_DRIVE), squared: true };
  // Worked off the pads with the wrists: four or less, on its own ladder.
  if (attempt?.flicked && madeBatContact) return flicked(outcome, rng, false);
  if (!madeBatContact) {
    if (!stumpIntersection(delivery)) return outcome;
    const lbw = attempt && Math.abs(delivery.finalTargetX) < 0.12 && rng.next() < GAME.lbwChance;
    return { ...outcome, isWicket: true, wicketType: lbw ? 'LBW' : 'BOWLED', feedback: lbw ? 'LBW!' : 'BOWLED!' };
  }
  // Poor timing skies it, and so does reaching for a shot the line does not
  // suit. A ball in the air is only ever six or a catch — never a nudged single.
  if (timingGrade === 'POOR' || compatibility < SOLID_SHOT) {
    // A cut that is not middled does not go up: the face is square to a ball
    // going across it, so it feathers off the edge and the keeper takes it.
    if (attempt?.shotType === 'SQUARE_CUT') return edge(outcome, CUT.edged);
    const taken = timingGrade === 'POOR' || rng.next() < GAME.mishitCaught;
    // A stroke played to keep the ball down that goes up anyway has not the
    // bat behind it to clear the rope: it lands inside and runs away for four.
    const runs = attempt?.grounded ? 4 : 6;
    return taken
      ? { ...outcome, aerial: true, isWicket: true, wicketType: 'CAUGHT', feedback: 'CAUGHT!' }
      : { ...outcome, aerial: true, runs, feedback: award(runs) };
  }
  // Middled it: the timing grade names the shot. A stroke played to keep the
  // ball down goes for four however well it is middled.
  if (pickupFour(delivery, attempt, timingGrade)) return { ...outcome, runs: 4, pickedUp: true, feedback: award(4) };
  if (timingGrade === 'PERFECT') return attempt?.grounded ? { ...outcome, runs: 4, feedback: award(4) } : { ...outcome, runs: 6, feedback: award(6) };
  if (timingGrade === 'GOOD') return { ...outcome, runs: 4, feedback: award(4) };
  const runs = groundRuns(rng);
  return { ...outcome, runs, feedback: award(runs) };
}
