export type BallLine = 'OUTSIDE_LEG' | 'LEG' | 'MIDDLE' | 'OFF' | 'OUTSIDE_OFF';
export type DeliveryStyle = 'NORMAL' | 'FAST' | 'EXPRESS' | 'YORKER' | 'SHORT' | 'RIB' | 'SLOWER' | 'SWING_IN' | 'SWING_OUT' | 'REVERSE_IN' | 'REVERSE_OUT' | 'OFF_SPIN' | 'LEG_SPIN' | 'ARM_BALL';
/**
 * The five scoring strokes, plus the forward defensive, plus the two scoops —
 * special strokes that only a full meter buys, played off the two downward
 * diagonals and never chosen for you.
 */
export type ShotType = 'LEG' | 'LONG_ON' | 'STRAIGHT' | 'COVER_LONG_OFF' | 'SQUARE_CUT' | 'DEFEND' | 'SCOOP' | 'REVERSE_SCOOP' | 'HOOK' | 'LATE_CUT';
export type TimingGrade = 'PERFECT' | 'GOOD' | 'OK' | 'POOR' | 'MISS';
export type WicketType = 'BOWLED' | 'LBW' | 'CAUGHT' | 'STUMPED';
/**
 * Which side of the ball a stroke was played. The magnitude of a timing error
 * says how badly it was misjudged; this says which way, and in Survive the two
 * are different mistakes with different prices — late the ball beats the bat and
 * finds the edge or the glove, early the bat is through the shot and the ball
 * goes off the top of it or on into the body.
 *
 * Classic never reads it. `gradeTiming` throws the sign away, and that is still
 * the whole of that mode's timing model.
 */
export type TimingSide = 'EARLY' | 'CLEAN' | 'LATE';
/** Where a ball that beat the bat hit the batter. */
export type BodyPart = 'HELMET' | 'RIBS' | 'GLOVES' | 'THIGH';
/** How a Survive innings finished. Classic innings have no ending but the score. */
export type Ending = 'CHASED' | 'DRAWN' | 'BOWLED_OUT' | 'RETIRED';
export type GamePhase = 'START' | 'READY' | 'BOWLER_RUNUP' | 'BALL_IN_FLIGHT' | 'SHOT_RESOLVE' | 'RESULT' | 'INNINGS_END' | 'PAUSED';
export interface Delivery {
  line: BallLine; style: DeliveryStyle; speedKph: number;
  baseTargetX: number; finalTargetX: number; bounceZ: number;
  /** How steeply the ball climbs off the pitch: low skids a yorker in, high rears a bouncer up. */
  rise: number;
  durationMs: number; releaseTimeMs: number; idealContactTimeMs: number;
  /**
   * How much of its way to the pitch a swinging ball holds its line before it
   * starts to move, as a fraction. Absent is nought — the gentle curve from the
   * hand every mode had — and the Marathon's later levels set it.
   */
  late?: number;
  /** Bowled by the Marathon's express bowler, whatever its length. */
  express?: boolean;
  /** Bowled by Super10's death bowler, whatever its length. */
  death?: boolean;
  /**
   * Bowled round the wicket: from his right of the stumps, the ball leaving
   * his hand out wide and angling in. Only how it is drawn changes; see
   * `drawnAt`.
   */
  round?: boolean;
  /** The spinner's ball dropped short, up at the waist: see `DRAGGED`. */
  dragged?: boolean;
  /** The spinner's ball tossed up, high, slower and dipping: see `FLIGHT`. */
  flighted?: boolean;
  /** The fuller ball, a half-volley at the shin: see `FULLER`. */
  full?: boolean;
}
export interface ShotAttempt {
  shotType: ShotType; inputTimeMs: number;
  /**
   * Played to keep the ball down: middled, it goes along the ground for four
   * rather than over the top for six. The cover drive's versions two
   * to four (`CoverVersion`).
   */
  grounded?: boolean;
  /**
   * The flick's version two, worked off the pads: four or nothing like it,
   * scored on its own ladder (`FLICK`) in every mode.
   */
  flicked?: boolean;
  /** The square cut's version two at a bouncer, over his head: four, and six only dead on time (`highCutPays`). */
  highCut?: boolean;
  /** Played as the helicopter (`helicopterBall`): its own ladder, `helicoptered`. */
  helicopter?: boolean;
  /** Which way the swipe went, degrees off straight up the batter's way round; none off a key. Super10 steers by it. */
  swipe?: number;
}
export interface ShotOutcome {
  runs: 0 | 1 | 2 | 3 | 4 | 6; isWicket: boolean; wicketType?: WicketType;
  quality: number; feedback: string; timingGrade: TimingGrade;
  timingDeltaMs: number | null; compatibility: number; madeBatContact: boolean;
  /** Mistimed contact that goes up: the result is only known when it lands. */
  aerial: boolean;
  /** Charged down the pitch and hit out of the ground. */
  advance?: boolean;
  /**
   * Down the pitch at the spinner and beaten by the turn: the charge's input
   * at his turning ball, mistimed, and stumped (`steppedOut`). He charges
   * whatever came of it, so the scene leaves him where the charge took him.
   */
  steppedOut?: boolean;
  /** Slog-swept off the knee, over midwicket. Six middled, four on the bounce. */
  swept?: boolean;
  /** Scooped or reverse-scooped behind the wicket, whatever came of it. Spends the meter. */
  scooped?: boolean;
  /** Hooked off a bouncer, whatever came of it: struck out in front, so it goes up over him to fine leg. */
  hooked?: boolean;
  /** Driven square of the wicket off the front foot, rather than through cover. */
  squared?: boolean;
  /** Punched off the back foot at a ball short of a length: through cover, along the ground. */
  punched?: boolean;
  /** Swept along the ground, square of the wicket: the orthodox sweep. */
  sweptFlat?: boolean;
  /** Pulled off the spinner, between midwicket and square leg: see `SPIN_PULL`. */
  spinPulled?: boolean;
  /** Over the infield and away for four: the spinner's ball picked up off the pads, middled (`pickupFour`), and the lofted cut at a bouncer (`highCutPays`). */
  pickedUp?: boolean;
  /** Hit back to the bowler and held: caught and bowled (`RETURN_CATCH`). */
  returned?: boolean;
  /** Whipped round with the wrists off a ball at his toes, over midwicket: see `HELI`. */
  helicopter?: boolean;
  /** Killed under the eyes: it goes nowhere, and it cannot be caught. */
  defended?: boolean;
  /** Feathered off the face of the bat and taken by the keeper. */
  edged?: boolean;
  /** Off the inside edge onto his own pad: it drops dead at his feet. */
  padded?: boolean;
  /** Late cut and met: run down along the ground to third man, or edged behind. */
  lateCut?: boolean;
  /** Which side of the ball it was played, where a rule read the sign. */
  side?: TimingSide;
  /** A ball that missed the bat and hit the batter instead. Survive only. */
  hit?: { where: BodyPart; damage: number };
  /** How long a skied ball should hang before it is judged. Defaults to the classic hang. */
  hangMs?: number;
  /** Skied, reached, and put down: the fielder gets hands to it and it does not stick. */
  dropped?: boolean;
  /**
   * Put down on the rope and run on over it: a skier that fell safe for four,
   * shown that way by the catch camera (`spillable` in `catch-cam.ts`). The
   * four is the four it was; only the picture changes.
   */
  spilled?: boolean;
  /**
   * Super10: a fielder got to it — stopped it in the ring, cut it off or saved
   * it on the rope, or caught it there (`isWicket` says so). Where he stands,
   * in degrees off straight and metres from the bat, and what he is called.
   */
  fielder?: { name: string; angle: number; distance: number; deep: boolean; how: 'stopped' | 'cut' | 'saved' | 'caught' };
  /** Super10: steered into the outer third of its zone and reached for, so it went up off the toe however it was timed (`fieldRules`). */
  stretched?: boolean;
  /** Super10: where the stroke was steered, in degrees off straight, before the timing bends it. */
  angle?: number;
}
