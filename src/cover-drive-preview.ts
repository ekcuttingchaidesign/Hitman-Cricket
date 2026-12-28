/**
 * The cover drive on its own, for reworking it: the game's `Batter`, a right-
 * hander, playing the one stroke against a ball that comes down the pitch, is
 * met at the red marker and goes off through the covers. Beside it, the other
 * stroke played off the same input: the charge over cover, the special one,
 * down the pitch at a ball on the stumps and over extra cover for six.
 *
 * The rig is authored in a frame where he bats left-handed; `GameScene` mirrors
 * the stage to make him right-handed, and this does the same (`world`), so what
 * is seen here is what a player sees. `shot-preview.ts` does not, which is why
 * every stroke there is a left-hander's.
 *
 * Isolated from `Game` like that page: nothing is scored, sent or counted.
 * `scripts/cover-drive-artifact.mjs` bundles it into one HTML file.
 */
import * as THREE from 'three';
import { TALL_HOP, HIGH_CUT, CUT_V2, CUT_V2_CONTACT_MS, CUT_V2_MEETS_AT, CUT_V2_TOTAL_MS } from './entities/cut';
import { LOFT_SQUARE, LOFT_SQUARE_CONTACT_MS, LOFT_SQUARE_MEETS_AT, LOFT_SQUARE_TOTAL_MS } from './entities/loftedSquare';
import { SQUARE, SQUARE_DRIVE_CONTACT_MS, SQUARE_DRIVE_TOTAL_MS, SQUARE_MEETS_AT } from './entities/squareDrive';
import { PULL_CLOCK, PULL_STUDY, PULL_V3_CONTACT_MS, PULL_V3_MEETS_AT, PULL_V3_TOTAL_MS } from './entities/pull';
import { REVERSE_CLOCK, REVERSE_CONTACT_MS, REVERSE_MEETS_AT, REVERSE_STUDY, REVERSE_TOTAL_MS, SCOOP_CLOCK, SCOOP_CONTACT_MS, SCOOP_MEETS_AT, SCOOP_STUDY, SCOOP_TOTAL_MS } from './entities/scoops';
import { SLOG_STUDY, SLOG_V2_CLOCK, SLOG_V2_CONTACT_MS, SLOG_V2_MEETS_AT, SLOG_V2_TOTAL_MS } from './entities/slog';
import { studyFinish, studyMoment } from './entities/studyClock';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { Batter, CLIP_VERSION, type CoverVersion, COVER_DRIVE_MEETS_AT, PUNCH_CONTACT_MS, PUNCH_HOLD_MS, PUNCH_MEETS_AT, DEFENCE_BACK_CONTACT_MS, DEFENCE_BACK_MEETS_AT, DEFENCE_FRONT_CONTACT_MS, DEFENCE_FRONT_MEETS_AT,PULL_CONTACT_MS, PULL_LOAD_MS, PULL_MEETS_AT, PULL_V1_CONTACT_MS, PULL_V1_HOLD_MS, PULL_V1_LOAD_MS, SLOG_CLOCK, SLOG_HOLD_MS, SLOG_MEETS_AT, SWEEP_CONTACT_MS, ON_DRIVE_MEETS_AT, CHARGE_CLOCK, CHARGE_CONTACT_MS, CHARGE_MEETS_AT, HOOK_CONTACT_MS, HOOK_HOLD_MS, HOOK_LOAD_MS, HOOK_MEETS_AT, LOFT_V2_CLOCK, LATE_CUT_CONTACT_MS, LATE_CUT_LOAD_MS, LATE_CUT_MEETS_AT, SPIN_PULL_CONTACT_MS, SPIN_PULL_HOLD_MS, SPIN_PULL_MEETS_AT, STROKE_CONTACT_MS, STROKE_DURATION_MS, FLICK_CLOCK, FLICK_HOLD_MS, FLICK_MEETS_AT, FLICK_V3_CLOCK, FLICK_V3_CONTACT_MS, FLICK_V3_HOLD_MS, FLICK_V3_MEETS_AT, STRAIGHT_V2_CLOCK, STRAIGHT_V2_MEETS_AT, STRAIGHT_CHARGE_HOLD } from './entities/Batter';
import { BLOCKED, BLOCKED_CONTACT_MS, BLOCKED_MEETS_AT, BLOCKED_TOTAL_MS } from './entities/frontDefence';
import { PUNCHED, PUNCHED_CONTACT_MS, PUNCHED_MEETS_AT, PUNCHED_TOTAL_MS } from './entities/punch';
import { STOOD, STOOD_CONTACT_MS, STOOD_MEETS_AT, STOOD_TOTAL_MS } from './entities/backDefence';
import { WHIRL, WHIRL_CONTACT_MS, WHIRL_MEETS_AT, WHIRL_TOTAL_MS } from './entities/whirl';
import { HOOKED, HOOKED_CONTACT_MS, HOOKED_LINE, HOOKED_MEETS_AT, HOOKED_TOTAL_MS } from './entities/hook';
import { ON, ON_CONTACT_MS, ON_LINE, ON_MEETS_AT, ON_TOTAL_MS } from './entities/onDrive';
import { STEP_OUT, STEP_OUT_CONTACT_MS, STEP_OUT_MEETS_AT, STEP_OUT_TOTAL_MS } from './entities/stepOut';
import { SWEPT, SWEPT_CONTACT_MS, SWEPT_LINE, SWEPT_MEETS_AT, SWEPT_TOTAL_MS } from './entities/sweep';
import { WRIST, WRIST_CONTACT_MS, WRIST_MEETS_AT, WRIST_TOTAL_MS } from './entities/wristFlick';
import { SPIN_CUT_CONTACT_MS, SPIN_CUT_MEETS_AT, SPIN_CUT_TOTAL_MS, SPIN_CUT_V2_MEETS_AT } from './entities/spinCut';
import { SUPLA, SUPLA_CONTACT_MS, SUPLA_MEETS_AT, SUPLA_TOTAL_MS, suplaTime } from './entities/supla';
import { COVER, COVER_CONTACT_MS, COVER_TOTAL_MS, coverMoment } from './entities/cover';
import { LOFTED, LOFTED_CONTACT_MS, LOFTED_TOTAL_MS } from './entities/lofted';
import { PICKUP, PICKUP_CONTACT_MS, PICKUP_MEETS_AT, PICKUP_TOTAL_MS } from './entities/pickup';
import { ADVANCE, GAME, LINE_X, PUNCH, SHOT_ANGLES, SQUARE_DRIVE, STYLES, DRAGGED, SPIN_PULL } from './config/gameplay';
import { buildWicket } from './scene/wicket';
import type { ShotType } from './game/types';
import { DEFAULT_GLOVE, GLOVES, gloveOf } from './entities/gloves';

/** Ball time before the swing starts, so the delivery can be seen arriving. */
const LEAD_MS = 260;
/**
 * The two strokes off the cover input, each at the ball the game plays it at,
 * on its own clock, and with where the ball goes off the bat.
 */
interface Stroke {
  label: string; shot: ShotType; charging: boolean; lofted?: boolean;
  /** Played the same in every version: the on drive has only the one. */
  single?: boolean;
  /** The cut at a spinner, room made by stepping away to leg. */
  spinCut?: boolean;
  /** The pull off the spinner, at his ball dropped short. */
  spinPull?: boolean;
  /** The slog sweep, on the knee. */
  sweeping?: boolean;
  /** The orthodox sweep, the bat laid flat. */
  levelled?: boolean;
  /** The on drive, the sweep or the hook off its slow-motion clip (`CLIP_VERSION`). */
  clip?: boolean;
  /** Which version of the pull, whatever the version buttons say. */
  pullVersion?: 1 | 2 | 4;
  /** And of the slog sweep: 4 asks for its version two (`slogSwing`), as it does for the pull's version three. */
  slogVersion?: 1 | 4;
  /** And of the flick. */
  flickVersion?: 1 | 2 | 3 | 4;
  /** And of the cover drive, or the straight drive along the ground: there 3 asks for the study's (`straightSwing`). */
  driveVersion?: CoverVersion;
  /** The helicopter, off the straight drive's swipe. */
  helicopter?: boolean;
  /** Where the ball is met, in the rig's frame. */
  ball: { x: number; y: number; z: number };
  contact: number; end: number; bounceZ: number;
  phases: readonly (readonly [string, number])[];
  /** Off the bat: speed along the ground, its line from straight, and how fast it climbs. */
  out: { speed: number; angle: number; climb: number };
  facts: [string, string]; note: string;
}
/**
 * The fuller ball proposed for the fast bowlers: pitched between the yorker
 * and a length, a half-volley that reaches the bat at the shin. Only here
 * until it is agreed; the game does not bowl it yet.
 */
const FULLER = { bounce: 3.4, rise: .72, y: .09 + .72 * .36 } as const;
/** When a moment of the Supla shot's own clock comes after the swipe, its wind-up hurried. */
const suplaAt = (ms: number) => { let t = 0; while (t < SUPLA_TOTAL_MS && suplaTime(t) < ms) t++; return t; };
/** The clock of the cover drive's versions two and four, which are studies of it (`cover.ts`). */
const COVER_STUDY = (finish: string) => ({ contact: COVER_CONTACT_MS, end: COVER_TOTAL_MS, facts: ['full, off stump', `${COVER_TOTAL_MS} ms`] as [string, string],
  phases: [['Stance', -LEAD_MS], ['Stride', coverMoment(COVER.gather)], ['Plant', coverMoment(COVER.plant)], ['Contact', COVER_CONTACT_MS], ['Long arms', coverMoment(COVER.reach)],
    [finish, coverMoment(COVER.finish)], ['Held', coverMoment(COVER.hold)], ['Bat down', coverMoment(COVER.recover)], ['Home', COVER_TOTAL_MS]] as [string, number][] });
const STROKES: Record<string, Stroke> = {
  pickup: {
    label: 'Pick-up Six', shot: 'LEG', charging: false, lofted: true, single: true, flickVersion: 2, ball: { x: LINE_X.LEG, y: .56, z: GAME.contactZ + PICKUP_MEETS_AT },
    contact: PICKUP_CONTACT_MS, end: PICKUP_TOTAL_MS, bounceZ: 8.3,
    phases: [['Stance', -LEAD_MS], ['Stride, bat up', PICKUP_CONTACT_MS + PICKUP.top], ['Bat level', PICKUP_CONTACT_MS + PICKUP.level], ['Contact', PICKUP_CONTACT_MS], ['Long arms', PICKUP_CONTACT_MS + PICKUP.long],
      ['Flat', PICKUP_CONTACT_MS + PICKUP.flat], ['On one leg', PICKUP_CONTACT_MS + PICKUP.kick], ['Finish', PICKUP_CONTACT_MS + PICKUP.finish], ['Down in front', PICKUP_CONTACT_MS + PICKUP.land], ['Home', PICKUP_CONTACT_MS + 960]],
    out: { speed: .028, angle: THREE.MathUtils.degToRad(SHOT_ANGLES.LEG), climb: .016 },
    facts: ['full, leg stump', `${PICKUP_TOTAL_MS} ms`],
    note: 'The pick-up six, read from a clip that shows the one ball from the bowler\'s end, square on the leg side in slow motion, and from behind the stumps. Half of version one\'s sixes are this, the other half the Supla shot. A long stride down the pitch, the bat upright at the ball out in front of the front pad, his head over to the off side; then picked up with the wrists, both arms long. The back leg kicks up behind him until he is all on the front foot, the hands stop in front of his face with the bat across the front of the helmet, never wrapped, and the back foot swings through and lands in front.',
  },
  supla: {
    label: 'Supla Shot', shot: 'LEG', charging: false, lofted: true, single: true, flickVersion: 1, ball: { x: LINE_X.LEG, y: .56, z: GAME.contactZ + SUPLA_MEETS_AT },
    contact: SUPLA_CONTACT_MS, end: SUPLA_TOTAL_MS, bounceZ: 8.3,
    phases: [['Stance', -LEAD_MS], ['Across', suplaAt(SUPLA.across)], ['Dip', suplaAt(SUPLA.dip)], ['Backlift', suplaAt(SUPLA.load)], ['Contact', SUPLA_CONTACT_MS],
      ['Whip', suplaAt(SUPLA.lift)], ['Wrap', suplaAt(SUPLA.wrap)], ['Hop', suplaAt(SUPLA.hop)], ['Land', suplaAt(SUPLA.land)], ['Home', suplaAt(SUPLA.gather)]],
    out: { speed: .028, angle: THREE.MathUtils.degToRad(SHOT_ANGLES.LEG), climb: .016 },
    facts: ['full, leg stump', `${SUPLA_TOTAL_MS} ms`],
    note: 'The Supla shot, Astra\'s rig from a clip filmed at the bowler\'s end: what version one of the flick is when it is hit for six, and only then. The back boot goes across and he dips with the hands beside the pad, the bat cocked up at 120 ms; the wrists whip it through the ball at 240 without a pause, up to leg and round behind the helmet by 470, the curved back of the blade to his head; and only then the front knee comes up and he hops onto a wider stance. From the top of the backlift on every pose is at the study\'s own speed. The wind-up is hurried, since the game has only the time from the swipe to the ball, the hands go down to the ball the game bowls, lower than the clip\'s, and the wrap is 5 cm further off his head, which here is its full size.',
  },
  heli: {
    label: 'Helicopter', shot: 'STRAIGHT', charging: false, single: true, helicopter: true, clip: true, ball: { x: LINE_X.MIDDLE, y: .19, z: GAME.contactZ + WHIRL_MEETS_AT },
    contact: WHIRL_CONTACT_MS, end: WHIRL_TOTAL_MS, bounceZ: STYLES.YORKER.bounce!,
    phases: [['Stance', -LEAD_MS], ['Bat up, legs wide', WHIRL.up], ['Bat level behind', WHIRL.level], ['Coming down', WHIRL.down], ['Contact', WHIRL_CONTACT_MS], ['Between the legs', WHIRL.through], ['Out in front', WHIRL.across], ['Swinging up', WHIRL.rise], ['Over his head', WHIRL.over], ['Round the back', WHIRL.finish], ['Home', 980]],
    out: { speed: .03, angle: THREE.MathUtils.degToRad(-40), climb: .019 },
    facts: ['yorker, middle stump', `${WHIRL_TOTAL_MS} ms`],
    note: 'Read from a super slow motion clip shot from the bowler\'s end. The front leg is cleared out to leg and he stands wide on it, leaning back over the back foot. The bat drops level behind him, comes down between his legs on to the ball with the flat to the bowler, and swings on up the way the ball went and over his head, the front boot sliding further out on its heel.',
  },
  heliFull: {
    label: 'Helicopter · fuller ball', shot: 'STRAIGHT', charging: false, single: true, helicopter: true, clip: true, ball: { x: LINE_X.LEG, y: FULLER.y, z: GAME.contactZ + WHIRL_MEETS_AT },
    contact: WHIRL_CONTACT_MS, end: WHIRL_TOTAL_MS, bounceZ: FULLER.bounce,
    phases: [['Stance', -LEAD_MS], ['Bat up, legs wide', WHIRL.up], ['Bat level behind', WHIRL.level], ['Coming down', WHIRL.down], ['Contact', WHIRL_CONTACT_MS], ['Between the legs', WHIRL.through], ['Out in front', WHIRL.across], ['Swinging up', WHIRL.rise], ['Over his head', WHIRL.over], ['Round the back', WHIRL.finish], ['Home', 980]],
    out: { speed: .03, angle: THREE.MathUtils.degToRad(-40), climb: .019 },
    facts: ['fuller ball, leg stump', `${WHIRL_TOTAL_MS} ms`],
    note: 'Read from a super slow motion clip shot from the bowler\'s end. The front leg is cleared out to leg and he stands wide on it, leaning back over the back foot. The bat drops level behind him, comes down between his legs on to the ball with the flat to the bowler, and swings on up the way the ball went and over his head, the front boot sliding further out on its heel.',
  },
  fullStraight: {
    label: 'Fuller ball · straight drive', shot: 'STRAIGHT', charging: false, single: true, ball: { x: LINE_X.MIDDLE, y: FULLER.y, z: GAME.contactZ },
    contact: STROKE_CONTACT_MS, end: STROKE_DURATION_MS, bounceZ: FULLER.bounce,
    phases: [['Stance', -LEAD_MS], ['Backlift', -60], ['Plant', 55], ['Contact', STROKE_CONTACT_MS], ['Through', 220], ['Finish', 410], ['Home', 600]],
    out: { speed: .024, angle: 0, climb: 0 },
    facts: ['the new fuller ball, middle stump', `${STROKE_DURATION_MS} ms`],
    note: 'The new fuller ball met with the game\'s own straight drive, for seeing the length against a stroke already known: it pitches 2.1 m in front of the bat and is met on the half-volley at shin height, lower than a length ball\'s knee height and well above a yorker.',
  },
  blockNew: {
    label: 'Front-foot defence · version 2', shot: 'DEFEND', charging: false, single: true, clip: true, ball: { x: LINE_X.MIDDLE, y: .54, z: GAME.contactZ + BLOCKED_MEETS_AT },
    contact: BLOCKED_CONTACT_MS, end: BLOCKED_TOTAL_MS, bounceZ: 3.5,
    phases: [['Stance', -LEAD_MS], ['Bat up, bent low', BLOCKED.up], ['Stepping out', BLOCKED.back], ['Bat level behind', BLOCKED.level], ['Contact', BLOCKED_CONTACT_MS], ['Soft hands', BLOCKED.give], ['Held', 420], ['Home', 780]],
    out: { speed: .003, angle: THREE.MathUtils.degToRad(10), climb: 0 },
    facts: ['full or a good length', `${BLOCKED_TOTAL_MS} ms`],
    note: 'Read from a slow motion net clip shot from the bowler\'s end and square on the off side. Bent low with the bat stood up behind his hands, he steps to the pitch of the ball, the front knee bent and the back leg trailing on its toe. The hands go out ahead of the pad with the blade behind them, so the flat looks down at the ball, the top elbow up level with his helmet. The blade lies back a little under his hands after it, and he holds it there.',
  },
  backBlockNew: {
    label: 'Back-foot defence · version 2', shot: 'DEFEND', charging: false, single: true, clip: true, ball: { x: LINE_X.MIDDLE, y: .81, z: GAME.contactZ + STOOD_MEETS_AT },
    contact: STOOD_CONTACT_MS, end: STOOD_TOTAL_MS, bounceZ: STYLES.RIB.bounce!,
    phases: [['Stance', -LEAD_MS], ['Back and across', STOOD.load], ['Bat level behind', STOOD.level], ['Coming down', STOOD.down], ['Contact', STOOD_CONTACT_MS], ['Feet together', STOOD.finish], ['Held', 480], ['Home', 780]],
    out: { speed: .003, angle: THREE.MathUtils.degToRad(10), climb: 0 },
    facts: ['back of a length', `${STOOD_TOTAL_MS} ms`],
    note: 'Read from a slow motion net clip shot from the bowler\'s end and from behind the stumps. The back foot goes back and across and he sinks wide on it, the bat stood up by his back shoulder. He stands up out of it, the bat dropping behind his hands and down straight in front of him, and meets the ball late under his eyes, the top elbow as high as his helmet. The front foot is drawn back beside the other, and he holds it, up tall.',
  },
  backBlockHigh: {
    label: 'Back-foot defence · bouncer', shot: 'DEFEND', charging: false, single: true, clip: true, ball: { x: LINE_X.MIDDLE, y: 1.13, z: GAME.contactZ + STOOD_MEETS_AT },
    contact: STOOD_CONTACT_MS, end: STOOD_TOTAL_MS, bounceZ: STYLES.SHORT.bounce!,
    phases: [['Stance', -LEAD_MS], ['Back and across', STOOD.load], ['Bat level behind', STOOD.level], ['Coming down', STOOD.down], ['Contact', STOOD_CONTACT_MS], ['Feet together', STOOD.finish], ['Held', 480], ['Home', 780]],
    out: { speed: .003, angle: THREE.MathUtils.degToRad(10), climb: 0 },
    facts: ['bouncer', `${STOOD_TOTAL_MS} ms`],
    note: 'Read from a slow motion net clip shot from the bowler\'s end and from behind the stumps. The back foot goes back and across and he sinks wide on it, the bat stood up by his back shoulder. He stands up out of it, the bat dropping behind his hands and down straight in front of him, and meets the ball late under his eyes, the top elbow as high as his helmet. The front foot is drawn back beside the other, and he holds it, up tall.',
  },
  block: {
    label: 'Front-foot defence', shot: 'DEFEND', charging: false, single: true, ball: { x: LINE_X.MIDDLE, y: .54, z: GAME.contactZ + DEFENCE_FRONT_MEETS_AT },
    contact: DEFENCE_FRONT_CONTACT_MS, end: STROKE_DURATION_MS, bounceZ: 3.5,
    phases: [['Stance', -LEAD_MS], ['Press', 60], ['Contact', DEFENCE_FRONT_CONTACT_MS], ['Give', 240], ['Held', 400], ['Home', 670]],
    out: { speed: .003, angle: THREE.MathUtils.degToRad(10), climb: 0 },
    facts: ['full or a good length', `${STROKE_DURATION_MS} ms`],
    note: 'The forward defence, off the swipe straight down or S at a ball pitched up: from a net session filmed from the bowler\'s end and square on the off side. A long stride to the pitch of the ball, the front knee bent and his head over it, the back leg long behind him on its toe. The bat comes down straight beside the front pad with the handle ahead of the blade, so the face looks down at the ball, the top elbow up and the bottom hand soft, and the ball is met at 130 ms 26 cm further down the pitch than a drive, under his eyes, and dropped dead. Held there to 560, the elbow let down first, then home.',
  },
  backBlock: {
    label: 'Back-foot defence', shot: 'DEFEND', charging: false, single: true, ball: { x: LINE_X.MIDDLE, y: .81, z: GAME.contactZ + DEFENCE_BACK_MEETS_AT },
    contact: DEFENCE_BACK_CONTACT_MS, end: STROKE_DURATION_MS, bounceZ: STYLES.RIB.bounce!,
    phases: [['Stance', -LEAD_MS], ['Back and across', 75], ['Contact', DEFENCE_BACK_CONTACT_MS], ['Give', 260], ['Held', 400], ['Home', 670]],
    out: { speed: .003, angle: THREE.MathUtils.degToRad(10), climb: 0 },
    facts: ['back of a length or a bouncer', `${STROKE_DURATION_MS} ms`],
    note: 'The back-foot defence, off the same swipe at a ball short of a length or a bouncer: from a net session filmed from behind on the off side and from the bowler\'s end. The back foot goes back and across towards off stump and the front foot is drawn back beside it, and he stands up tall, chest half open to the bowler. The bat comes down straight in front of him, the top hand up by his chest and its elbow high, the face angled down, and the ball is met late at 150 ms, 12 cm back towards the stumps, at whatever height it arrives: off a length at his hip, a bouncer at his chest, the bat lifted with the hands to meet it. Dropped dead at his feet, held to 560, then home. A bouncer used to go through him; it is blocked now.',
  },
  punchNew: {
    label: 'Back-foot punch · version 2', shot: 'COVER_LONG_OFF', charging: false, single: true, clip: true, ball: { x: LINE_X.OFF, y: .81, z: GAME.contactZ + PUNCHED_MEETS_AT },
    contact: PUNCHED_CONTACT_MS, end: PUNCHED_TOTAL_MS, bounceZ: STYLES.RIB.bounce!,
    phases: [['Stance', -LEAD_MS], ['Back, bat up', PUNCHED.top], ['Bat level behind', PUNCHED.level], ['Contact', PUNCHED_CONTACT_MS], ['Through', PUNCHED.through], ['Finish', PUNCHED.finish], ['Held', 480], ['Home', 860]],
    out: { speed: .026, angle: THREE.MathUtils.degToRad(PUNCH.angle), climb: 0 },
    facts: ['back of a length', `${PUNCHED_TOTAL_MS} ms`],
    note: 'Read from a slow motion net clip shot from the bowler\'s end and from behind the stumps. The back foot goes back and across while the bat is stood straight up by his back shoulder, the front foot left wide of it. The bat drops level behind his hands and comes down straight, the hands ahead of the blade, and he meets the ball late beside his back pad on the flat, his hands close to his chest and the bottom elbow in by his ribs, the face to cover. Then he drives up tall off the back foot, the toe swinging out towards cover and the hands going up past his face to stop just over the helmet, the top elbow highest and the blade hanging out to off, while the front foot is drawn back towards the other on its toe.',
  },
  punchHigh: {
    label: 'Back-foot punch · version 2, bouncer', shot: 'COVER_LONG_OFF', charging: false, single: true, clip: true, ball: { x: LINE_X.OFF, y: 1.13, z: GAME.contactZ + PUNCHED_MEETS_AT },
    contact: PUNCHED_CONTACT_MS, end: PUNCHED_TOTAL_MS, bounceZ: STYLES.SHORT.bounce!,
    phases: [['Stance', -LEAD_MS], ['Back, bat up', PUNCHED.top], ['Bat level behind', PUNCHED.level], ['Contact', PUNCHED_CONTACT_MS], ['Through', PUNCHED.through], ['Finish', PUNCHED.finish], ['Held', 480], ['Home', 860]],
    out: { speed: .026, angle: THREE.MathUtils.degToRad(PUNCH.angle), climb: 0 },
    facts: ['bouncer', `${PUNCHED_TOTAL_MS} ms`],
    note: 'Read from a slow motion net clip shot from the bowler\'s end and from behind the stumps. The back foot goes back and across while the bat is stood straight up by his back shoulder, the front foot left wide of it. The bat drops level behind his hands and comes down straight, the hands ahead of the blade, and he meets the ball late beside his back pad on the flat, his hands close to his chest and the bottom elbow in by his ribs, the face to cover. Then he drives up tall off the back foot, the toe swinging out towards cover and the hands going up past his face to stop just over the helmet, the top elbow highest and the blade hanging out to off, while the front foot is drawn back towards the other on its toe.',
  },
  punch: {
    label: 'Back-foot punch · version 1', shot: 'COVER_LONG_OFF', charging: false, single: true, ball: { x: LINE_X.OFF, y: .81, z: GAME.contactZ + PUNCH_MEETS_AT },
    contact: PUNCH_CONTACT_MS, end: STROKE_DURATION_MS + PUNCH_HOLD_MS, bounceZ: STYLES.RIB.bounce!,
    phases: [['Stance', -LEAD_MS], ['Step back', 80], ['Contact', PUNCH_CONTACT_MS], ['Through', 240], ['Finish', 330], ['Home', 520 + PUNCH_HOLD_MS]],
    out: { speed: .026, angle: THREE.MathUtils.degToRad(PUNCH.angle), climb: 0 },
    facts: ['back of a length or a bouncer', `${STROKE_DURATION_MS + PUNCH_HOLD_MS} ms`],
    note: 'The back-foot punch, off the cover drive\'s swipe (or W and D) at a ball short of a length, from two net sessions filmed in slow motion. The back foot takes a step straight back towards the stumps and he stands up tall on it, the bat taken up high. It comes down straight, the hands close in front of the front hip, and meets the ball at 150 ms by the front thigh, the face to cover and the handle a little ahead so it stays down. Then it is driven: the toe swings out towards cover, the hands come up close to him, by his chest and then up by his face with the top elbow high, where the stroke stops at 330 ms, and the front foot slides back to close the gap with the back one, so he finishes with his feet together and the bat leant out towards cover. The face is turned to cover in the pick-up and never again: the wrists never roll it. Held, then home in one movement. Back of a length it goes through cover along the ground, four middled and never six; a bouncer, met up the face at his chest, is only pushed for a single or two, and caught behind when it is poor.',
  },
  straight: {
    label: 'Straight drive v1 · classic', shot: 'STRAIGHT', charging: false, single: true, ball: { x: LINE_X.MIDDLE, y: .54, z: GAME.contactZ },
    contact: STROKE_CONTACT_MS, end: STROKE_DURATION_MS, bounceZ: 3.5,
    phases: [['Stance', -LEAD_MS], ['Backlift', -60], ['Plant', 55], ['Contact', STROKE_CONTACT_MS], ['Through', 220], ['Finish', 410], ['Home', 600]],
    out: { speed: .024, angle: 0, climb: 0 },
    facts: ['full, middle stump', `${STROKE_DURATION_MS} ms`],
    note: 'Version one, the classic, played twice in ten: off the swipe straight up or W, a stride down the line, the bat coming down straight under his eyes, the ball met beside the front pad and the arms out long back past the bowler, the finish high with the blade pointing up the ground after the ball.',
  },
  straight2: {
    label: 'Straight drive v2', shot: 'STRAIGHT', charging: false, single: true, driveVersion: 3, ball: { x: LINE_X.MIDDLE, y: .54, z: GAME.contactZ + STRAIGHT_V2_MEETS_AT },
    contact: STROKE_CONTACT_MS, end: STROKE_DURATION_MS, bounceZ: 3.5,
    phases: [['Stance', -LEAD_MS], ['Plant', Math.round(STRAIGHT_V2_CLOCK.plant)], ['Drop', Math.round(STRAIGHT_V2_CLOCK.drop)], ['Contact', STROKE_CONTACT_MS],
      ['Lift', Math.round(STRAIGHT_V2_CLOCK.lift)], ['Finish', Math.round(STRAIGHT_V2_CLOCK.finish)], ['Home', Math.round(STRAIGHT_V2_CLOCK.hold)]],
    out: { speed: .024, angle: 0, climb: 0 },
    facts: ['full, middle stump', `${STROKE_DURATION_MS} ms`],
    note: 'Version two, played eight times in ten: Astra\'s study of a straight drive, from two recordings of it, behind the bowler and side on in slow motion, on the game\'s clock. The front foot floats as the bat goes up, strides down the line and is planted at 56 ms as the blade passes through level, and stays planted; the back foot pivots on its toe. The hands lead the bat down close to the pad, and the ball is met at 110 beside the front pad, under his eyes, 36 cm further down the pitch than the classic meets it: the bat vertical to the bowler, its handle just ahead of the blade side on, the top elbow high. Then the arms lift it up the line with the face still to the bowler, the back heel peeling up only now, to a compact high finish at 302: the gloves up by the helmet and the toe 39 degrees forward of vertical, below the hands, no wrap. Held to 530, then lowered, gathered, the front foot drawn back, and home into his guard at 940. The four is the same four as version one\'s: only the picture changes.',
  },
  flick3: {
    label: 'Back-foot flick', shot: 'LEG', charging: false, single: true, flickVersion: 3, ball: { x: LINE_X.LEG, y: .81, z: GAME.contactZ + FLICK_V3_MEETS_AT },
    contact: FLICK_V3_CONTACT_MS, end: STROKE_DURATION_MS + FLICK_V3_HOLD_MS, bounceZ: STYLES.RIB.bounce!,
    phases: [['Stance', -LEAD_MS], ['Back and across', FLICK_V3_CLOCK.load], ['Contact', FLICK_V3_CONTACT_MS], ['Lift', FLICK_V3_CLOCK.lift], ['Across', FLICK_V3_CLOCK.across],
      ['Finish', FLICK_V3_CLOCK.finish], ['Home', FLICK_V3_CLOCK.hold + FLICK_V3_HOLD_MS]],
    out: { speed: .026, angle: THREE.MathUtils.degToRad(SHOT_ANGLES.LEG), climb: 0 },
    facts: ['back of a length, on the hip', `${STROKE_DURATION_MS + FLICK_V3_HOLD_MS} ms`],
    note: 'The back-foot flick, at every ball short of a length that reaches him below pull height: from a net clip filmed from the bowler\'s end. By 85 ms the back foot has gone back and across towards off stump with the bat up, and the front foot is drawn back beside it, so the feet are side by side and his hips and chest open to the bowler; he stands tall on the back leg. The bat comes down straight, the top elbow up, and meets the ball late at 150, just in front of the front pad and under his eyes, the wrists having turned the flat face to square leg to send it there. Then the hands lift the bat straight up, still upright, the face back to the bowler by 240; the toe tips over to the off side until it lies across the front of his helmet at 340; and on up until at 430 it stands diagonally in front of his helmet, the toe up over the back shoulder and the flat face to the bowler. The front heel comes up as he holds it to 760, then home. Middled or a shade under it is four along the ground; held back or mistimed, ones, twos and threes, or chipped up and caught.',
  },
  flick4: {
    label: 'Flick v3', shot: 'LEG', charging: false, single: true, flickVersion: 4, ball: { x: LINE_X.LEG, y: .54, z: GAME.contactZ + WRIST_MEETS_AT },
    contact: WRIST_CONTACT_MS, end: WRIST_TOTAL_MS, bounceZ: 3.5,
    phases: [['Stance', -LEAD_MS], ['Stride', WRIST.plant], ['Bat behind the hands', WRIST.drop], ['Contact', WRIST_CONTACT_MS], ['Wrists go over', WRIST.out], ['Bat out in front', WRIST.level], ['Across him', WRIST.finish], ['Home', 750]],
    out: { speed: .026, angle: THREE.MathUtils.degToRad(SHOT_ANGLES.LEG), climb: 0 },
    facts: ['full, on the pads', `${WRIST_TOTAL_MS} ms`],
    note: 'Version three of the flick, the other wristy four. A short stride, the front leg nearly straight, and his chest goes on over it until his eyes are above the ball. He meets it well out in front of the pad, then the wrists take over: the bottom hand rolls over the top one, the hands go on out in front of him and the bat swings up to lie across him at chin height, its face to the bowler. The back foot is dragged after him on its toe.',
  },
  flick2: {
    label: 'Flick v2', shot: 'LEG', charging: false, single: true, flickVersion: 2, ball: { x: LINE_X.LEG, y: .54, z: GAME.contactZ + FLICK_MEETS_AT },
    contact: STROKE_CONTACT_MS, end: STROKE_DURATION_MS + FLICK_HOLD_MS, bounceZ: 3.5,
    phases: [['Stance', -LEAD_MS], ['Stride', FLICK_CLOCK.plant], ['Contact', STROKE_CONTACT_MS], ['Wrists', FLICK_CLOCK.through], ['Up', FLICK_CLOCK.up],
      ['Home', FLICK_CLOCK.hold + FLICK_HOLD_MS]],
    out: { speed: .026, angle: THREE.MathUtils.degToRad(SHOT_ANGLES.LEG), climb: 0 },
    facts: ['full, on the pads', `${STROKE_DURATION_MS + FLICK_HOLD_MS} ms`],
    note: 'Version two of the flick, one of the two wristy fours, which share a quarter of the flicks at a full ball, from a coaching film in four angles. The front foot strides straight down the line of the ball and is down by 55 ms, the knee bent over it and his head over the knee; the bat comes down straight and meets the ball at 110 beside the front pad, under his eyes, with the face to the bowler. Then the wrists: the bottom hand rolls over the top one as the hands push the bat out low after the ball to midwicket by 200, and only then does it come up, the roll carrying on the same way, and it stops at 320 with the bat upright in front of him, the flat face to the bowler and the curved back to his helmet, the hands out ahead of his chest, below his chin. He stays down over the front leg with his head down, holds it to 720, and comes home. Middled or a shade under it is four along the ground; held back or mistimed, ones, twos and threes, or chipped up and caught.',
  },
  flick: {
    label: 'Flick v1', shot: 'LEG', charging: false, single: true, flickVersion: 1, ball: { x: LINE_X.LEG, y: .54, z: GAME.contactZ },
    contact: STROKE_CONTACT_MS, end: STROKE_DURATION_MS, bounceZ: 3.5,
    phases: [['Stance', -LEAD_MS], ['Backlift', -60], ['Across', 55], ['Contact', STROKE_CONTACT_MS], ['Whip', 220], ['Finish', 410], ['Home', 600]],
    out: { speed: .024, angle: THREE.MathUtils.degToRad(SHOT_ANGLES.LEG), climb: 0 },
    facts: ['full, leg stump', `${STROKE_DURATION_MS} ms`],
    note: 'Version one of the flick, played three times in four at a full ball, and for four or less: hit for six it is the Supla shot. It is the flick off the pads, off the swipe to leg or A at a full ball on the legs: the front foot across, the ball met in front of the pad and the wrists turned over it, whipping the bat round to midwicket.',
  },
  pullV1: {
    label: 'Pull v1', shot: 'LEG', charging: false, single: true, pullVersion: 1, ball: { x: LINE_X.MIDDLE, y: 1.12, z: GAME.contactZ },
    contact: PULL_V1_CONTACT_MS, end: STROKE_DURATION_MS + PULL_V1_HOLD_MS, bounceZ: STYLES.SHORT.bounce!,
    phases: [['Stance', -LEAD_MS], ['Bat up', PULL_V1_LOAD_MS], ['Down', 180], ['Contact', PULL_V1_CONTACT_MS], ['Out front', 285], ['To leg', 340], ['Rising', 420], ['Wrap', 500], ['Home', 570 + PULL_V1_HOLD_MS]],
    out: { speed: .028, angle: THREE.MathUtils.degToRad(SHOT_ANGLES.LEG), climb: .012 },
    facts: ['bouncer, on the stumps', `${STROKE_DURATION_MS + PULL_V1_HOLD_MS} ms`],
    note: 'Pull version one, played one time in five: off the back foot, side on and opening only as far as square, standing where he hit it. The bat goes up high behind the back shoulder, comes down in front of his chest and meets the ball at 230 ms beside him with the flat face to the bowler and the hands out in front, then goes on round flat, out in front at 285 and out to leg at 340 with the back arm straight, and wraps over the front shoulder at 500, the curved back of the blade on it, held there to 820 before he comes home. No turn after it: version two is the one that turns his back to the bowler.',
  },
  pull: {
    label: 'Pull v2', shot: 'LEG', charging: false, single: true, pullVersion: 2, ball: { x: LINE_X.MIDDLE, y: 1.12, z: GAME.contactZ + PULL_MEETS_AT },
    contact: PULL_CONTACT_MS, end: STROKE_DURATION_MS + HOOK_HOLD_MS, bounceZ: STYLES.SHORT.bounce!,
    phases: [['Stance', -LEAD_MS], ['Back and across', PULL_LOAD_MS], ['Down', 160], ['Contact', PULL_CONTACT_MS], ['Out front', 255], ['To leg', 315], ['Round', 395], ['Wrap', 520], ['Turning', 600], ['Back to the bowler', 720], ['Home', 860]],
    out: { speed: .028, angle: THREE.MathUtils.degToRad(SHOT_ANGLES.LEG), climb: .012 },
    facts: ['bouncer, on the stumps', `${STROKE_DURATION_MS + HOOK_HOLD_MS} ms`],
    note: 'The pull, off the swipe to leg or A at a bouncer on the stumps or the body, from a net session filmed from the bowler\'s end, square on the off side and close on the arms. Back and across with the bat taken high, square to the bowler, and the ball met at 200 ms 35 cm out in front of him with both arms long and the bat level, its flat face to the bowler. The arms swing it round flat, out in front at 255 and out to leg at 315, and only then fold: the bat wraps behind his head with the hands over the front shoulder, the curved back of the blade against it, and he turns on round on his feet until his back is to the bowler, held, then home. It is the hook\'s stroke, met in front of the body rather than outside off. Played four times in ten.',
  },
  cut: {
    label: 'Square cut v1', shot: 'SQUARE_CUT', charging: false, single: true, driveVersion: 3, ball: { x: LINE_X.OUTSIDE_OFF, y: .54, z: GAME.contactZ + CUT_V2_MEETS_AT },
    contact: CUT_V2_CONTACT_MS, end: CUT_V2_TOTAL_MS, bounceZ: 5.2,
    phases: [['Stance', -LEAD_MS], ['Back, bat up', CUT_V2.top], ['Bat laid back', 122], ['Late contact', CUT_V2_CONTACT_MS], ['Flung round', 203], ['Arms long', CUT_V2.level], ['Up', CUT_V2.up], ['Over the shoulder', CUT_V2.finish], ['Home', 720]],
    out: { speed: .028, angle: THREE.MathUtils.degToRad(SHOT_ANGLES.SQUARE_CUT), climb: 0 },
    facts: ['length, wide of off', `${CUT_V2_TOTAL_MS} ms`],
    note: 'Version one, played twice in ten at a ball off a length or at the ribs, and always at one too close to him for version two: off the back foot. He goes back and across and stays down over the back leg, the front foot drawn after it on its toe, as he always has; the bat now takes version two\'s path. It lies back behind the hands as they go out, the ball is met late beside him, both arms fling it round flat towards the bowler and go up with it still long, and only the wrists lay it back over the front shoulder.',
  },
  cutTall: {
    label: 'Short ball cut v1', shot: 'SQUARE_CUT', charging: false, single: true, driveVersion: 3, ball: { x: LINE_X.OUTSIDE_OFF, y: 1.13, z: GAME.contactZ + CUT_V2_MEETS_AT },
    contact: CUT_V2_CONTACT_MS, end: CUT_V2_TOTAL_MS, bounceZ: STYLES.SHORT.bounce!,
    phases: [['Stance', -LEAD_MS], ['Back, bat up', CUT_V2.top], ['Jumps', 115], ['Contact in the air', CUT_V2_CONTACT_MS], ['Flung round', 203], ['Arms long', CUT_V2.level], ['Lands', TALL_HOP.down], ['Over the shoulder', CUT_V2.finish], ['Home', 720]],
    out: { speed: .028, angle: THREE.MathUtils.degToRad(SHOT_ANGLES.SQUARE_CUT), climb: .012 },
    facts: ['bouncer, wide of off', `${CUT_V2_TOTAL_MS} ms`],
    note: 'Version one at a bouncer, half the time: the short ball cut the game always had, standing tall on the back foot with the bat finishing over the front shoulder, and now with the length ball cut\'s swing and a jump: he goes off the back foot with the front knee driven up, meets the ball in the air, and lands back foot first with the front leg swung out wide. The bat lies back behind the hands as they go out, the ball is met late beside him at chest height, both arms fling it round flat towards the bowler, and only the wrists lay it back over the front shoulder. Six when perfectly timed, four a shade under.',
  },
  cutHigh: {
    label: 'Short ball cut v2', shot: 'SQUARE_CUT', charging: false, single: true, driveVersion: 4, ball: { x: LINE_X.OUTSIDE_OFF, y: 1.13, z: GAME.contactZ + CUT_V2_MEETS_AT },
    contact: HIGH_CUT.impact, end: HIGH_CUT.home, bounceZ: STYLES.SHORT.bounce!,
    phases: [['Stance', -LEAD_MS], ['Bat up', HIGH_CUT.top], ['Hands go out', 115], ['Late contact', HIGH_CUT.impact], ['Rising', 220], ['Over his head', HIGH_CUT.over], ['Coming down', 480], ['Across the shoulder', HIGH_CUT.finish], ['Home', 780]],
    out: { speed: .028, angle: THREE.MathUtils.degToRad(SHOT_ANGLES.SQUARE_CUT), climb: .012 },
    facts: ['bouncer, wide of off', `${HIGH_CUT.home} ms`],
    note: 'Version two at a bouncer, half the time: the lofted cut, read frame by frame from a clip filmed from the bowler\'s end. He stands where he is, a little down with the bat up over the back shoulder, and goes up with the ball: the hands go out at shoulder height with the blade behind them, the ball is met late, and the legs straighten into it. The hands go on up over his head as he comes up on his toes, the blade still out square, and then down in front of the lead shoulder with the blade up across him. Mostly four, over the infield; six only when the timing is dead on.',
  },
  cut2: {
    label: 'Square cut v2', shot: 'SQUARE_CUT', charging: false, single: true, driveVersion: 4, ball: { x: LINE_X.OUTSIDE_OFF, y: .81, z: GAME.contactZ + CUT_V2_MEETS_AT },
    contact: CUT_V2_CONTACT_MS, end: CUT_V2_TOTAL_MS, bounceZ: STYLES.RIB.bounce!,
    phases: [['Stance', -LEAD_MS], ['Bat up, legs opening', CUT_V2.top], ['Bat laid back', 122], ['Late contact', CUT_V2_CONTACT_MS], ['Flung round', 203], ['Arms long', CUT_V2.level], ['Up', CUT_V2.up], ['Over the shoulder', CUT_V2.finish], ['Front foot drawn in', 500], ['Home', 720]],
    out: { speed: .03, angle: THREE.MathUtils.degToRad(SHOT_ANGLES.SQUARE_CUT), climb: 0 },
    facts: ['short, wide of off', `${CUT_V2_TOTAL_MS} ms`],
    note: 'Version two, played eight times in ten where the ball is wide enough and not a yorker: off the front foot, read frame by frame from two clips, one from the bowler\'s end and one from the side. The front foot strides out to the line as the back one is driven back the other way, up on its toe, until he is low between the two with his legs wide open; the ball gone, the front foot is drawn back in on its toe, the knee ahead of it. The bat goes up over the back shoulder; the hands go out at the ball first with the blade still lying back behind them, and the ball is let come and met late, beside him at 160 ms, 18 cm behind where version one meets it, the toe still behind the hands. Then the wrists fling the blade round flat in front of him and both arms go out straight towards the bowler after it. It comes up with the arms still long, and only the wrists lay it back over the front shoulder at 400, his eyes on the ball going square. Held a beat, then home, in the same time as version one. It wants room: a ball on the stumps, or a yorker, is still cut the old way.',
  },
  pull3: {
    label: 'Pull v3', shot: 'LEG', charging: false, single: true, pullVersion: 4, ball: { x: LINE_X.MIDDLE, y: 1.176, z: GAME.contactZ + PULL_V3_MEETS_AT },
    contact: PULL_V3_CONTACT_MS, end: PULL_V3_TOTAL_MS, bounceZ: STYLES.SHORT.bounce!,
    phases: [['Stance', -LEAD_MS], ['Bat up', studyMoment(PULL_CLOCK, PULL_STUDY.load)], ['Down', studyMoment(PULL_CLOCK, 520)], ['Contact', PULL_V3_CONTACT_MS], ['Round', studyMoment(PULL_CLOCK, 658)], ['Up', studyMoment(PULL_CLOCK, PULL_STUDY.lift)], ['Wrap', studyMoment(PULL_CLOCK, PULL_STUDY.wrap)], ['Finish', studyFinish(PULL_CLOCK)], ['Unwrap', studyMoment(PULL_CLOCK, 1620)], ['Home', studyMoment(PULL_CLOCK, 1950)]],
    out: { speed: .028, angle: THREE.MathUtils.degToRad(SHOT_ANGLES.LEG), climb: .012 },
    facts: ['bouncer, on the stumps', `${PULL_V3_TOTAL_MS} ms`],
    note: 'Pull version three, played four times in ten: Astra\'s study of the pull, read frame by frame from a clip. The bat goes up by the back shoulder as the front toe opens, and the blade sweeps across the rising ball, met at 200 ms well out in front of him, with the chin following the ball down. He goes round on the back toe and rocks on to the front heel, and the blade wraps behind the helmet with both hands high beside his ear, held nearly level. Every pose from the top of the backlift on is the study\'s own, at its own speed from the ball to the finish; the wait for the ball, the hold and the way home are quicker than the study\'s, to sit beside the other two pulls. Scored exactly as they are.',
  },
  slog2: {
    label: 'Slog sweep v2', shot: 'LEG', charging: false, single: true, sweeping: true, slogVersion: 4, ball: { x: LINE_X.MIDDLE, y: .575, z: GAME.contactZ + SLOG_V2_MEETS_AT },
    contact: SLOG_V2_CONTACT_MS, end: SLOG_V2_TOTAL_MS, bounceZ: 4.2,
    phases: [['Stance', -LEAD_MS], ['Stride', studyMoment(SLOG_V2_CLOCK, SLOG_STUDY.load)], ['Down', studyMoment(SLOG_V2_CLOCK, SLOG_STUDY.drop)], ['Contact', SLOG_V2_CONTACT_MS], ['Through', studyMoment(SLOG_V2_CLOCK, 670)], ['Round', studyMoment(SLOG_V2_CLOCK, 758)], ['Wrap', studyMoment(SLOG_V2_CLOCK, SLOG_STUDY.wrap)], ['Finish', studyFinish(SLOG_V2_CLOCK)], ['Unwrap', studyMoment(SLOG_V2_CLOCK, 1620)], ['Home', studyMoment(SLOG_V2_CLOCK, 2020)]],
    out: { speed: .028, angle: THREE.MathUtils.degToRad(SHOT_ANGLES.LEG), climb: .016 },
    facts: ['spinner, on the stumps', `${SLOG_V2_TOTAL_MS} ms`],
    note: 'Version two, seven times in ten: Astra\'s study of the slog sweep, read frame by frame from a slow replay. A long stride down the pitch and down on the back knee, the bat high behind the back shoulder; the hands lead the blade past the front pad and the ball is met at 240 ms, well out in front. Then the chest turns right round over the planted knee as the front toe comes up, and the blade wraps behind his helmet with both hands high, held. Every pose from the knee going down on is the study\'s own, at its own speed from the ball to the finish; the wait for the ball, the hold and the way home are quicker than the study\'s, to sit beside version one. The meter\'s stroke, and scored exactly as version one.',
  },
  slog: {
    label: 'Slog sweep v1', shot: 'LEG', charging: false, single: true, sweeping: true, ball: { x: LINE_X.MIDDLE, y: .54, z: GAME.contactZ + SLOG_MEETS_AT },
    contact: SWEEP_CONTACT_MS, end: STROKE_DURATION_MS + SLOG_HOLD_MS, bounceZ: 4.2,
    phases: [['Stance', -LEAD_MS], ['Lunge', SLOG_CLOCK.lift], ['Down', SLOG_CLOCK.down], ['Contact', SWEEP_CONTACT_MS], ['Through', SLOG_CLOCK.through], ['Carry', SLOG_CLOCK.carry], ['Over', SLOG_CLOCK.over], ['Finish', SLOG_CLOCK.finish], ['Home', SLOG_CLOCK.up + SLOG_HOLD_MS]],
    out: { speed: .028, angle: THREE.MathUtils.degToRad(SHOT_ANGLES.LEG), climb: .016 },
    facts: ['spinner, on the stumps', `${STROKE_DURATION_MS + SLOG_HOLD_MS} ms`],
    note: 'Version one, three times in ten: the slog sweep, the meter\'s stroke at the spinner: a long lunge down the pitch onto the back knee, the bat high behind the back shoulder, then down and through flat out in front of the front pad, the arms long, and on round over the leg side and behind his head.',
  },
  cover: {
    label: 'Cover drive', shot: 'COVER_LONG_OFF', charging: false, ball: { x: LINE_X.OFF, y: .54, z: GAME.contactZ },
    contact: STROKE_CONTACT_MS, end: STROKE_DURATION_MS, bounceZ: 3.5,
    phases: [['Stance', -LEAD_MS], ['Backlift', -60], ['Plant', 55], ['Contact', STROKE_CONTACT_MS], ['Through', 220], ['Carry', 310], ['Finish', 410], ['Home', 600]],
    out: { speed: .024, angle: THREE.MathUtils.degToRad(58), climb: 0 },
    facts: ['full, off stump', `${STROKE_DURATION_MS} ms`],
    note: 'Version two, played three times in ten and four at most: Astra\'s first study of the cover drive, read frame by frame from a slow-motion clip. He strides out with the hands up by the back shoulder and is planted 73 ms after the swipe; the lead elbow rises early and leads the bat down a narrow line, and the ball is met beside the front pad at 160. The bat goes on after it up the same line, and he comes up tall into a two-handed finish above the helmet at 435, held for a quarter of a second. It keeps the ball down: middled, it is four, never six. From the plant on every pose is the study\'s own; the clock is hurried to sit beside the other drives, and the start, out of the game\'s stance, and the last of the way home are ours.',
  },
  square: {
    label: 'Square drive', shot: 'COVER_LONG_OFF', charging: false, single: true, ball: { x: LINE_X.OUTSIDE_OFF, y: .54, z: GAME.contactZ + SQUARE_MEETS_AT },
    contact: SQUARE_DRIVE_CONTACT_MS, end: SQUARE_DRIVE_TOTAL_MS, bounceZ: 3.5,
    phases: [['Stance', -LEAD_MS], ['Bat up', SQUARE.top], ['Foot down', SQUARE.plant], ['Late contact', SQUARE_DRIVE_CONTACT_MS], ['Arms long', SQUARE.long], ['Bat up in front', SQUARE.up], ['Over his head', SQUARE.finish], ['Home', 820]],
    out: { speed: .028, angle: THREE.MathUtils.degToRad(SQUARE_DRIVE.angle), climb: .013 },
    facts: ['full, wide of off', `${SQUARE_DRIVE_TOTAL_MS} ms`],
    note: 'The square drive, new, in place of the old one: what the cover drive\'s swipe plays at a full ball wide of off stump: always for four or less, and half the time when it goes for six, the other half being the lofted one. Read frame by frame from a coaching clip, from the bowler\'s end and square on. He takes a long stride with the bat going up beside the back shoulder, and is down over a bent front knee, the back leg long behind him on its toe, before the bat comes. The head goes out over the ball. The hands go through low with the blade lying back behind them, and the ball is met late beside the front pad, on the flat face, open square. Both arms go out long after it and the wrists open: the flat face turns to the sky and the curved back to the ground. The bat comes up in front of him, flat face to the bowler, and is laid back over his head with the flat face to the sky. Perfectly timed it goes square for six, a shade off for four, and badly mistimed it is caught behind.',
  },
  squareLoft: {
    label: 'Lofted square drive', shot: 'COVER_LONG_OFF', charging: false, single: true, lofted: true, ball: { x: LINE_X.OUTSIDE_OFF, y: .54, z: GAME.contactZ + LOFT_SQUARE_MEETS_AT },
    contact: LOFT_SQUARE_CONTACT_MS, end: LOFT_SQUARE_TOTAL_MS, bounceZ: 3.5,
    phases: [['Stance', -LEAD_MS], ['Bat up', LOFT_SQUARE.top], ['Front foot down', LOFT_SQUARE.plant], ['Bat drops', LOFT_SQUARE.drop], ['Contact', LOFT_SQUARE_CONTACT_MS], ['Through the ball', LOFT_SQUARE.through], ['Bat level', LOFT_SQUARE.level], ['Over his head', LOFT_SQUARE.over], ['Finish held', LOFT_SQUARE.finish], ['Way home', LOFT_SQUARE.hold]],
    out: { speed: .030, angle: THREE.MathUtils.degToRad(SQUARE_DRIVE.angle), climb: .021 },
    facts: ['full, wide of off', `${LOFT_SQUARE_TOTAL_MS} ms`],
    note: 'Hit up and over cover, only when the square drive goes for six. A short step, the front leg braced, the hips through and the back foot dragged after them on its toe; both hands finish over his head, the bat still pointing where the ball went.',
  },
  charge2: {
    label: 'Charge over cover · version 2', shot: 'COVER_LONG_OFF', charging: true, single: true, clip: true, ball: { x: 0, y: .577, z: GAME.contactZ + STEP_OUT_MEETS_AT },
    contact: STEP_OUT_CONTACT_MS, end: STEP_OUT_TOTAL_MS, bounceZ: 4.6,
    phases: [['Stance', -LEAD_MS], ['First step', STEP_OUT.step], ['Back foot gathered', STEP_OUT.gather], ['Front heel down', STEP_OUT.plant], ['Contact', STEP_OUT_CONTACT_MS],
      ['Arms lift', STEP_OUT.lift], ['Hands high', STEP_OUT.high], ['Finish held', STEP_OUT.finish], ['Stepping back', STEP_OUT.hold + 60]],
    out: { speed: .028, angle: THREE.MathUtils.degToRad(ADVANCE.coverAngle), climb: .013 },
    facts: ['length, on the stumps', `${STEP_OUT_TOTAL_MS} ms`],
    note: 'Version two, played seven times in ten with the meter full: Astra\'s step-out six. Two steps down the pitch instead of one, the bat up behind his shoulder until the front heel is down, and the ball met a metre and a quarter out of his crease with the flat opened to cover. Both hands go on up over the front shoulder while the back leg swings behind the front one and comes round to catch him. Held there, then he steps back.',
  },
  charge: {
    label: 'Charge over cover · version 1', shot: 'COVER_LONG_OFF', charging: true, single: true, ball: { x: 0, y: .54, z: GAME.contactZ + CHARGE_MEETS_AT },
    contact: CHARGE_CONTACT_MS, end: STROKE_DURATION_MS + ADVANCE.walkBackMs, bounceZ: 4.6,
    phases: [['Stance', -LEAD_MS], ['Backlift', -60], ['Skip', CHARGE_CLOCK.skip], ['Plant', CHARGE_CLOCK.plant], ['Contact', CHARGE_CONTACT_MS],
      ['Extension', CHARGE_CLOCK.through], ['Carry', CHARGE_CLOCK.carry], ['High finish', 580], ['Down', 760], ['Walking back', 1000]],
    out: { speed: .028, angle: THREE.MathUtils.degToRad(40), climb: .013 },
    facts: ['length, on the stumps', `${STROKE_DURATION_MS + ADVANCE.walkBackMs} ms`],
    note: 'Version one, played three times in ten: the back foot skips up to the front one, the front foot strides out down the pitch with the bat up to the sky, and the ball is met at 300 ms on the full, three quarters of a metre out of his ground. The face is opened to cover with the body still closed, the arms extend out towards extra cover, and the hands lift the bat level, never upright, to a finish held just above the helmet with the toe pointing up the pitch over extra cover and the head left leaning to the off side: from the ball on the bat rides his hands without turning in them, until it unwinds into his guard on the way down. Then he walks back to his crease. In the game it is played off the cover swipe with the meter full, and its clock runs at two thirds speed.',
  },
  on: {
    label: 'On drive', shot: 'LONG_ON', charging: false, single: true, clip: true, ball: { x: ON_LINE, y: .54, z: GAME.contactZ + ON_MEETS_AT },
    contact: ON_CONTACT_MS, end: ON_TOTAL_MS, bounceZ: 3.6,
    phases: [['Stance', -LEAD_MS], ['Bat up', ON.top], ['Bat drops', ON.drop], ['Contact', ON_CONTACT_MS], ['Through the ball', ON.through], ['Hands up', ON.hands], ['Back foot through', ON.level], ['Over the shoulder', ON.over], ['Finish held', ON.finish], ['Stepping back', 840]],
    out: { speed: .024, angle: THREE.MathUtils.degToRad(-14), climb: 0 },
    facts: ['full, leg stump', `${ON_TOTAL_MS} ms`],
    note: 'Read frame by frame from the slow-motion clip, from the bowler\'s end. A short stride and a dead straight bat; the flat face looks at the bowler from the ball until the hands are up beside his head. The back foot walks through past the front one, and the bat goes over the front shoulder, edge on to the bowler, both elbows down.',
  },
  sweep2: {
    label: 'Sweep · version 2', shot: 'LEG', charging: false, single: true, levelled: true, clip: true, ball: { x: SWEPT_LINE, y: .567, z: GAME.contactZ + SWEPT_MEETS_AT },
    contact: SWEPT_CONTACT_MS, end: SWEPT_TOTAL_MS, bounceZ: 4.2,
    phases: [['Stance', -LEAD_MS], ['On to the heel', SWEPT.top], ['Down on the knee', 158], ['Hands lead', 212], ['Contact', SWEPT_CONTACT_MS], ['Wrists roll', SWEPT.low], ['Round to leg', SWEPT.leg], ['Bat comes up', SWEPT.up], ['Finish held', SWEPT.finish], ['Up off the knee', 960]],
    out: { speed: .024, angle: THREE.MathUtils.degToRad(SHOT_ANGLES.LEG), climb: 0 },
    facts: ['spinner, on the stumps', `${SWEPT_TOTAL_MS} ms`],
    note: 'Read frame by frame from the slow-motion clip, from in front and from behind square leg. The front heel lands first and the back knee goes down before the bat comes. The ball is met out in front of the pad on the flat face, then the wrists roll and the bat goes round low, up, and back over the front shoulder beside the helmet.',
  },
  sweep: {
    label: 'Sweep · version 1', shot: 'LEG', charging: false, single: true, levelled: true, ball: { x: LINE_X.MIDDLE, y: .54, z: GAME.contactZ },
    contact: SWEEP_CONTACT_MS, end: STROKE_DURATION_MS, bounceZ: 4.2,
    phases: [['Stance', -LEAD_MS], ['Contact', SWEEP_CONTACT_MS], ['Home', 700]],
    out: { speed: .024, angle: THREE.MathUtils.degToRad(SHOT_ANGLES.LEG), climb: 0 },
    facts: ['spinner, on the stumps', `${STROKE_DURATION_MS} ms`],
    note: 'The back knee goes to the turf where he stands. The bat comes round flat, the blade level from the ball to the finish behind the front shoulder, and he comes up off the knee with it out in front of him.',
  },
  hook2: {
    label: 'Hook, version two', shot: 'HOOK', charging: false, single: true, clip: true, ball: { x: HOOKED_LINE, y: 1.134, z: GAME.contactZ + HOOKED_MEETS_AT },
    contact: HOOKED_CONTACT_MS, end: HOOKED_TOTAL_MS, bounceZ: STYLES.SHORT.bounce!,
    phases: [['Stance', -LEAD_MS], ['Back and across', HOOKED.crouch], ['Stands up', HOOKED.rise], ['Bat behind the hands', HOOKED.behind], ['Contact', HOOKED_CONTACT_MS], ['Bat level', HOOKED.level], ['Up to leg', HOOKED.round], ['Arms long', HOOKED.long], ['Finish held', HOOKED.finish], ['Home', 930]],
    out: { speed: .042, angle: THREE.MathUtils.degToRad(SHOT_ANGLES.HOOK), climb: .036 },
    facts: ['bouncer, outside off', `${HOOKED_TOTAL_MS} ms`],
    note: 'Read frame by frame from the slow-motion clip, from the bowler\'s end. Back and across into a crouch, then up out of it with the chest to the bowler. The top elbow is high at the ball and the flat face looks at the bowler; the bat is at its fastest there. The blow carries him on both feet to off, and he swings right round after the ball, a little towards the keeper.',
  },
  six: {
    label: 'On drive six', shot: 'LONG_ON', charging: false, lofted: true, single: true, ball: { x: LINE_X.LEG, y: .54, z: GAME.contactZ + ON_DRIVE_MEETS_AT },
    contact: STROKE_CONTACT_MS, end: STROKE_DURATION_MS, bounceZ: 3.6,
    phases: [['Stance', -LEAD_MS], ['Backlift', -60], ['Plant', 55], ['Contact', STROKE_CONTACT_MS], ['Through', 220], ['Carry', 310], ['Wrap', 440], ['Home', 580]],
    out: { speed: .028, angle: THREE.MathUtils.degToRad(-22), climb: .014 },
    facts: ['full, leg stump', `${STROKE_DURATION_MS} ms`],
    note: 'The on drive lofted for six, played when the swipe is perfectly timed: the on drive\'s own stride and contact, then the arms carry the bat up through the line and over into a wrap, the elbows bent rather than reaching for the sky: the hands just over the front shoulder with the bat lying back over it behind his head, the front elbow up beside the helmet, the back arm across in front of his face, the chest open to long-on and the back foot up on its toe, held to 580 ms. The arms take the bat over, not the wrists: the one turn in his hands is the bottom hand rolling over the top one through the carry, evenly and one way, so that at the wrap the flat face looks out and the curved back of the blade lies against his shoulder; held, nothing turns it, and on the way home, back over his head and down the line, it settles into his guard a little at a time. The six it replaces turned the bat a full turn in his hands on the way home.',
  },
  // The straight drive's other versions, each on its own, for stroke-versions.html's list of them.
  loft1: {
    label: 'Straight six v1', shot: 'STRAIGHT', charging: false, lofted: true, single: true, driveVersion: 1, ball: { x: LINE_X.MIDDLE, y: .54, z: GAME.contactZ },
    contact: LOFTED_CONTACT_MS, end: LOFTED_TOTAL_MS, bounceZ: 3.5,
    phases: [['Stance', -LEAD_MS], ['Loaded', LOFTED.load - LOFTED.swipe], ['Plant', LOFTED.plant - LOFTED.swipe], ['Contact', LOFTED_CONTACT_MS], ['Long arms', LOFTED.reach - LOFTED.swipe],
      ['High finish', LOFTED.high - LOFTED.swipe], ['Held', LOFTED.hold - LOFTED.swipe], ['Bat down', 1110 - LOFTED.swipe], ['Home', LOFTED.home - LOFTED.swipe]],
    out: { speed: .028, angle: 0, climb: .016 },
    facts: ['full, middle stump', `${LOFTED_TOTAL_MS} ms`],
    note: 'The straight six, version one, played seven times in ten when the swipe is perfectly timed: Astra\'s rig, from a six hit back over the bowler. He loads low on the back leg with the bat up, strides down the line and plants before the bat arrives, and drives a vertical bat through the ball without a pause, the back knee almost on the turf. The arms go out long after it, then both hands rise above the helmet with the blade level down the pitch, and he holds it there, the back toe where it was, watching it go. From the load on every pose is the study\'s own at its own speed; only the start and the end are ours, out of and back into his guard. It takes the place of the old version one, which finished over the front shoulder.',
  },
  loft2: {
    label: 'Straight six v2', shot: 'STRAIGHT', charging: false, lofted: true, single: true, driveVersion: 2, ball: { x: LINE_X.MIDDLE, y: .54, z: GAME.contactZ },
    contact: STROKE_CONTACT_MS, end: STROKE_DURATION_MS, bounceZ: 3.5,
    phases: [['Stance', -LEAD_MS], ['Backlift', -60], ['Plant', LOFT_V2_CLOCK.plant], ['Contact', STROKE_CONTACT_MS], ['Through', LOFT_V2_CLOCK.through],
      ['Finish', LOFT_V2_CLOCK.finish], ['Home', LOFT_V2_CLOCK.hold]],
    out: { speed: .028, angle: 0, climb: .016 },
    facts: ['full, middle stump', `${STROKE_DURATION_MS} ms`],
    note: 'The straight six, version two, played three times in ten: built from a six over the bowler\'s head filmed side on and from behind the bowler. A long stride, the front foot planted at 70 ms; a straight bat under his eyes at 110; the arms out long up the line at 220, and the stroke ends there at 320, the hands high in front of him over the front shoulder and the toe to the sky over the bowler, no wrap. Held to 650, then home down the line.',
  },
  straightCharge: {
    label: 'Straight charge', shot: 'STRAIGHT', charging: true, single: true, ball: { x: 0, y: .54, z: GAME.contactZ + CHARGE_MEETS_AT },
    contact: CHARGE_CONTACT_MS, end: STROKE_DURATION_MS + STRAIGHT_CHARGE_HOLD.held + STRAIGHT_CHARGE_HOLD.home - (STROKE_DURATION_MS - CHARGE_CLOCK.hold) + ADVANCE.walkBackMs, bounceZ: 4.6,
    phases: [['Stance', -LEAD_MS], ['Backlift', -60], ['Skip', CHARGE_CLOCK.skip], ['Plant', CHARGE_CLOCK.plant], ['Contact', CHARGE_CONTACT_MS],
      ['Extension', CHARGE_CLOCK.through], ['Carry', CHARGE_CLOCK.carry], ['Wrap', CHARGE_CLOCK.finish], ['Home', CHARGE_CLOCK.hold + STRAIGHT_CHARGE_HOLD.held]],
    out: { speed: .028, angle: 0, climb: .016 },
    facts: ['length, on the stumps', `${STROKE_DURATION_MS + STRAIGHT_CHARGE_HOLD.held + STRAIGHT_CHARGE_HOLD.home - (STROKE_DURATION_MS - CHARGE_CLOCK.hold) + ADVANCE.walkBackMs} ms`],
    note: 'The straight charge, the special stroke off the straight swipe with the meter full: the back foot skips up to the front one, the front foot strides out down the pitch with the bat up to the sky, and the ball is met on the full at 300 ms, three quarters of a metre out of his ground. The arms drive through the line and over, and the bat is laid back on the front shoulder, the bottom hand rolled over the top one once so the curved back of the blade rests on it; held, then home, and he walks back to his crease.',
  },
  latecut: {
    label: 'Late cut', shot: 'LATE_CUT', charging: false, single: true, ball: { x: LINE_X.OUTSIDE_OFF, y: .56, z: GAME.contactZ + LATE_CUT_MEETS_AT },
    contact: LATE_CUT_CONTACT_MS, end: STROKE_DURATION_MS, bounceZ: 3.8,
    phases: [['Stance', -LEAD_MS], ['Back and across', LATE_CUT_LOAD_MS], ['Contact', LATE_CUT_CONTACT_MS], ['Down to the turf', 310], ['Held', 400], ['Up', 620]],
    out: { speed: .026, angle: THREE.MathUtils.degToRad(SHOT_ANGLES.LATE_CUT), climb: 0 },
    facts: ['outside off', `${STROKE_DURATION_MS} ms`],
    note: 'The late cut, off the swipe down and to off (or D and S) without a meter, at pace or spin, in every mode. The back foot goes a long way back towards the stumps and across towards off, and he sinks on it until the back knee is nearly on the turf, the front leg left where it was, bent at the knee. The bat is held up high while he goes down, then comes down late and steep, the hands out at his hip, to meet the ball beside the back pad at 230 ms, 40 cm behind where the other strokes meet it, with the face open to third man. It is not struck: the ball is shown the way, and the blade goes on down until the toe points at the turf behind him, held there with his head down over the hands, before he lifts the bat out towards point and gets up into his guard. Middled it runs away to third man for four, never six; a shade under two or three, held back one or two, poor off the edge to the keeper.',
  },
  spincut: {
    label: 'Cut off the spinner v1', shot: 'SQUARE_CUT', charging: false, single: true, spinCut: true, ball: { x: LINE_X.MIDDLE, y: .54, z: GAME.contactZ + SPIN_CUT_MEETS_AT },
    contact: SPIN_CUT_CONTACT_MS, end: SPIN_CUT_TOTAL_MS, bounceZ: 4.2,
    phases: [['Stance', -LEAD_MS], ['Making room', 80], ['Bat behind the hands', 122], ['Late contact', SPIN_CUT_CONTACT_MS], ['Flung round', 222], ['Up', 326], ['On the shoulder', 400], ['Home', 720]],
    out: { speed: .03, angle: THREE.MathUtils.degToRad(SHOT_ANGLES.SQUARE_CUT), climb: 0 },
    facts: ['off-spinner turning in', `${SPIN_CUT_TOTAL_MS} ms`],
    note: 'Half the time, off the same swipe as the cut. He makes the room himself: the back foot goes back to his stumps and the front one out wide to leg, whatever line the ball is on. The bat lies back behind his hands as they go out, the ball is let come and met late beside him, and the wrists fling the blade round flat with both arms going out after it. Then up, and over the front shoulder.',
  },
  spincut2: {
    label: 'Cut off the spinner v2', shot: 'SQUARE_CUT', charging: false, single: true, spinCut: true, pullVersion: 1, ball: { x: LINE_X.MIDDLE, y: .54, z: GAME.contactZ + SPIN_CUT_V2_MEETS_AT },
    contact: SPIN_CUT_CONTACT_MS, end: SPIN_CUT_TOTAL_MS, bounceZ: 4.2,
    phases: [['Stance', -LEAD_MS], ['Press', 45], ['Deep in the crease', 110], ['Late contact', SPIN_CUT_CONTACT_MS], ['Flung round', 222], ['Rising', 326], ['High finish', 400], ['Home', 720]],
    out: { speed: .03, angle: THREE.MathUtils.degToRad(SHOT_ANGLES.SQUARE_CUT), climb: 0 },
    facts: ['off-spinner turning in', `${SPIN_CUT_TOTAL_MS} ms`],
    note: 'The other half. A small press forward, then the back foot a long way back, deep in the crease, the front foot left out in front, down low on the back leg. The same swing as version one, and then up out of the crouch to a high finish: the hands over the front shoulder, the blade up and back, clear of the helmet. Scored the same.',
  },
  spinpull: {
    label: 'Pull off the spinner', shot: 'LEG', charging: false, single: true, spinPull: true, ball: { x: LINE_X.MIDDLE, y: .81, z: GAME.contactZ + SPIN_PULL_MEETS_AT },
    contact: SPIN_PULL_CONTACT_MS, end: STROKE_DURATION_MS + SPIN_PULL_HOLD_MS, bounceZ: DRAGGED.bounce,
    phases: [['Stance', -LEAD_MS], ['Back and across', 100], ['Down', 160], ['Contact', SPIN_PULL_CONTACT_MS], ['Out front', 255], ['To leg', 315], ['Round', 395], ['Wrap', 520], ['Home', 780]],
    out: { speed: .03, angle: THREE.MathUtils.degToRad(SPIN_PULL.angle), climb: .02 },
    facts: ['spinner, dropped short', `${STROKE_DURATION_MS + SPIN_PULL_HOLD_MS} ms`],
    note: 'The pull at the spinner, off the swipe to leg or A with no meter: his ball dropped short, which sits up at the waist and is too short to sweep, and the arm ball when it is timed good or better (timed worse, the arm ball is still flicked). From a net session filmed from the bowler\'s end. By 100 ms the back foot has stepped back and across towards off stump and taken his weight, the bat high; the front foot stays where it stood, and the ball is met on it at 200 ms out in front of him with both arms long and the flat face to the bowler. Then the arms swing it round flat, out in front at 255 and out to leg at 315, nothing turning in his hands, and on up over the front shoulder in one even climb until by 520 it is wrapped behind his head, the bottom hand rolled over the top one so the curved back of the blade lies on the shoulder. The front foot goes with the swing: up on its toe as the bat comes through, then lifted and carried round on the leg side to land behind the back foot, on a line 45 cm in front of the stumps, by 520. He stands tall all the way and turns only as far as square to the leg side. Held there, the bat comes upright over his head and down into his guard. Middled six over midwicket, a shade under four, held back one or two; poor off the top edge, caught three times in four.',
  },
  hook: {
    label: 'Hook, version one', shot: 'HOOK', charging: false, single: true, ball: { x: LINE_X.OUTSIDE_OFF, y: 1.134, z: GAME.contactZ + HOOK_MEETS_AT },
    contact: HOOK_CONTACT_MS, end: STROKE_DURATION_MS + HOOK_HOLD_MS, bounceZ: STYLES.SHORT.bounce!,
    phases: [['Stance', -LEAD_MS], ['Back and across', HOOK_LOAD_MS], ['Down', 160], ['Contact', HOOK_CONTACT_MS], ['Out front', 255], ['To leg', 315], ['Round', 395], ['Wrap', 520], ['Turning', 600], ['Back to the bowler', 720], ['Home', 860]],
    out: { speed: .03, angle: THREE.MathUtils.degToRad(SHOT_ANGLES.HOOK), climb: .032 },
    facts: ['bouncer, outside off', `${STROKE_DURATION_MS + HOOK_HOLD_MS} ms`],
    note: 'The hook, at a bouncer on off stump or wider, off the swipe down and to leg with or without a meter; from a broadcast clip and a net session in slow motion for the hands. He goes back and across, the back foot over towards off stump and the front one drawn back and opened, the bat taken high over the back shoulder. The hands come down and out, and the ball is met at 200 ms well away from him, out in front and towards off, both arms straight and the bat level with its face to the bowler. Then the arms swing it round flat like a baseball bat, still long: straight out in front at 255, out to leg at 315, round behind square at 395, the chest turning with them and the face going round with the body, never in his hands. Only then do the elbows fold, the bottom hand rolling over the top one, and by 520 the bat is wrapped behind his head with the hands up over the front shoulder, the curved back of the blade against it and his head turned after the ball. And the turn the swing began carries on through it, one movement slowing all the way, on his feet as well as his shoulders, the hands staying up over the front shoulder as the body turns under them: square to the leg side, then on round until his back is to the bowler and his hips to the stumps, the front foot come round on its toe to off stump and the back one turned to leg stump, the bat up behind his head pointing away to off and his head up after the ball; held there, he unwinds with the bat brought upright over his head and lets the hands down in front of him into his guard. It goes up over him to backward square leg: middled for six, a shade under for four; late it takes the glove through to the keeper, early it goes straight up.',
  },
  scoop: {
    label: 'Scoop', shot: 'SCOOP', charging: false, single: true, ball: { x: LINE_X.MIDDLE, y: .565, z: GAME.contactZ + SCOOP_MEETS_AT },
    contact: SCOOP_CONTACT_MS, end: SCOOP_TOTAL_MS, bounceZ: 3.0,
    phases: [['Stance', -LEAD_MS], ['Across and down', 0], ['Bat between the pads', studyMoment(SCOOP_CLOCK, SCOOP_STUDY.set)], ['Contact', SCOOP_CONTACT_MS], ['Up off the wrists', studyMoment(SCOOP_CLOCK, SCOOP_STUDY.lift)],
      ['Upright', studyFinish(SCOOP_CLOCK)], ['Back across', studyFinish(SCOOP_CLOCK) + SCOOP_CLOCK.holdMs]],
    out: { speed: .026, angle: THREE.MathUtils.degToRad(SHOT_ANGLES.SCOOP), climb: .022 },
    facts: ['full, middle or leg', `${Math.round(SCOOP_TOTAL_MS)} ms`],
    note: 'The scoop, with the meter full, off the swipe down and to leg (S and A). Astra\'s rig, in place of the first one. He steps the back foot a long way across to the off and opens the front one, so he is outside the line of a ball on the stumps, with the bat let down upright between his pads. At 150 ms the blade is flicked up under the ball off the wrists and it goes over the keeper to fine leg; his weight stays on the back leg and the front toe comes up. The bat climbs to stand upright in front of him, the front foot is gathered in under it, and he holds it before he steps back into his crease.',
  },
  reverse: {
    label: 'Reverse scoop', shot: 'REVERSE_SCOOP', charging: false, single: true, ball: { x: LINE_X.OUTSIDE_OFF, y: .565, z: GAME.contactZ + REVERSE_MEETS_AT },
    contact: REVERSE_CONTACT_MS, end: REVERSE_TOTAL_MS, bounceZ: 3.2,
    phases: [['Stance', -LEAD_MS], ['Up on the leg side', 0], ['Loaded', studyMoment(REVERSE_CLOCK, REVERSE_STUDY.load)], ['Down on the front knee', studyMoment(REVERSE_CLOCK, REVERSE_STUDY.drop)], ['Contact', REVERSE_CONTACT_MS],
      ['Out and over', studyMoment(REVERSE_CLOCK, REVERSE_STUDY.lift)], ['Held on the knee', studyFinish(REVERSE_CLOCK)], ['Getting up', studyFinish(REVERSE_CLOCK) + REVERSE_CLOCK.holdMs]],
    out: { speed: .026, angle: THREE.MathUtils.degToRad(SHOT_ANGLES.REVERSE_SCOOP), climb: .022 },
    facts: ['off stump or wider', `${Math.round(REVERSE_TOTAL_MS)} ms`],
    note: 'The reverse scoop, with the meter full, off the swipe down and to off (S and D). Astra\'s rig, in place of the first one. Played as a left-hander would play it: the bat goes up on the leg side with its flat face to the bowler. He goes down on the front knee with the back leg stretched out to the off, both hands low and forward past the pad. At 240 ms the blade is opened under the ball and it goes back over the slips; the bat goes out after it, folds over, and is held there while he is still on the knee.',
  },
};
let stroke = STROKES.cover;
/** Which version of the stroke: the game's own (1), Astra's two studies (2, 4) or the rebuilt one (3). The game plays them 40, 30, 5 and 25 in a hundred, in order. */
let version: CoverVersion = 2;
/** Incoming pace, metres a millisecond. */
const IN_SPEED = .030;
const RADIUS = .036;

// Camera eyes and targets in the rig's frame (off side +x), relative to the stance.
const VIEWS: Record<string, { eye: [number, number, number]; at: [number, number, number] }> = {
  side: { eye: [4.3, 1.5, .4], at: [.05, 1.0, .25] },
  bowler: { eye: [-.15, 1.55, 6.2], at: [0, 1.0, .25] },
  behind: { eye: [.36, 2.3, -4.6], at: [.1, 1.0, 1.4] },
  leg: { eye: [-4.3, 1.5, .4], at: [.05, 1.0, .25] },
  high: { eye: [3.0, 3.6, 3.4], at: [0, .9, .3] },
  // Near him, from in front on the off side: which way the face of the bat looks.
  close: { eye: [1.5, 1.45, 2.4], at: [.1, 1.05, .45] },
};

const stage = document.querySelector<HTMLDivElement>('#stage')!;
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
stage.append(renderer.domElement);

const scene = new THREE.Scene(); scene.background = new THREE.Color('#0e1a14');
scene.fog = new THREE.Fog('#0e1a14', 14, 34);
scene.add(new THREE.HemisphereLight(0xfff6ea, 0x3d5a36, 2.3));
const sun = new THREE.DirectionalLight(0xffeedd, 2.6);
sun.position.set(3, 7, -2); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3, near: 1, far: 16 });
scene.add(sun, sun.target);

// Everything that belongs to the ground goes in `world`, mirrored as the game's stage is.
const world = new THREE.Group(); world.scale.x = -1; scene.add(world);
const outfield = new THREE.Mesh(new THREE.CircleGeometry(30, 64), new THREE.MeshStandardMaterial({ color: 0x3f7a3a, roughness: 1 }));
outfield.rotation.x = -Math.PI / 2; outfield.receiveShadow = true; world.add(outfield);
const strip = new THREE.Mesh(new THREE.PlaneGeometry(3.05, 22), new THREE.MeshStandardMaterial({ color: 0xc8b98a, roughness: 1 }));
strip.rotation.x = -Math.PI / 2; strip.position.set(0, .002, 9.35); strip.receiveShadow = true; world.add(strip);
const chalk = new THREE.MeshBasicMaterial({ color: 0xf4f1e8 });
const line = (w: number, d: number, x: number, z: number) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), chalk);
  m.rotation.x = -Math.PI / 2; m.position.set(x, .004, z); world.add(m);
};
line(3.66, .05, 0, GAME.creaseZ); line(2.64, .05, 0, 0);
for (const x of [-1.32, 1.32]) line(.05, 2.44, x, GAME.creaseZ - 1.22 + .6);
buildWicket(world, GAME.stumpHeight, 0);

const batter = new Batter(); world.add(batter.root); batter.mirrorStickers(true);
batter.root.traverse(o => { if ((o as THREE.Mesh).isMesh) o.castShadow = true; });

const ball = new THREE.Mesh(new THREE.SphereGeometry(RADIUS, 24, 16), new THREE.MeshStandardMaterial({ color: 0xb3261e, roughness: .45 }));
ball.castShadow = true; world.add(ball);
// Where the ball is met: fixed, so the blade can be checked against it.
const marker = new THREE.Mesh(new THREE.RingGeometry(.05, .062, 32), new THREE.MeshBasicMaterial({ color: 0xff6b5e, side: THREE.DoubleSide, transparent: true, opacity: .9 }));
world.add(marker);

// Where the ball pitches: this stroke's ball in white, and for the helicopter's two the yorker and a length, faint, to set the new ball against.
const pitchMark = (colour: number, opacity: number) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1.1, .05), new THREE.MeshBasicMaterial({ color: colour, transparent: true, opacity }));
  m.rotation.x = -Math.PI / 2; m.position.y = .006; world.add(m); return m;
};
const pitched = pitchMark(0xffffff, .95), yorkerMark = pitchMark(0xffb08f, .55), lengthMark = pitchMark(0xffb08f, .55);
yorkerMark.position.z = STYLES.YORKER.bounce!; lengthMark.position.z = GAME.bounceZ;

/** Where the ball is at time `t` on the stroke's clock, in the rig's frame. */
function ballAt(t: number): [number, number, number] {
  const at = stroke.ball, { contact, bounceZ, out } = stroke, dt = t - contact;
  if (dt <= 0) {
    const z = at.z - dt * IN_SPEED;
    if (z <= bounceZ) {
      const k = (z - at.z) / (bounceZ - at.z);
      return [at.x, RADIUS + (at.y - RADIUS) * (1 - k) + .18 * k * (1 - k), z];
    }
    const k = Math.min(1, (z - bounceZ) / 9);
    return [at.x, RADIUS + 2.0 * k - .55 * k * k, z];
  }
  const s = dt * out.speed;
  // In the air: up off the bat and over the field, falling as it goes.
  if (out.climb) return [at.x + Math.sin(out.angle) * s, at.y + out.climb * dt - 9.8e-6 * dt * dt, at.z + Math.cos(out.angle) * s];
  // Along the ground: down into it quickly, then through the covers.
  const fall = Math.min(1, dt / 90);
  const y = THREE.MathUtils.lerp(at.y, RADIUS, fall * fall) + .06 * Math.sin(fall * Math.PI);
  return [at.x + Math.sin(out.angle) * s, y, at.z + Math.cos(out.angle) * s];
}

const camera = new THREE.PerspectiveCamera(36, 1, .05, 80);
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true; controls.maxPolarAngle = Math.PI * .49;
const mirror = (p: readonly number[]) => new THREE.Vector3(-(GAME.stanceX + p[0]), p[1], GAME.stanceZ + p[2]);
function placeCamera(view: string) {
  const v = VIEWS[view];
  camera.position.copy(mirror(v.eye)); controls.target.copy(mirror(v.at)); followed = 0; controls.update();
}
/** How far down the pitch he is: the charge takes him a metre out and walks him back. */
const downPitch = () => batter.root.position.z - GAME.stanceZ;
let followed = 0;

/**
 * Puts the batter and the ball at time `t`. Before the swing he rises out of
 * his stance into the backlift as the ball comes, as the game has him do while
 * the bowler runs in, so the loop starts in the stance the stroke ends in
 * rather than snapping from it to the backlift.
 */
function pose(t: number) {
  if (t < 0) {
    batter.reset(); swinging = false;
    batter.prepare(THREE.MathUtils.smoothstep(t, -LEAD_MS, 0)); batter.update(0);
  } else {
    if (!swinging) start();
    batter.update(t);
  }
  ball.position.fromArray(ballAt(t));
  const at = stroke.ball; marker.position.set(at.x, at.y, at.z);
  pitched.position.z = stroke.bounceZ; pitched.position.x = at.x;
  yorkerMark.visible = lengthMark.visible = stroke.bounceZ === FULLER.bounce || !!stroke.helicopter;
  marker.visible = t <= stroke.contact + 140;
  batter.drape();
}

let swinging = false;
function start() {
  batter.reset(); batter.prepare(1); batter.update(0);
  const at = stroke.ball;
  batter.swing(stroke.shot, 0, at.x, at.y, at.z, stroke.charging, !!stroke.lofted, !!stroke.sweeping, !!stroke.levelled, stroke.clip ? CLIP_VERSION : stroke.slogVersion ?? stroke.pullVersion ?? stroke.flickVersion ?? stroke.driveVersion ?? version, !!stroke.spinCut, !!stroke.spinPull, !!stroke.helicopter);
  swinging = true;
}

// ── Controls ─────────────────────────────────────────────────────────────────
const scrub = document.querySelector<HTMLInputElement>('#scrub')!;
const playButton = document.querySelector<HTMLButtonElement>('#play')!;
const readout = document.querySelector<HTMLOutputElement>('#time')!;
const phaseLabel = document.querySelector<HTMLOutputElement>('#phase')!;
const strip_ = document.querySelector<HTMLDivElement>('#frames')!;

// The view opens on the page's pressed key: side on, unless the page says otherwise.
let playing = true, t = -LEAD_MS, speed = .5, previous = performance.now(), view = document.querySelector<HTMLButtonElement>('[data-view][aria-pressed="true"]')?.dataset.view ?? 'side';
const phaseAt = (time: number) => [...stroke.phases].reverse().find(([, at]) => time >= at)?.[0] ?? 'Stance';
function setPlaying(on: boolean) { playing = on; playButton.textContent = on ? 'Pause' : 'Play'; playButton.setAttribute('aria-pressed', String(on)); }
function seek(time: number) { setPlaying(false); t = Math.max(-LEAD_MS, Math.min(stroke.end, time)); }

playButton.onclick = () => setPlaying(!playing);
scrub.oninput = () => seek(Number(scrub.value));
document.querySelector('#back')!.addEventListener('click', () => seek(Math.round(t) - 10));
document.querySelector('#fwd')!.addEventListener('click', () => seek(Math.round(t) + 10));
for (const b of document.querySelectorAll<HTMLButtonElement>('[data-speed]')) {
  b.onclick = () => {
    speed = Number(b.dataset.speed);
    for (const o of document.querySelectorAll('[data-speed]')) o.setAttribute('aria-pressed', String(o === b));
    setPlaying(true);
  };
}
for (const b of document.querySelectorAll<HTMLButtonElement>('[data-stroke]')) {
  b.onclick = () => {
    for (const o of document.querySelectorAll('[data-stroke]')) o.setAttribute('aria-pressed', String(o === b));
    choose(b.dataset.stroke!);
  };
}
for (const b of document.querySelectorAll<HTMLButtonElement>('[data-version]')) {
  b.onclick = () => {
    for (const o of document.querySelectorAll('[data-version]')) o.setAttribute('aria-pressed', String(o === b));
    version = Number(b.dataset.version) as CoverVersion;
    choose('cover');
  };
}
// The gloves: the pair he is built with, or one of the Dressing Room's (`entities/gloves.ts`).
const gloveRow = document.querySelector<HTMLDivElement>('#gloves')!;
function wear(id: string) {
  batter.wearGloves(gloveOf(id));
  for (const o of gloveRow.querySelectorAll('button')) o.setAttribute('aria-pressed', String(o.dataset.glove === id));
  swinging = false; contactSheet(); start();
}
for (const glove of GLOVES) {
  const button = document.createElement('button');
  button.dataset.glove = glove.id; button.textContent = glove.name; button.setAttribute('aria-pressed', 'false');
  button.onclick = () => wear(glove.id);
  gloveRow.append(button);
}
for (const b of document.querySelectorAll<HTMLButtonElement>('[data-view]')) {
  b.onclick = () => {
    view = b.dataset.view!; placeCamera(view);
    for (const o of document.querySelectorAll('[data-view]')) o.setAttribute('aria-pressed', String(o === b));
  };
}
addEventListener('keydown', e => {
  if (e.target instanceof HTMLInputElement && e.target.type !== 'range') return;
  if (e.key === ' ') { e.preventDefault(); setPlaying(!playing); }
  else if (e.key === 'ArrowLeft' || e.key === ',') { e.preventDefault(); seek(Math.round(t) - (e.shiftKey ? 50 : 10)); }
  else if (e.key === 'ArrowRight' || e.key === '.') { e.preventDefault(); seek(Math.round(t) + (e.shiftKey ? 50 : 10)); }
});

function resize() {
  const { clientWidth: width, clientHeight: height } = stage;
  renderer.setSize(width, height, false);
  camera.aspect = width / Math.max(1, height); camera.updateProjectionMatrix();
}
addEventListener('resize', resize);

/** The key poses, each photographed side-on into the strip, and each a way to jump there. */
function contactSheet() {
  const W = 240, H = 300, shotCam = new THREE.PerspectiveCamera(30, W / H, .05, 60);
  renderer.setPixelRatio(1); renderer.setSize(W, H, false);
  strip_.replaceChildren();
  for (const [label, at] of stroke.phases) {
    pose(at);
    const along = new THREE.Vector3(0, 0, downPitch());
    shotCam.position.copy(mirror([4.6, 1.25, .45])).add(along); shotCam.lookAt(mirror([.12, .95, .3]).add(along));
    renderer.render(scene, shotCam);
    const button = document.createElement('button');
    button.className = 'frame'; button.dataset.at = String(at);
    const canvas = document.createElement('canvas'); canvas.width = W; canvas.height = H;
    canvas.getContext('2d')!.drawImage(renderer.domElement, 0, 0, W, H);
    const caption = document.createElement('span');
    caption.innerHTML = `<b>${label}</b><i>${at} ms</i>`;
    button.append(canvas, caption);
    button.onclick = () => seek(at);
    strip_.append(button);
  }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  resize();
}

function frame(now: number) {
  const step = Math.min(now - previous, 50); previous = now;
  if (playing) { t += step * speed; if (t > stroke.end + 300) t = -LEAD_MS; }
  const shown = Math.min(t, stroke.end);
  pose(shown);
  // Down the pitch with him, eye and target together, which keeps the view chosen.
  const follow = downPitch() * .8;
  camera.position.z += follow - followed; controls.target.z += follow - followed; followed = follow;
  scrub.value = String(Math.round(shown));
  readout.textContent = `${Math.round(shown)} ms`;
  const phase = phaseAt(shown);
  phaseLabel.textContent = phase;
  for (const b of strip_.children) (b as HTMLElement).classList.toggle('on', b.querySelector('b')!.textContent === phase);
  controls.update();
  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}

// The cover drive's four versions, each on its own, for stroke-versions.html's list of them.
const coverOnly = { ...STROKES.cover, single: true };
const coverAt = (version: CoverVersion) => ({ ...coverOnly.ball, z: coverOnly.ball.z + COVER_DRIVE_MEETS_AT[version] });
Object.assign(STROKES, {
  // Middled, the one that goes up and over cover.
  cover1: { ...coverOnly, label: 'Cover drive v1', driveVersion: 1, 
    note: 'Version one, played four times in ten and the only one middled for six: the cover drive the game has always played, kept as it was: a short step in, the ball met at 110 ms, the arms out through the line at 220 and the high finish at 410, with the bat pointing out square, held to 570, and home to his guard over the top.',
    out: { ...coverOnly.out, climb: .013 }, phases: coverOnly.phases.filter(([name]) => name !== 'Plant') },
  cover2: { ...coverOnly, ...COVER_STUDY('High finish'), label: 'Cover drive v2', driveVersion: 2, ball: coverAt(2) },
  cover3: { ...coverOnly, label: 'Cover drive v3', driveVersion: 3, 
    note: 'Version three, played once in twenty and four at most: the cover drive the game rebuilt from a side-on slow-motion recording. The front foot is down at 55 ms with the bat still coming, and the ball is met at 110 beside the front pad, under his eyes, 28 cm further down the pitch than version one meets it. The hands go out towards cover at 220 and up to the chin at 310 with the blade still hanging under them, and the checked finish at 410 is held until 600. Then the bat goes home back along its own swing. It keeps the ball down: middled, it is four, never six.',
    ball: coverAt(3) },
  cover4: { ...coverOnly, ...COVER_STUDY('Low finish'), label: 'Cover drive v4', driveVersion: 4, 
    note: 'Version four, played one time in four and four at most: Astra\'s second study of the cover drive. A longer stride than version two\'s and the hips lower over it, the bat let go of later and from lower, and the ball met beside the front pad at 160 ms. The hands stop level with his helmet rather than above it: a checked finish at 435, the lead elbow above the gloves and the blade hanging nearly upright under them as the bowler sees it, held for a quarter of a second. It keeps the ball down: middled, it is four, never six. From the plant on every pose is the study\'s own; the clock is hurried to sit beside the other drives, and the start and the last of the way home are ours.',
    ball: coverAt(4) },
} satisfies Record<string, Stroke>);
const title = document.querySelector<HTMLHeadingElement>('h1')!;
const facts = document.querySelectorAll<HTMLElement>('[data-fact]');
const note = document.querySelector<HTMLSpanElement>('#note-text')!;
/** Puts `key`'s stroke up: its clock on the scrubber, its key poses in the strip, its words. */
function choose(key: string) {
  // The cover drive is whichever of its versions the version buttons say.
  stroke = key === 'cover' ? { ...STROKES[`cover${version}`], single: false } : STROKES[key];
  const [first, ...rest] = stroke.label.split(' ');
  title.innerHTML = `${first} <span>${rest.join(' ')}</span>`;
  facts.forEach((fact, i) => { fact.textContent = stroke.facts[i]; });
  note.textContent = stroke.note;
  for (const b of document.querySelectorAll<HTMLButtonElement>('[data-version]')) b.disabled = !!stroke.single;
  scrub.min = String(-LEAD_MS); scrub.max = String(stroke.end);
  swinging = false; contactSheet(); start();
  t = -LEAD_MS; placeCamera(view); setPlaying(true);
}

const firstGlove = new URLSearchParams(location.search).get('gloves') ?? DEFAULT_GLOVE;
batter.wearGloves(gloveOf(firstGlove));
for (const o of gloveRow.querySelectorAll('button')) o.setAttribute('aria-pressed', String(o.dataset.glove === firstGlove));
// `?stroke=flick2` opens on that stroke; otherwise the page's pressed key does, the cover drive.
const asked = new URLSearchParams(location.search).get('stroke');
const pressed = document.querySelector<HTMLButtonElement>('[data-stroke][aria-pressed="true"]')?.dataset.stroke;
choose(asked && asked in STROKES ? asked : pressed && pressed in STROKES ? pressed : 'cover');
if (matchMedia('(prefers-reduced-motion: reduce)').matches) { setPlaying(false); t = stroke.contact; }
requestAnimationFrame(frame);
