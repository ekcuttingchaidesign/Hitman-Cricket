import { handleOf, ownsHandle } from './game/handle';
import { RECAP_ASKED, RECAP_DOOR, RECAP_EARLY_ASKED, RECAP_YEAR } from './game/recap-door';
import { fetchOwnYear, hasYear, type OwnYear } from './game/recap-api';
import { Presence, liveNow, livePlayers, onLive, refreshLive, type Doing } from './game/live-api';
import { watchLive } from './ui/LiveMarks';
import { marathonDay } from './scene/night';
import { fetchActivity, fetchProfile, saveBio, type OwnActivity, type ProfilePayload } from './game/profile-api';
import { noticesOf, readSeen, unseenCount, weekNotices, writeSeen, type Notice, type NoticeFilter, type WeekNews } from './game/notices';
import { cleanBio } from './server/bio-rules';
import {
  againLabel, beaten, close, placeOnPassing, surviveGoal, surviveResultOf, surviveSurely, surviveVerdict, verdict, type Chase, type Mine,
} from './game/chase';
import { chaseBarMarkup, chaseStripMarkup } from './ui/ChaseUi';
import { heroView } from './game/rank-hero';
import { rankHeroMarkup } from './ui/RankHero';
import { tookTheTop, topSpotView, type TopSpotView } from './game/top-spot';
import { TopSpot } from './ui/TopSpot';
import { chaseEndOf, verdictOf, type VerdictKind, type VerdictView } from './game/match-end';
import { Verdict } from './ui/MatchEnd';
import { buzz, hapticsWanted, setHaptics } from './game/haptics';
import { contactOf, type Contact } from './game/contact';
import { type GameMode, isTest } from './game/modes';
import { blastLights, keepLights } from './game/lights';
import { ADVANCE, CONFIDENCE_FULL, FULLER, GAME, STYLES, SWIPE_ZONES } from './config/gameplay';
import { HEALTH, SURVIVE } from './config/survive';
import { INTRO_STEPS, introDue, noteIntro, type IntroGame } from './ui/MarathonIntro';
import { CONFIDENCE_STEP, KEEPER_STEP, SHOTS_STEP, SUPER10_STEPS, fieldIntroDue, howToDue, keeperIntroDue, noteFieldIntro, noteHowTo, noteKeeperIntro, playedBefore } from './ui/ShotsIntro';
import { CONFIDENCE as MARATHON_CONFIDENCE, LEVEL_BANNER_MS, MARATHON, SETTLE } from './config/marathon';
import type { ArenaCue } from './scene/arena';
import { askedGround, groundFor } from './scene/grounds';
import type { SkyTime } from './scene/sky';
import { SUPER10, batterAt as super10Batter, windowsAt as super10Windows } from './config/super10';
import {
  SURGE, bowlerOf, drawnOf, fieldFor, fieldRules, offScreen, planFor, signalFor, steer, steerOf, surgeAuto, surgeOffered, type FieldSet,
} from './game/super10-field';
import { FieldUi } from './ui/FieldMap';
import { sectorOf } from './scene/flight';
import { MarathonInnings, leftHandersOf, marathonFigures, type Change } from './game/Marathon';
import { soloOf, teamOf, type SoloRow, type TeamRow } from './game/marathon-board';
import { marathonOffer, type MarathonLadder } from './ui/MarathonBoard';
import { shownKph } from './game/speed-gun';
import { Confidence, landedSpecial, pulledBouncer } from './game/Confidence';
import { Health } from './game/Health';
import { TAILENDER, endingOf, inTheSlot, resolveSurvive, resultOf, sledgeDue, teamScore } from './game/Survive';
import { EASE, easeFor, easedSkill, easedWindows, notePlayed, playedIn, seedPlayed } from './game/newcomer';
import { CLASSIC_LIMITS, type InningsLimits } from './game/ScoreManager';
import { CLASSIC_PLAN, MARATHON_PLAN, NETS_BOWLERS, SUPER10_PLAN, SURVIVE_PLAN, knockoutPlan, bouncersEvery, lateCutsEvery, spinCutsEvery, spinPullsEvery, flightsEvery, flightAt, flightLengthOf, marathonFastWear, marathonOnly, roundEvery, spun, withoutYorkers, type NetsBowler } from './game/DeliveryGenerator';
import { Sledger } from './game/Sledge';
import { GameAudio, outcomeSound } from './game/Audio';
import { DeliveryGenerator } from './game/DeliveryGenerator';
import { ballPosition, effectiveLine, flightProgress } from './game/DeliveryTrajectory';
import { InputManager } from './game/InputManager';
import { ScoreManager } from './game/ScoreManager';
import { SeededRandom } from './game/SeededRandom';
import { ShuffleBag } from './game/ShuffleBag';
import { MARK_OF, milestoneOf, nearingEnd, nearingOf, type Milestone, type Moment, type Nearing } from './game/milestone';
import { paceVersionOf, spinVersionOf } from './entities/Bowler';
import { type CutVersion, cutSwing, cutVersionOf, COVER_DRIVE_MEETS_AT, HELICOPTER_MEETS_AT, helicopterVersionOf, ON_DRIVE_MEETS_AT, HOOK_MEETS_AT, PULL_HEIGHT, PULL_MEETS_AT, DEFENCE_BACK_HEIGHT, DEFENCE_BACK_MEETS_AT, DEFENCE_FRONT_MEETS_AT, LATE_CUT_MEETS_AT, PUNCH_MEETS_AT, SLOG_MEETS_AT, SPIN_PULL_MEETS_AT, coverRoll, coverVersionOf, loftVersionOf, straightVersionOf, straightSwing, STRAIGHT_V2_MEETS_AT, pullVersionOf, pullSwing, slogSwing, slogVersionOf, type SlogVersion, spinCutVersionOf, flickSixOf, type FlickSix, squareSixOf, type SquareSix, flickVersionOf, flickBackFoot, FLICK_MEETS_AT, FLICK_V3_MEETS_AT, BACK_FOOT_FLICK, flickSwing, type FlickSwing, type LoftVersion, type StraightVersion, type PullVersion, type Celebration, celebrationLength, HUNDRED_STYLES, hundredPose, type HundredStyle, WALK_STYLES, type WalkStyle } from './entities/Batter';
import { LOFT_SQUARE_MEETS_AT } from './entities/loftedSquare';
import { SQUARE_MEETS_AT } from './entities/squareDrive';
import { CUT_V2_MEETS_AT, cutForm, shortCut } from './entities/cut';
import { PULL_V3_MEETS_AT } from './entities/pull';
import { SLOG_V2_MEETS_AT } from './entities/slog';
import { REVERSE_MEETS_AT, SCOOP_MEETS_AT } from './entities/scoops';
import { COUNTED, countStroke, freshTally, strokeMarks } from './game/stroke-tally';
import { SUPLA_MEETS_AT } from './entities/supla';
import { PICKUP_MEETS_AT } from './entities/pickup';
import { WRIST_MEETS_AT } from './entities/wristFlick';
import { SPIN_CUT_MEETS_AT, SPIN_CUT_V2_MEETS_AT } from './entities/spinCut';
import { helicopterBall, advanceShot, steppedOut, gradeOf, gradeTiming, hookable, loftedDrive, pickupFour, squareSix, suplaShot, fitOf, playedAs, punch, spinCut, spinPull, scoopLine, scoopShot, scoopable, slogSweep, sweeps, chargeable, sweepable, squareDrivable, resolveShot, alwaysHowOut } from './game/ShotResolver';
import { TUTORIAL, tutorialDelivery, tutorialOutcome } from './game/Tutorial';
import type { Delivery, Ending, GamePhase, ShotAttempt, ShotOutcome, ShotType, TimingGrade } from './game/types';
import type { BoardFrame, PauseTone, Primed } from './ui/HUD';
import { BOARD_MODES, type BoardContext } from './ui/Board';
import { GameScene } from './scene/GameScene';
import { cardShown, filmLength, introBars, nextFilm, type Film } from './game/IntroReel';
import { ARRIVAL_ANGLES, ARRIVAL_CARD, ARRIVE, arrivalBars, arrivalDue, type ArrivalAngle } from './game/arrival';
import { walkOnCard, type WalkOnCard } from './game/walk-on-card';
import { catchCamera, catchPace, catchShotOf, catchTimes, spillable, SPILL_ODDS, type CatchShot } from './game/catch-cam';
import { STUMPING, STUMPING_CAMERA } from './game/stumping';
import { endedLog, fieldCamera, freshLog, overRope, OVER_MS, pickAngle, replayCamera, CUT_AFTERS, replayDue, replayPace, replayTimes, shownLog, REPLAYS_PER_INNINGS, MARATHON_PACE, WIPE_MS, type ReplayAngle, type ReplayBall, type ReplayLook, type ReplayStroke, type ReplayTimes } from './game/replay';
import { BEATS, beatAt, cameraAt, showDelivery, showOutcome, showPlan, type CamBeat, type CamShow, type ShowBeat, type ShowPlan } from './game/CameraShow';
import { AFTER_MS, CUE, reelCamera, reelDelivery, reelLength, reelMeets, reelOutcome, reelPace, reelStroke, reelTimes, type CameraPose, type ReelBeat, type ReelShot, type ReelTimes } from './game/ShotReel';
import { POWER_DOODLE_MS, POWER_STYLES, PULL_DOODLE_MS, PULL_PENS, type PowerStyle, type PullPen } from './ui/Milestone';
import { HUD } from './ui/HUD';
import { boundaryCheer, boundaryStreak, GROAN, HUSH, milestoneCheer, MURMUR, nearMiss, RUNUP, SEND_OFF } from './game/crowd';
import { afterBall, disappointment, HABITS, outNearMilestone, PACES } from './game/afterBall';
import type { AfterBall, CoverVersion, Hurt } from './entities/Batter';
import {
  chaseFor, claimName, fetchBoard, fetchMarathonBoard, fetchStanding, fetchSuper10Board, fetchSurviveBoard, forgetBoard, submitInnings,
  submitMarathon, submitSuper10, submitSurvive,
  type BoardPayload, type BoardState, type PostStanding, type SurvivePayload, type MarathonPayload, type SubmitResult, type Super10Payload, type Super10Row,
} from './game/board-api';
import { battersOf, super10FiguresFrom, super10From, super10SoloOf, type Super10Innings } from './game/super10-board';
import {
  forgetPasswordKnown, markPasswordKnown, markProfileDone, onPlayerWritten, passwordKnown, profileDone,
  readHand, readPlayer, writeHand, writePlayer, type Hand,
} from './game/player';
import { leaveTicket } from './game/return-ticket';
import {
  offerRestoreHere, restoreOfferDismissed, restoreOfferDone, restoreOfferShown,
} from './game/restore-offer';
import { cardOffer, super10AsBoardRow, super10Offer, type BoardTab, type CardOffer, type SheetTab } from './ui/Leaderboard';
import {
  bestStanding, careerBoardOf, placesOf, type AnyCareer, type LadderTab,
} from './ui/CareerBoard';
import { statsFacts, type StatsFacts } from './game/StatsCard';
import { gameLink, keyWhatsappLink } from './game/Share';
import { keyImage, keyImageName, prepareKeyAssets } from './game/KeyImage';
import {
  countInnings, fetchCareerBoards, fetchMyCareer, forgetCareer, heldCareer, mintNonce,
  type CareerBoards, type CareerRow,
} from './game/career-api';
import { blastTally, emptyBlast, emptyMarathon, emptySuper10, emptySurvive, type BlastTally, type CareerMode, type MarathonTally, type Super10Tally, type SurviveTally } from './game/career';
import { demoBoard, demoCareers, demoMarathon, demoRivals, demoSurvive, demoWanted, fillMarathon, fillRivals } from './game/demo-board';
import { forgetKey, keepKey, keyView, markKeySaved } from './game/recovery';
import {
  findPlayers, findQuestion, firstCareerKey, newCareerKey, passwordStatus, recoverByAnswer, restoreByPassword, restoreRecord,
  setCareerPassword,
} from './game/recovery-api';
import { endCardDue, readIgnored, sheetDue, statsCardDue, writeIgnored, type PasswordState } from './game/password-nudge';
import type { RestoreEntry } from './ui/HUD';
import type { PasswordEntry, PasswordMode } from './ui/Password';
import type { LocalCareer } from './ui/Restore';
import type { StatsSheetView, StatsSlide } from './ui/StatsSheet';
import { headline } from './ui/Activity';
import type { BatterKit } from './entities/Batter';
import { STORIES, markWhatsNewShown, whatsNewDue } from './game/whats-new';
import type { StoriesWhere } from './ui/WhatsNew';
import { climbedTo, standingOf, tierMeasure, TIERS, type Granted } from './game/tier';
import { LevelUp } from './ui/LevelUp';
import { BATS, FREE_BAT, FREE_BATS, batSteps, nextUp, outfitSteps, FREE_OUTFIT, FREE_OUTFITS, FREE_SUPER10, OUTFITS, WELCOME_BAT, batOf, batOwned, earned, isSuper10Kit, outfitOf, outfitOwned, super10KitFor, super10KitOf, super10Owned, type BatId, type BatSkin, type DressingRecord, type Outfit, type OutfitId } from './game/dressing';
import type { DressingRoom } from './ui/DressingRoom';
import type { UnlockItem, UnlockMoment } from './ui/Unlock';
import { heldRewards, noteRewards, type RewardNews } from './game/week-rewards-store';
import { REWARDS, rewardKept, rewardsBy } from './game/week-rewards';
import { onDressingWrite, readDressing, seenKey, writeDressing } from './game/dressing-store';
import { gloveOf, type GloveDesign, type GuardId } from './entities/gloves';
import { fetchSaved, sendSaved } from './game/dressing-api';
import { mergeDressing, sameDressing, type SavedDressing } from './game/dressing-sync';
import type { ModeSelectView } from './ui/ModeSelect';
import { fetchMyWeek, fetchWeek, forgetWeek, onReign, reigningSlogger } from './game/week-api';
import { profileWeekView,
  chipPop, coverWeekLine, endWeekView, pauseWeekView, weekCardView, weekChip, weekEndView, weekLateView, weekScreenView, withStanding, yourWeekView, type WeekAgo,
  type WeekEndView,
} from './game/week-view';
import type { WeekHeld } from './server/week-guard';
import type { PlayerWeek, WeekAnswer, WeekPost } from './server/week-store';
import { InningsStart } from './game/week-start';
import { GRACE_MS, cleanWeek, gainOf, isWeekMode, weekBefore, weekEnd, weekStart, type WeekMode, type WeekResult } from './game/week-race';
import { RECENT_MS, coverParallax, type CoverBoard } from './ui/Cover';
import { HEADLINE_MS, answeredBy, noteAnswered, readAnswered } from './game/answered';
import { surviveLine as surviveResult } from './ui/SurviveBoard';
import type { BlastCareer, MarathonCareer, Super10Career, SurviveCareer } from './game/career';
import type { SurviveInnings } from './game/survive-board';
import { openFeedback } from './ui/Feedback';
import { feedbackGiven, type FeedbackContext } from './game/feedback';
import { sendFeedback } from './game/feedback-api';
import { lineupOf } from './game/super10-squads';
import { NEW_BATSMAN, blastMates, mateFace, type BlastMate } from './game/blast-squad';
import { SUPER10_KITS, super10Number, type Super10Kit, type Super10KitId } from './game/super10-kits';
import { askRating, type RatingPrompt } from './ui/Rating';
import {
  counted, dismissed, mintRef, nextAsk, rated, readMemory, writeMemory,
  type RatedMode, type RatedThing, type RatingMoment,
} from './game/rating';
import { asSurvive, surviveOffer } from './ui/SurviveBoard';
import type { SurviveRow } from './game/survive-board';
import { adoptPlayerId, playerId } from './game/identity';
import { asInnings } from './ui/Leaderboard';
import type { BoardRow } from './game/leaderboard';
import {
  ballsBand, blowsBand, counting, inningsBand, injuryBand, marathonBestBand, marathonOversBand, marathonTotalBand, marksPassed,
  restoreFailure, roomBand, scoreBand,
  track, trackOnce,
} from './game/analytics';
import { hurtNoteSeen, markHurtNoteSeen } from './game/private-mode';
import { practiceSwitches } from './game/practice';
import { CAMERAS, readCamera, saveCamera, type CameraId } from './game/camera';
import { readVisits, today, visiting, writeVisits } from './game/visits';
import { batting, readPlaytime, writePlaytime } from './game/playtime';
import { ChallengeRun, ageOf, emptyList, noteResult, recentForm, rivalryView, roomView, type ListView, type Me, type ResultView, type RoomView } from './game/Challenge';
import {
  CODE_PARAM, challengeLink, copy, fetchRivalsBoard, hideChallenge, readUnsent, rivalryEntries, seenHere, sendDecline, sendNudge, sendWalk, whatsapp,
  type Challenge, type ChallengeMode, type RivalsRow,
} from './game/challenge-api';
import { MODE_WORD, aimFor, footState, inviteRow, left as timeLeft, leftBehind, recordIn, roomSeed, waitingOnMe, type FootState } from './game/invite';
import type { GhostBall, ListRowView, ListSections, RoomAct } from './ui/HUD';
import { NAME_BLOCKED_REASON, nameBlocked } from './server/name-filter';
import { nameProblem, renameReason, siblingReason } from './server/name-rules';
import { cleanName, foldName } from './server/board-store';
import { avatarSrc, kitDeal } from './config/board';
import { encodeInnings, limitsOf } from './game/ball-string';
import { HOLD_MS, READY_MS, heldOf } from './ui/KnockoutHeld';
import { swingFourthOf } from './game/free-hit';
import { matchPlan, seatBallOf } from './game/knockout-replay';
import { lastCard, mineIn, pointsNote, pointsWord, resultsOf } from './game/knockout-told';
import { LIVE_RULES, weekOf } from './game/knockout-points';
import { KNOCKOUT, KnockoutRoom, chipOf, cutLine, freeHitOf, knockoutScreen, overLine, type BallNews, type Play, type Seat, type SeatBall, type SeatSpec, sampleTrack, storyFrom, trackOf, type TrackMood } from './game/knockout';
import { KnockoutMoment, ordinal, type MomentView } from './ui/KnockoutMoment';
import type { RingView, WatchHeader } from './ui/KnockoutWatch';
import type { ResultsView } from './ui/KnockoutResults';
import { KNOCKOUT_HERO, markRulesSeen, readTally, rulesSeen, tallyRoom } from './ui/KnockoutHome';
import { FriendsScreen, LobbyScreen, type AroundPlayer, type LobbyView } from './ui/KnockoutFriends';
import {
  MATCH_BEAT_MS, MATCH_PARAM, MatchLink, awayInMatch, backToRoom, ballChar, ballInMatch, beatInMatch, doneMatch, hostMatch, inviteToMatch, joinMatch, keepMatch, leaveMatch, settleMatch,
  nudgeInMatch, reactInMatch, watchInMatch, readKnockoutBoards, readKnockoutCareer, readKnockoutStanding, readMatchInvites, readyMatch, removeFromMatch, startMatch,
  type KnockoutStanding, type MatchInviteView, type MatchView, type Me as MatchMe, type StoredResult,
} from './game/knockout-api';
import { KnockoutBoard } from './ui/KnockoutBoard';
import { cleanMatchCode } from './game/match-code';
import { AWAY_MS, STALL_MS } from './server/knockout-store';
import { type BallHow, packHow, readHow } from './game/ball-how';
import { demoRoom, demoWanted as roomDemoWanted } from './game/room-demo';
/** The phases that count as playing. Not the cover, the end card or a pause. */
const LIVE: GamePhase[] = ['READY', 'BOWLER_RUNUP', 'BALL_IN_FLIGHT', 'SHOT_RESOLVE', 'RESULT'];

/** How long a counted innings waits before its second and final attempt. */
const RETRY_MS = 4000;
/** How far along its flight the cut off pace meets the ball (`CUT_V2_MEETS_AT`). */
const CUT_MET = 1 - CUT_V2_MEETS_AT / (GAME.releaseZ - GAME.contactZ);
/** This browser's storage, as the newcomer's count reads and writes it. Storage turned off reads as empty. */
const readStored = (key: string) => { try { return localStorage.getItem(key); } catch { return null; } };
const writeStored = (key: string, value: string) => { try { localStorage.setItem(key, value); } catch { /* Then it is not kept. */ } };
/** The week whose end screen this browser has shown (`weekOverDue`): once a week, never again for it. */
const WEEK_OVER_KEY = 'hitman-week-over';
/** The week whose Champion's Locker this browser has opened, for its Slogger. */
const CHAMPION_KEY = 'hitman-champion-locker';
/** The longest the name sheet says SAVING… before it treats the board as away. */
const PROFILE_PATIENCE_MS = 8000;
/**
 * How long the end card stands on its own before the stars rise under it. Long
 * enough to read the score, which is what the player is looking at first.
 */
const RATING_DELAY_MS = 1600;
/** How long the end card stands before an unlock goes over it. */
const UNLOCK_DELAY_MS = 1100;
/** The piece an unlock is of, as the Dressing Room's record names it. */
const unlockKey = ({ moment }: UnlockItem) => moment.kind === 'bat' ? seenKey('bat', moment.bat.id) : seenKey('kit', moment.to.id);
/** How long after a change to the Dressing Room it is sent to the store: a run of taps is one save. */
const DRESSING_SEND_MS = 1500;
/** Which innings is being played. The two share a loop and almost nothing else. */
export type { GameMode } from './game/modes';

/**
 * Whether this bundle was built to play Survive and nothing else. Set by the
 * GitHub Pages workflow, and the reason that deployment can exist at all: the
 * host cannot serve the board's two functions, and this build never asks it to.
 */
const SURVIVE_ONLY = !!import.meta.env.VITE_SURVIVE_ONLY;
/**
 * Super10's playtest build for GitHub Pages, as Survive's is: Super10 and
 * nothing else, practice as it is everywhere until it has a board, with no
 * server behind it (`main.ts` keeps the player in the browser, as a private
 * window does). The other modes, the boards and the stories are not reached.
 */
const SUPER10_ONLY = !!import.meta.env.VITE_SUPER10_ONLY;
/** A build published where nothing answers `/api`: no board, and nothing that goes looking for one. */
const NO_BOARD = SURVIVE_ONLY || SUPER10_ONLY;
/** How often the list of matches is asked again while the cover or a card is up: a challenge sent mid-visit arrives within this. */
const LIST_REFRESH_MS = 2 * 60_000;
/** How long DECLINE can be taken back. */
const DECLINE_UNDO_MS = 5000;

/**
 * Whether this build offers the Test match at all.
 *
 * Off unless asked for. The mode is still in playtest and the production ground
 * is not where that happens — somebody arriving for the five-over innings should
 * get the five-over innings, not a choice between it and a mode still being
 * tuned. The Pages build sets `VITE_SURVIVE_ONLY` and plays nothing else; every
 * other build gets the classic innings and no picker.
 *
 * `?mode=SURVIVE` still works, so the mode stays one link away for anyone
 * testing it. It is hidden, not removed.
 */
/**
 * `?day=evening` (or `morning`, `noon`, `afternoon`, or a number from 0 to 1)
 * holds an innings at that time of day, in any game played by day: for
 * looking at a light, and for whoever likes batting in it. Only the light.
 */
/** `?howout=1`: the two dismissals laid over a wicket (`howOut`) every time they can be. Practice. */
alwaysHowOut(new URLSearchParams(location.search).get('howout') === '1');
const DAY_ASKED = (() => {
  const asked = new URLSearchParams(location.search).get('day')?.toLowerCase();
  if (!asked) return null;
  const named = ({ morning: 0, noon: 0.42, midday: 0.42, afternoon: 0.78, evening: 1 } as Record<string, number>)[asked];
  const at = named ?? Number(asked);
  return Number.isFinite(at) ? Math.min(1, Math.max(0, at)) : null;
})();
const SHOW_SURVIVE = SURVIVE_ONLY || !!import.meta.env.VITE_SHOW_SURVIVE;
/**
 * Whether the Test Marathon has a card on the picker.
 *
 * Everywhere but production until it launches: a preview is where it is
 * played and judged, and a player there should reach it the way a player will,
 * from Select Mode rather than from a link somebody remembered.
 * `VITE_SHOW_MARATHON` is the switch launch turns on for production.
 */
const SHOW_MARATHON = !SURVIVE_ONLY && (!!import.meta.env.VITE_SHOW_MARATHON
  || import.meta.env.VITE_VERCEL_ENV !== 'production');
/**
 * Whether the Test Marathon can be reached from here, and so whether its board
 * has a tab: from the picker, or from a link that names it (`?mode=marathon`).
 */
/**
 * Whether the new boards — the Marathon's two ladders and the Rivals ranking —
 * carry made-up rows among the real ones (`fillMarathon`, `fillRivals`). Off
 * production only: a preview nobody has played them on shows a board worth
 * looking at, and a real innings still lands in its true place among them.
 */
const PREVIEW_FILL = !SURVIVE_ONLY && import.meta.env.VITE_VERCEL_ENV !== 'production';
/** The site players are on: what the checks' links do elsewhere (`?debug=1`, `?seed=`) they do not do here. */
const LIVE_SITE = import.meta.env.VITE_VERCEL_ENV === 'production';
/** The ground a link asks for (`?ground=`), which every innings is then played on: otherwise the game and the lights pick it (`groundFor`). */
const ASKED_GROUND = askedGround(location.search);
/**
 * The visit's coins for the grounds, tossed once each so the venue holds for
 * the visit (`groundFor`): the Blast's, the pavilion under a half and the
 * stadium over; the Tests', the pavilion, the stadium and the canopy a third
 * each. Two coins, so the Blast's ground says nothing about a Test's.
 */
/** A camera switched away from within this many balls of being picked counts as given up on (`camera-quit-…`). */
const CAMERA_QUIT_BALLS = 6;
/**
 * The room after the player has gone (section 51): a ball every this often
 * while nobody watches; watched, a ball's run-up waits `WATCH_LEAD` and the
 * ball stays dead `WATCH_TAIL` after it settles, as the game's own ball does.
 */
interface RoomBall {
  start: number; delivery: Delivery; news: BallNews; seat: number; play: Play | null;
  /** A friend's ball as their phone told it (`ball-how.ts`): staged as a replay stages one's own, where there is one. */
  how?: BallHow | null;
  swung: boolean; struck: boolean; shown: boolean; told: boolean; presentAt: number; endAt: number; outcome: ShotOutcome | null;
}
/** What somebody around now is batting, said in the friends screen's list. */
const MODE_WORD_LIVE: Record<string, string> = { classic: 'the Blast', marathon: 'a Test Marathon', survive: 'Test Survival', super10: 'Super10' };
const ROOM_BALL_MS = 6500, ROOM_FIRST_MS = 5500, WATCH_LEAD = 700, WATCH_TAIL = 1100;
/**
 * The room's end, on one clock (section 52's beats), in the page's milliseconds from the moment the
 * last ball's call has stood: the lights answer at once, MATCH OVER at `over`, the count to Results
 * from `count` for three seconds, the wipe at `wipe`, and Results under it halfway through.
 */
const ROOM_END = { over: 400, wipe: 4000 } as const;
/** WINNER's keys land at 2.6 seconds and it settles by 3: its count to Results starts after that (`ROOM_END` from here). */
const WON_RESULTS_MS = 2800;
interface RoomEnding { from: number; lit: boolean; shown: boolean; wiped: boolean; done: boolean; pin?: number }
/** How long after the cut's ball the floodlights answer it, so the ball's own call has landed first. */
const FLOOD_AFTER_MS = 450;
/** The crowd's swell at a cut: a four's, a little bigger. */
const CUT_CHEER = { size: 'mid', peak: .62, decay: 1.6, swell: .6 } as const;
/** Super Knockout's hit-stop on the player's wicket (`knockoutHit`). */
const HIT_STOP_MS = 120;
const VENUE_COIN = { blast: Math.random(), test: Math.random() } as const;
const MARATHON_OPEN = SHOW_MARATHON || (!SURVIVE_ONLY
  && new URLSearchParams(location.search).get('mode')?.toLowerCase() === 'marathon');
/**
 * Whether Super10 can be played here: everywhere but the Survive-only build,
 * since its release, from its PLAY card, its story and `?mode=super10`. (While
 * it was built it was off production only.)
 */
/** How long the bowler waits at his mark in a break Power Surge is offered in. */
const SURGE_WAIT_MS = 1600;
/** The overs a Super10 crowd sends a Mexican wave round the arena at the top of: the third, sixth and eighth. */
const WAVE_OVERS = [2, 5, 7];
const SUPER10_OPEN = SUPER10_ONLY || !SURVIVE_ONLY;
/**
 * Super Knockout, stage one: `?knockout=1` walks out into a practice room of
 * the player and eleven subs, the Blast's ball with one wicket, the lowest
 * totals cut at the end of every over (`game/knockout.ts`). Nothing is sent;
 * the switch makes it practice (`practice.ts`). Not in the two Pages builds.
 */
const KNOCKOUT_ASKED = !NO_BOARD && new URLSearchParams(location.search).get('knockout') === '1';
/**
 * Super Knockout on Choose a mode (its poster, its card, its home and its
 * rules, and matches with friends): everywhere there is a board, production
 * included since its release (24 November 2026), and never in the two Pages
 * builds, which have none.
 */
/** How often a phone with a room's lobby on screen says it is still there (the store calls a friend away after `LOBBY_AWAY_MS`). */
const LOBBY_BEAT_MS = 8000;
/** How often a phone with a friend's story open says who it is watching (the store lets it lapse after `WATCH_FRESH_MS`). */
const WATCH_BEAT_MS = 10_000;
const KNOCKOUT_OPEN = !NO_BOARD && !SURVIVE_ONLY && !SUPER10_ONLY;
/** `?matchlog=1`: where a match with friends stands on this phone, on a line over the screen (`matchLog`). */
const MATCH_LOG = new URLSearchParams(location.search).get('matchlog') === '1';
/** How often a player who is not batting is asked whether somebody has invited them to a match. */
const INVITE_POLL_MS = 6000;
/** A ball on its way or being played: nothing of a match is worked out or drawn until it is dead. */
const MATCH_BALL_LIVE: GamePhase[] = ['BOWLER_RUNUP', 'BALL_IN_FLIGHT', 'SHOT_RESOLVE'];
/** How soon the room asks again to have a sub bat for somebody the store said was not away yet. */
/** A check-in this long overdue goes even with a ball live: well inside the store's wait before it takes a phone for away. */
const MATCH_BEAT_OVERDUE_MS = 11_000;
const MATCH_REASK_MS = 8000;
/** Its innings, for `ScoreManager`: one wicket, and balls enough for the room's longest match. */
const KNOCKOUT_LIMITS: InningsLimits = { totalBalls: KNOCKOUT.maxBalls, maxWickets: 1, ballsPerOver: KNOCKOUT.ballsPerOver };
/** Challenges from a profile in Super10: wherever Super10 is played and a room can be reached. */
const SUPER10_CHALLENGES = SUPER10_OPEN && !NO_BOARD;
/** Super10's kits on the Dressing Room's kit shelf: wherever Super10 is played beside the other modes. */
const SUPER10_SHELF = SUPER10_OPEN && !SUPER10_ONLY;
/** The mode a browser played last, which Choose a mode's rail opens on; a new player starts on the Blast. */
const LAST_MODE_KEY = 'hitman-last-mode';
/** Which walk-on film this browser saw last, so the next visit opens on the other (`nextFilm`). */
const WALK_ON_KEY = 'hitman-walk-on';
/** The pause sheet's replays switch: 'off', or anything else for on. */
const REPLAYS_KEY = 'hitman-replays';
/** A ball as the scene was told it, kept for its replay: see `Game.keepForReplay`. */
/** A ball he never swung at, kept for a replay of it all the same: bowled leaving it. Never told to the scene. */
const NO_SWING: Kept['swing'] = { shot: 'DEFEND', at: Infinity, charging: false, lofted: false, sweeping: false, levelled: false, version: 2, meets: 1, cutting: false, spinPulling: false, stroke: null };
interface Kept {
  delivery: Delivery;
  swing: {
    shot: ShotType; at: number; charging: boolean; lofted: boolean; sweeping: boolean; levelled: boolean;
    version: CoverVersion; meets: number; cutting: boolean; spinPulling: boolean; helicopter?: boolean; stroke: ReplayStroke | null;
  };
  outcome: ShotOutcome;
  /** From release: the swing, the ball resolved, and the bat on it; and from the bat, the ball where it was going. */
  swingAfter: number; resolveAfter: number; contactAfter: number; arrives: number; held?: number; bowled?: boolean;
}
function lastMode(): 'CLASSIC' | 'MARATHON' | 'SURVIVE' | 'SUPER10' | 'KNOCKOUT' {
  try {
    const kept = localStorage.getItem(LAST_MODE_KEY);
    return kept === 'MARATHON' || kept === 'SURVIVE' || (kept === 'SUPER10' && SUPER10_OPEN && !SUPER10_ONLY) || (kept === 'KNOCKOUT' && KNOCKOUT_OPEN) ? kept : 'CLASSIC';
  } catch { return 'CLASSIC'; }
}

/**
 * When the ghost's ball appears, and how long it holds.
 *
 * There are 2,440ms between one ball resolving and the next being released —
 * `resultMs` 1050, `readyMs` 550, `runupMs` 840. The player's own result owns
 * the first beat; the ghost takes the second and is gone before the bowler
 * lets go. Neither number is guessed: they are read off `GAME`, so a change to
 * the innings' pacing carries the flash with it rather than leaving it stranded
 * over a delivery.
 */
const GHOST_AFTER_MS = 900;
const GHOST_FOR_MS = 1200;

/**
 * Whether the spinner bowls the whole innings.
 *
 * A playtest build, and it exists because of what this branch added: the flat
 * sweep, the slog sweep and the leg-side flick are now three different answers
 * to the same swipe, and which one is right depends on which way the ball is
 * turning. All three live in one over out of five, so looking at them meant
 * batting out two overs of seam first, every time. This hands him the lot.
 *
 * Nothing else changes — the same lines, the same turn, the same arm balls,
 * the same scoring. It is only ever the spinner at the other end.
 */
const SPIN_ONLY = !!import.meta.env.VITE_SPIN_ONLY;
/**
 * A playtest build for the charge: the meter is full every ball and every ball
 * can be walked at, so the stroke can be looked at without batting for it.
 * Set to `ball`, it is only the ball — on the stumps, on a length, at a medium
 * pacer's pace — with the meter left to the innings, for looking at the
 * strokes a perfect drive plays when there is no charge to play instead.
 */
const CHARGE_ONLY = import.meta.env.VITE_CHARGE_ONLY ?? '';
/**
 * How slowly the clock runs through the charge, for comparing playtest
 * builds against each other. Half speed unless a build says otherwise; 1 is
 * no slow motion at all.
 */
const CHARGE_SLOWMO = Number(import.meta.env.VITE_CHARGE_SLOWMO) || 0.65;

const SURVIVE_LIMITS: InningsLimits = {
  totalBalls: SURVIVE.totalBalls, maxWickets: SURVIVE.maxWickets, ballsPerOver: SURVIVE.ballsPerOver,
};
/**
 * The Marathon's, for `ScoreManager` alone: it keeps the team's runs and balls
 * for everything that reads them. When the innings ends is `MarathonInnings`'s
 * to say — a batter carried off is not a wicket, but he is gone.
 */
const MARATHON_LIMITS: InningsLimits = {
  totalBalls: MARATHON.maxBalls, maxWickets: MARATHON.batters, ballsPerOver: MARATHON.ballsPerOver,
};
/** Super10's: ten overs, three wickets, and `ScoreManager` ends it on either. */
const SUPER10_LIMITS: InningsLimits = {
  totalBalls: SUPER10.totalBalls, maxWickets: SUPER10.maxWickets, ballsPerOver: SUPER10.ballsPerOver,
};

/** The longest the bowler waits past `readyMs` for the field to be back on its marks. */
const FIELD_WAIT_MS = 6000;
/**
 * And for the batter to finish tapping his bat down (`Batter.tapping`): a tap
 * is about a second and a quarter, and one cut short by the run-up was a dip.
 */
const TAP_WAIT_MS = 1400;
/** After the keeper's card is put away, how long the spinner stands at his mark before he runs in, so the player is set for his first ball. */
const KEEPER_SETTLE_MS = 1200;
/** How much play is kept in memory before it is added to the day's and week's totals: a mark goes out at most this late. */
const BATTED_FOLD_MS = 5000;

export class Game {
  private phase: GamePhase = 'START';
  private previousPhase: GamePhase = 'READY';
  private elapsed = 0; private phaseStart = 0; private previousFrame = 0; private frameId = 0;
  /**
   * The `requestAnimationFrame` stamp `elapsed` was last brought up to. Input is
   * timed against it rather than against `elapsed` alone — see `clockAt`.
   */
  private frameClock = 0;
  private score = new ScoreManager();
  /** Full, it buys one charge down the pitch. */
  private confidence = new Confidence();
  /**
   * Which innings is being played. Everything that differs between them is
   * reached through the four getters below rather than by branching at the call
   * site, so the loop itself reads the same in both.
   */
  private mode: GameMode = 'CLASSIC';
  /**
   * The Test modes: what is left of the batter in. In a Marathon it is
   * whichever of the three is in, and is handed on when the next walks out.
   */
  private health = new Health();
  /** Survive only: how the innings finished. */
  private ending: Ending | null = null;
  /** The Marathon only: its three batters and its end. */
  private marathon: MarathonInnings | null = null;
  /** The Super Knockout practice room this innings is batted in, behind `?knockout=1`. */
  private knockout: KnockoutRoom | null = null;
  /** What the Marathon has put up this innings: the swing coming on, and the express bowler's first over. */
  private told = { swing: false };
  /**
   * Super10's field this innings: the over it was last set for, the over Power
   * Surge was taken in, the field in play, the lines the batter's boundaries
   * went along, which the bowlers read at the top of an over (`planFor`), and
   * the wickets down when the last over began.
   */
  private s10 = Game.freshField();
  private static freshField() {
    return { over: -1, surged: null as number | null, field: null as FieldSet | null, boundaries: [] as number[], wicketsAtOver: 0 };
  }
  /** Whether the stroke just played was the flick, which has an arc of its own. */
  private flickPlayed = false;
  private fieldUi!: FieldUi;
  /** When the bowler may set off, if a level's banner is up: he waits for it as for the field. */
  private bannerUntil = 0;
  /**
   * Super Knockout's held scoreboard (`KnockoutHeld.ts`): when the hold
   * began, on the game's clock, or null; how much of this wait's `HOLD_MS`
   * is spent, so letting go and holding again never stretches it; and the
   * ball it was spent on.
   */
  /** The last cut, for the ground's screen, and the ball it fell after. */
  private koCut: { at: number; gone: Seat[] } | null = null;
  private held: number | null = null;
  private heldSpent = 0;
  private heldBall = -1;
  private heldWas = 0;
  /** Where the batter who played the last ball came in, in the team's history: his fifty is his own. */
  private playedFrom = 0;
  /** The last ball took the man in out of the innings, and the next walks out once it is dead. */
  private changed: Change = null;
  /** The last ball put him on the ground. */
  private felled = false;
  /** The score he walked out to, nine down. Cosmetic, and drawn from the seed. */
  private chasing = 0;
  /** Another player's best being chased, from CHASE on their profile; null when nobody's is. */
  private chase: Chase | null = null;
  /** Three balls that went nowhere and the fielders have something to say. */
  private sledger = new Sledger();
  private sledgeDue = false;
  /**
   * The ball just played was a moment — his fifty, his hundred, or the sixth
   * six in a row — and he celebrates it once the ball is dead: not on the
   * swipe, and not over the flight of the ball that got him there.
   * `celebrating` holds the next ball back for exactly as long as it takes,
   * and no longer.
   */
  private milestoneDue: Moment | null = null;
  private celebrating = 0;
  /** The wait for one of those moments that is on the screen, if any: see Nearing.ts. */
  private nearing: Nearing | null = null;
  /** The ball the field last had something to say on, so they do not repeat themselves. */
  private lastSledge = 0;
  private rng = new SeededRandom(1); private generator = new DeliveryGenerator(this.rng);
  private delivery: Delivery | null = null; private attempt: ShotAttempt | null = null; private outcome: ShotOutcome | null = null;
  /** What the batter last did once a ball was done with, so he does not do it twice running. */
  private lastAfterBall: AfterBall | null = null;
  /** Balls since he last did any of them, and sweeps and scoops scored off: see `Habit`. */
  private afterBallSince = Infinity; private sweepsScored = 0;
  /** A dismissed batter's reaction, which the result is held open for: see `resultMs`. */
  private afterBallUntil = -Infinity;
  private best = 0; private bounced = false; private seed = 0;
  /** Innings begun this session, for telling a replay from a first go. */
  private innings = 0;
  /**
   * Milliseconds actually spent playing this session: the clock runs while a
   * ball is live, the bowler is walking back or the call is on screen, and stops
   * for a pause, a hidden tab, the cover and the end card. A tab left open on
   * the cover all afternoon has not been played all afternoon.
   */
  private playedMs = 0;
  /**
   * Play not yet added to the day's and week's totals (`playtime.ts`), folded
   * in every few seconds and when the tab is hidden, and whether this browser
   * keeps those totals at all: not where it cannot remember or is not counted.
   */
  private batted = 0;
  private timing = false;
  /** What that clock read when this innings began. */
  private inningsFrom = 0;
  /** What this innings did with the spinner's short ball and the pull off him, and with the bouncer to hook, counted at its end. */
  private spinPulls = freshTally(); private hooks = freshTally();
  /** The fifty as last fetched, and who the board thinks you are. */
  private board: BoardRow[] = [];
  /**
   * Whether the board has ever answered. Not the same as holding rows: a board
   * that answered with nothing is the launch-day board, and somebody has to be
   * allowed to be first on it.
   */
  private boardSeen = false;
  /**
   * How many times each board has been written by something other than a fetch.
   *
   * A board's rows arrive from a request made some time ago, and by the time
   * they do the player may have claimed a place — which is answered with the
   * board the claim was written to, newer than anything already in flight. Each
   * fetch notes the number on the way out and drops what it brought back if the
   * number has moved since; otherwise a picture of the board from before the
   * claim lands on top of it and takes the row the player just took off the
   * screen they took it on.
   *
   * Only a claim moves the number. Two fetches racing each other are two reads
   * of the same store seconds apart, so either may write and the later one
   * simply wins — cancelling one for the other would throw away rows that a
   * failed fetch then has nothing to replace, and an innings-end strip reads
   * these rows to decide whether there is a place worth offering.
   */
  private boardEpoch = 0;
  private surviveEpoch = 0;
  /** The Test fifty, and whether that board has ever answered. Its own ladder. */
  private surviveRows: SurviveRow[] = [];
  private surviveSeen = false;
  /** Super10's fifty, and whether that board has ever answered. Its own ladder: best team total. */
  private super10Rows: Super10Row[] = [];
  private super10Seen = false;
  /** Super10's Batters board as last fetched: the best innings by one of the five. */
  private super10Solo: SoloRow[] = [];
  /** Both Super10 boards off one answer; one cached before the Batters were kept leaves theirs as it was. */
  private takeSuper10(payload: Super10Payload) {
    this.super10Seen = true;
    this.super10Rows = payload.rows;
    if (payload.solo) this.super10Solo = payload.solo.rows;
  }
  /** This browser's own best Super10 total, kept apart from the Blast's (`hitman-best-super10`). */
  private super10Best = 0;
  /**
   * Whether the batter has been critical yet this innings, so the meter's own
   * lesson is shown once and the analytics count the innings rather than the
   * balls. The "once ever" half of it lives in `localStorage`; this is only the
   * "once this innings" half.
   */
  private wasCritical = false;
  /**
   * The injury notice, waiting for a gap to appear in.
   *
   * It cannot be shown the moment the blow lands: that happens inside the
   * shot-resolution block, and `setPhase('SHOT_RESOLVE')` runs immediately
   * after it — so a pause taken there was overwritten a line later and the
   * panel sat over a game that was still bowling. Dismissing it then *paused*
   * the innings instead of resuming it, which is the exact opposite of the
   * button's label. So it waits for the ball to finish and goes up in the gap
   * before the next one.
   */
  private noticeDue = false;
  private player: string | null = null;
  /** The match room this browser has open, and the innings it is batting in it. */
  private challenge = new ChallengeRun();
  /** Which question the name panel is open for: joining a room, or making one. */
  private asking: 'join' | 'create' = 'join';
  /** Which ladder the sheet is showing, which is the tab drawn as the live one. */
  private boardTab: BoardTab = 'classic';
  /** Which ladder of that mode the sheet is on. The innings board, always, to open. */
  private boardLadder: LadderTab = 'best';
  /**
   * Which of the three tabs is lit. Held apart from `boardTab`, which stays on
   * the last *game* looked at — the card under My Stats belongs to a mode, and
   * tabbing away and back has to land where the player was rather than on
   * whichever game the build opens with.
   */
  private sheetTab: SheetTab = 'classic';
  /** Each mode's career boards, held from the last fetch. */
  private careerBoards: Partial<Record<CareerMode, CareerBoards<AnyCareer>>> = {};
  /** This player's own figures, as the store last reported them. */
  private myCareer: Partial<Record<CareerMode, {
    career: AnyCareer; name: string; avatar: number; granted?: Granted | null;
  }>> = {};
  /** The facts the card on screen was drawn from, so a late paint can be dropped. */
  /**
   * The figures each mode's card was last painted for, so a picture arriving
   * late can tell whether it still belongs on the screen.
   *
   * Kept per mode rather than as one, because the My Stats rail paints both
   * games at once: with a single slot the second card to start painting took
   * the slot from the first, and the first card's picture was thrown away when
   * it landed — leaving the Blast for ever "Drawing your card…" beside a
   * finished Test one.
   */
  private statsDrawn: Partial<Record<CareerMode, StatsFacts>> = {};
  /** Whether the career page is wanted. Set before it exists, cleared on the way back. */
  private statsPage = false;
  /**
   * Whether this opening of the sheet is the one that follows a claim, and so
   * carries the card's keys at its foot. Held across a tab rather than passed
   * through it: a player who has just taken a place, looked at the other ladder
   * and come back has not given up their way to play again.
   */
  private boardActions = false;
  private presentationAt = 0; private resultPresented = false;
  private contactAt = 0; private contactPlayed = false; private resolveEndsAt = 0;
  /**
   * How the ball in play was hit (`contact.ts`). `?contact=0` turns the
   * whole pack off.
   */
  private contact: Contact | null = null;
  private readonly contactOn = new URLSearchParams(location.search).get('contact') !== '0';
  /** -1 outside the tutorial, otherwise the ball being coached. */
  private lesson = -1;
  private scene!: GameScene;
  private hud: HUD;
  private input!: InputManager;
  private audio = new GameAudio();
  /**
   * `?debug=1`, the checks' own link: its hooks write an innings ball by ball, so on the live site it does nothing,
   * or anybody with a console could write themselves a 180 that counts. `?seed=` is let go there too (`start`).
   */
  private debug = !LIVE_SITE && new URLSearchParams(location.search).get('debug') === '1';
  private readonly inningsStart = new InningsStart();
  /**
   * How much a newcomer's windows are widened this innings, 1 for not at all:
   * see `newcomer.ts`. Decided as the innings starts, from the finished
   * innings this browser or this career has in the mode.
   */
  private ease = 1;
  /**
   * `?moments=1`: a row of keys on the screen, one a milestone — 50, 100, six
   * sixes, and the Test marks 150 to 400 — so each celebration can be looked
   * at on a phone without batting to it. A tap plays the moment exactly as the
   * ball that earns it would, and adds no runs, counts nothing and sends
   * nothing anywhere: it is the same celebration with none of the innings.
   */
  private readonly momentKeys = new URLSearchParams(location.search).get('moments') === '1';
  /**
   * `?actions=1`: a row of keys on the screen, one a thing the batter does once
   * a ball is done with (`AfterBall`) — the crease tap, watching a loft go, the
   * twirl, brushing the pad, the stroke rehearsed, the pitch scrubbed, the
   * look to the sky — so each can be looked at
   * on a phone without waiting for the ball that brings it, which is only half
   * of them. A tap plays the stroke it follows, at no ball, and then it. Nothing
   * is bowled, scored or counted.
   */
  private readonly actionKeys = new URLSearchParams(location.search).get('actions') === '1';
  /** One asked for while a ball was in play, for when it is dead. */
  private actionAsked: ActionKey | null = null;
  /** Where `?actions=1`'s FALL key has him hit next: each in turn. */
  private fallShown = 0;
  /**
   * `?rate=1`: a row of keys on the screen, one a thing the stars are asked
   * about — the game and each mode — so the sticker can be looked at and played
   * with on a phone without finishing the innings that would earn it. The same
   * sticker and the same follow-up, with none of the consequences: nothing is
   * sent, nothing is remembered, and asking again is one tap.
   */
  private readonly rateKeys = new URLSearchParams(location.search).get('rate') === '1';
  /**
   * `?welcome=1`: a row of keys, one a way the welcome before the first
   * innings can go — a new player, one coming back, the edit from My Stats,
   * and the four answers the store can turn a name down with. The real screen
   * and the real rules for a name, with the store's answer stood in for:
   * nothing is sent and nothing is kept, so each can be tried again and again.
   */
  private readonly welcomeKeys = new URLSearchParams(location.search).get('welcome') === '1';
  /**
   * `?levelup=1`: a row of keys, one a rung — EMERGING, STAR, HITMAN — in
   * each mode's card, putting Level Up up as an innings that climbed to it
   * would, for looking at it on a phone without the weeks of batting. Nothing
   * is counted, shared on the player's behalf, or followed by unlocks.
   */
  private readonly levelUpKeys = new URLSearchParams(location.search).get('levelup') === '1';
  /**
   * `?topspot=1`: a row of keys, one a board, putting New #1 up over whatever
   * is on screen as an innings that took the top would, over a made-up board.
   * Nothing is counted or sent.
   */
  private readonly topSpotKeys = new URLSearchParams(location.search).get('topspot') === '1';
  /**
   * `?weekend=1`: a row of keys, one a finish — WINNER, 2ND, 3RD, 4TH, 23RD —
   * putting the week's end screen up over a made-up week in the player's own
   * kit, for looking at on any day. Nothing is counted or remembered.
   */
  private readonly weekOverKeys = new URLSearchParams(location.search).get('weekend') === '1';
  /** The way `?welcome=1` has the welcome up, or null when it is the real one. */
  private welcomeScenario: WelcomeScenario | null = null;
  /**
   * `?dressing=1`: a row of keys for the Dressing Room — the room as a new
   * player sees it, halfway through, and with everything earned; and the
   * unlocks, a kit, a bat and two in a row, each tap the next one. The real
   * room and the real moments over a made-up record: nothing is earned, worn
   * or remembered, so any of it can be tried again with one tap.
   */
  private readonly dressingKeys = new URLSearchParams(location.search).get('dressing') === '1';
  /** The record `?dressing=1` has the room read, or null for the player's own. */
  private dressingPreview: DressingRecord | null = null;
  /** Which kit and bat `?dressing=1`'s unlock keys play next. */
  private previewTurn = { kit: 0, bat: 0 };
  /**
   * `?nets=1`, in a Marathon: every bowler round the wicket from the first
   * ball, and a row of keys to change him — the seamer, the swing bowler, the
   * spinner, the express bowler — with one more to go back over the wicket
   * and round again. A tap changes the bowler from the next ball; the innings
   * is otherwise the innings, scored and offered to the boards as any other.
   */
  private readonly netsKeys = new URLSearchParams(location.search).get('nets') === '1';
  /** `?cover=1`: every ball the cover drive's, a stock ball pitched up on off stump. */
  private readonly coverDrill = new URLSearchParams(location.search).get('cover') === '1';
  /** `?straight=1`: every ball the straight drive's, a stock ball pitched up on middle stump. */
  private readonly straightDrill = new URLSearchParams(location.search).get('straight') === '1';
  private readonly yorkerDrill = new URLSearchParams(location.search).get('yorkers') === '1';
  /**
   * `?heli=1`: every ball a pace yorker or the fuller ball in turn, on off,
   * middle or leg as it falls, for batting the helicopter over and over
   * (`helicopterBall`). Practice.
   */
  private readonly heliDrill = new URLSearchParams(location.search).get('heli') === '1';
  /** `?heliv=1` or `2`: always that version of the helicopter (`HelicopterVersion`). Not practice: the stroke scores the same. */
  private readonly heliAsked = Number(new URLSearchParams(location.search).get('heliv'));
  private heliBalls = 0;
  /**
   * `?coverv=1`, `2`, `3` or `4`: always that version of the cover strokes, for
   * looking at one.
   */
  private readonly coverAsked = Number(new URLSearchParams(location.search).get('coverv'));
  /** How far along its flight this ball is met: the crease, or short of it for the cover drive's versions two to four. */
  private meetsAt = 1;
  /**
   * Which version of the strokes off the cover input this swing plays, by
   * `COVER_ODDS`. Rolled off the innings' seed and the ball it has reached
   * (`coverRoll`), since only version one goes for six and the others
   * for four: the same ball plays the same version for everybody on
   * that seed, rivals included.
   */
  private coverVersion(): CoverVersion {
    return this.coverAsked === 1 || this.coverAsked === 2 || this.coverAsked === 3 || this.coverAsked === 4 ? this.coverAsked : coverVersionOf(coverRoll(this.seed, this.score.balls));
  }
  /** `?loftv=1` or `2`: always that version of the lofted straight drive, for looking at one. With `?straight=1` any swipe not badly mistimed is taken as perfect, so every one is the six. */
  private readonly loftAsked = Number(new URLSearchParams(location.search).get('loftv'));
  private get loftDrill() { return this.straightDrill && (this.loftAsked === 1 || this.loftAsked === 2) && !this.challenge.playing; }
  /**
   * Which of the lofted straight drive's two finishes this six is played
   * with, by `LOFT_ODDS`: held with the hands above the helmet (`LOFTED_STRAIGHT`),
   * or with the arms long up the line (`STRAIGHT_LOFT_V2`). Only the picture changes, never the six.
   */
  private loftVersion(): LoftVersion {
    return this.loftAsked === 1 || this.loftAsked === 2 ? this.loftAsked : loftVersionOf(this.seed, this.score.balls);
  }
  /**
   * `?supla=1`: every ball a full one on leg stump, flicked as version one, and
   * any swipe that is not badly mistimed taken as perfect, so that every flick
   * is the Supla shot: for looking at it. Practice.
   */
  private readonly suplaDrill = new URLSearchParams(location.search).get('supla') === '1';
  /** `?pickup=1`: the same ball and the same perfect flick, always the pick-up. Practice. */
  private readonly pickupDrill = new URLSearchParams(location.search).get('pickup') === '1';
  /** `?pickup=spin`: the spinner on every over, his ball turning away from outside leg, for the pick-up it is hit for four with. Practice. */
  private readonly pickupSpin = new URLSearchParams(location.search).get('pickup') === 'spin';
  /** Either of the two drills for the flick's sixes, in an innings that counts for nothing. */
  private get sixDrill() { return (this.suplaDrill || this.pickupDrill || this.pickupSpin) && !this.challenge.playing; }
  /**
   * Which of the flick's two sixes this one is, by `FLICK_SIX_ODDS`: the Supla
   * shot or the pick-up. Only the picture changes, never the six. Off the
   * spinner it is not asked: always the pick-up, for four (`pickupFour`).
   */
  private flickSix(): FlickSix {
    return this.sixDrill ? (this.suplaDrill ? 1 : 2) : flickSixOf(this.seed, this.score.balls);
  }
  /** `?squarev=1` or `2`: always that one of the square drive's sixes, for looking at one. Scored the same, so not practice. */
  private readonly squareAsked = Number(new URLSearchParams(location.search).get('squarev'));
  /** Which of the square drive's two sixes this one is, by `SQUARE_SIX_ODDS`: itself, or the lofted one. Only the picture changes, and where the ball is met. */
  private squareSixVersion(): SquareSix {
    return this.squareAsked === 1 || this.squareAsked === 2 ? this.squareAsked : squareSixOf(this.seed, this.score.balls);
  }
  /** `?sdv=1` or `2`: always that version of the straight drive along the ground, for looking at one. Only the picture, so not practice. */
  private readonly straightAsked = Number(new URLSearchParams(location.search).get('sdv'));
  /**
   * Which version of the straight drive along the ground this one is, by
   * `STRAIGHT_ODDS`: the classic, or the new one
   * (`STRAIGHT_DRIVE_V2`). Only the picture changes, never the four.
   */
  private straightVersion(): StraightVersion {
    return this.straightAsked === 1 || this.straightAsked === 2 ? this.straightAsked : straightVersionOf(this.seed, this.score.balls);
  }
  /** `?pullv=1`, `2` or `3`: always that version of the pull, for looking at one. */
  private readonly pullAsked = Number(new URLSearchParams(location.search).get('pullv'));
  /**
   * Which of the pull's three versions this bouncer is pulled with, by
   * `PULL_ODDS`: standing where he hit it, the hook's stroke with the turn
   * (`PULL`), or Astra's study (`pull.ts`). Only the picture changes, and
   * where the ball is met.
   */
  private pullVersion(): PullVersion {
    return this.pullAsked === 1 || this.pullAsked === 2 || this.pullAsked === 3 ? this.pullAsked : pullVersionOf(this.seed, this.score.balls);
  }
  /** `?cutv=1` or `2`: always that version of the square cut off pace, for looking at one. The two pay differently at a bouncer, so practice. */
  private readonly cutAsked = Number(new URLSearchParams(location.search).get('cutv'));
  /** Which of the square cut's two versions this one is (`cut.ts`), by `CUT_ODDS`, or at a bouncer by `SHORT_CUT_ODDS`. Only the lofted one at a bouncer pays differently (`highCutPays`). */
  private cutVersion(): CutVersion {
    if ((this.cutAsked === 1 || this.cutAsked === 2) && !this.challenge.playing) return this.cutAsked;
    return cutVersionOf(this.seed, this.score.balls, shortCut(ballPosition(this.delivery!, CUT_MET).y));
  }
  /** `?slogv=1` or `2`: always that version of the slog sweep, for looking at one. Scored the same, so not practice. */
  private readonly slogAsked = Number(new URLSearchParams(location.search).get('slogv'));
  /** Which of the slog sweep's two versions this one is, by `SLOG_ODDS`. Only the picture changes, and where the ball is met. */
  private slogVersion(): SlogVersion {
    return this.slogAsked === 1 || this.slogAsked === 2 ? this.slogAsked : slogVersionOf(this.seed, this.score.balls);
  }
  /**
   * `?pull=1`: every ball a bouncer on middle stump, and any leg-side swipe
   * that is not badly mistimed taken as perfect. `?slog=1`: the same for the
   * slog sweep, every ball the off spinner's pitched up on middle stump with
   * the meter always full. `?scoop=1` and `?revscoop=1`: the two scoops, off a
   * full ball on middle stump and one outside off, the meter always full too.
   * `?cut=1`: the length ball outside off, and the cut at it; `?shortcut=1`: a bouncer there.
   * `?square=1`: the same ball as `?cut=1`, and the square drive at it.
   * For looking at them. Practice.
   */
  private get pullDrill() { return this.crossAsked === 'pull' && !this.challenge.playing; }
  private get cutDrill() { return (this.crossAsked === 'cut' || this.crossAsked === 'shortcut') && !this.challenge.playing; }
  private get squareDrill() { return this.crossAsked === 'square' && !this.challenge.playing; }
  private get slogDrill() { return this.crossAsked === 'slog' && !this.challenge.playing; }
  private get scoopDrill(): 'SCOOP' | 'REVERSE_SCOOP' | null {
    return this.challenge.playing ? null : this.crossAsked === 'scoop' ? 'SCOOP' : this.crossAsked === 'revscoop' ? 'REVERSE_SCOOP' : null;
  }
  private readonly crossAsked = (['pull', 'slog', 'scoop', 'revscoop', 'cut', 'shortcut', 'square'] as const).find(name => new URLSearchParams(location.search).get(name) === '1');
  /** `?bowlv=1` or `2`: always that one of the fast bowler's two actions, for looking at one: 2 is the left-armer. Only the picture, so not practice. */
  private readonly paceAsked = Number(new URLSearchParams(location.search).get('bowlv'));
  /** `?spinv=1` or `2`: always that one of the spinner's two actions. Only the picture, so not practice. */
  private readonly spinAsked = Number(new URLSearchParams(location.search).get('spinv'));
  private paceSecond = false;
  /** `?deathv=1`: the death bowler's action on every fast bowler's ball, for looking at it without batting seven overs. Only the picture, so not practice. */
  private readonly deathAsked = new URLSearchParams(location.search).get('deathv') === '1';
  /** How long this ball's bowler runs before the run-up's clock (`Bowler.lead`): the wait for the ball is that much longer, the ball the same. */
  private runLead = 0;
  /** `?slingv=1` or `2`: always that one of the sling bowler's two actions. Only the picture, so not practice. */
  private readonly slingAsked = Number(new URLSearchParams(location.search).get('slingv'));
  private slingSecond = false;
  /** Whether over `over`, the sling bowler's, is bowled with his second action (`DeliveryGenerator.slingVersion`). */
  private slingSecondIn(over: number) {
    return (this.slingAsked === 1 || this.slingAsked === 2 ? this.slingAsked : this.generator.slingVersion(over, this.seed)) === 2;
  }
  private drawnDeath(d: Delivery) { return !!d.death || this.deathAsked && !d.express && !spun(d); }
  /** `?spincutv=1` or `2`: always that version of the cut off the spinner, for looking at one. Scored the same, so not practice. */
  private readonly spinCutAsked = Number(new URLSearchParams(location.search).get('spincutv'));
  /** `?flickv=1`, `2` or `3`: always that version of the flick, for looking at one. Practice, since the wristy ones are scored their own way. */
  private readonly flickAsked = Number(new URLSearchParams(location.search).get('flickv'));
  /**
   * Which version of the flick this ball is flicked with. A ball short of a
   * length is flicked off the back foot (`flickBackFoot`, `FLICK_V3`), whatever was asked for: a stride down the pitch is the wrong
   * stroke at a ball rising to the thigh. Otherwise by `FLICK_ODDS`: the flick
   * as it always was, or one of the two worked off the pads with the wrists
   * (`FLICK_V2`, `wristFlick.ts`), four at the most (`FLICK`). Rolled off the innings' seed and the ball, as
   * the cover strokes' is, so the same ball plays the same version for
   * everybody on that seed, rivals included.
   */
  private flickVersion(ballY: number): FlickSwing {
    if (flickBackFoot(ballY)) return BACK_FOOT_FLICK;
    const asked = this.flickAsked === 1 || this.flickAsked === 2 || this.flickAsked === 3 ? this.flickAsked : null;
    // With `?supla=1` for the ball, the version asked for is had every time.
    return flickSwing(asked ?? (this.sixDrill ? 1 : flickVersionOf(this.seed, this.score.balls)));
  }
  private nets: { bowler: NetsBowler; round: boolean } = { bowler: 'PACE', round: true };
  /** Hand the nets' choice to the bowling and show it on the keys. */
  private applyNets() {
    if (!this.netsKeys) return;
    // A Blast or a Survival innings played from the same link has no nets.
    if (!this.marathoning) { this.hud.netsHide(); return; }
    this.generator?.nets(this.nets.bowler, this.nets.round);
    this.hud.netsShow(this.nets.bowler, this.nets.round);
  }
  /** A moment asked for with a key and waiting for the ball to be dead: see `askMoment`. */
  private momentAsked: Moment | null = null;
  /**
   * `?demo=1`: fifty made-up rows on every ladder, and nothing written.
   *
   * A leaderboard is a screen you cannot judge empty — the scroll, the cut-off
   * line, the lit row with rows above and below it. The only other way to see
   * one full is to write fifty real rows to a real board, and a name claimed on
   * a board is never released. So this fills the screen and touches nothing:
   * the rows are made in this browser, live as long as the sheet is open, and
   * the fetches that would have overwritten them are not made.
   */
  private demo = demoWanted();
  /**
   * A link that names its mode. `?mode=survive` is how the Test match is handed
   * to playtesters on its own: the picker never opens, Play Again replays the
   * same innings, and there is no key out of it.
   */
  private locked = false;
  private disposed = false;
  /** Who is around: this player checked in, and everybody's marks painted (`live-api.ts`, `LiveMarks.ts`). */
  private presence: Presence | null = null;
  private stopLive: (() => void) | null = null;
  /**
   * Whether an innings played here can be registered. False in a private
   * window, where the player id is minted fresh every session: a row claimed
   * from one is a row nobody can ever come back to and improve.
   */
  private canRegister: boolean;
  /** The page's own root, which the year recap opens over. */
  private appRoot: HTMLElement;
  constructor(root: HTMLElement, options: { canRegister?: boolean } = {}) {
    this.canRegister = options.canRegister !== false;
    this.appRoot = root;
    // Said out loud on the screen. A made-up board that looks exactly like a
    // real one is a good way to look at a screen and a very bad way to read a
    // number, so while it is on, the board says so above the tabs.
    if (this.demo) document.documentElement.setAttribute('data-demo', '1');
    try { this.best = Math.max(0, Math.min(180, Number(localStorage.getItem('hitman-best')) || 0)); } catch { /* Storage may be disabled. */ }
    try { this.super10Best = Math.max(0, Math.min(360, Number(localStorage.getItem('hitman-best-super10')) || 0)); } catch { /* Storage may be disabled. */ }
    this.hud = new HUD(root, this.best, { player: readPlayer() });
    // Super10's field on the screen, in the version this link asks for.
    this.fieldUi = new FieldUi(this.hud.viewport, { surge: () => this.armSurge() });
    this.hud.coverPlayer = () => readPlayer();
    this.noteLaunch();
    this.stopDressingSends = onDressingWrite(() => this.queueDressingSend());
    // The cover's depth: the poster, the smoke and the dust sliding at their own speeds.
    coverParallax(this.hud.viewport.querySelector<HTMLElement>('#intro')!);
    // Neither of these is allowed to hold up an innings. Settling the id touches
    // three stores, one of which can hang; the board is a network call that may
    // never answer. Both run alongside the game, and the cover's trophy line
    // picks up the board's leader if and when one arrives.
    // Swallowed in production, because none of this is worth an innings — but
    // never swallowed in development, where a silent catch here hid a real
    // failure for an afternoon.
    void playerId().then(id => {
      this.player = id;
      this.yearAsk = this.askYear();
      this.startPresence();
      // The return ticket follows the id and whatever name is written under
      // it. Not from a private window, whose id is gone with the tab anyway.
      if (this.canRegister) {
        leaveTicket(id, readPlayer());
        onPlayerWritten(player => leaveTicket(this.player, player));
      }
      void this.pullDressing();
      void this.catchUpOnKey();
      void this.catchUpOnPassword();
      // A match's link (`?k=K7Q2`): straight to Play with friends with its code going in.
      const linked = cleanMatchCode(new URLSearchParams(location.search).get(MATCH_PARAM));
      if (linked && this.friendsOpen) this.openFriends(linked);
      // Invites to a match are asked for all visit long, wherever the player is that is not an innings (`bannerMatchInvite`).
      if (this.friendsOpen) window.setInterval(() => void this.bannerMatchInvite(), INVITE_POLL_MS);
      return this.openChallenges();
    }).catch(error => { if (import.meta.env.DEV) console.error('challenge startup', error); });
    this.countVisit();
    seedPlayed(readStored, writeStored, playedBefore(readStored));
    // A survive-only build has no board behind it and no screen that opens one,
    // so it does not go looking. On GitHub Pages that request is a guaranteed
    // 404 on every load — harmless, since a board that never answers is already
    // handled, but a console full of red is a bad first impression for somebody
    // who was handed the link to give an opinion on the batting.
    if (!NO_BOARD) void this.loadBoard();
    try { this.scene = new GameScene(this.hud.viewport); } catch (error) { console.error(error); track('webgl-fail', 'WebGL unavailable'); this.hud.error(); return; }
    // The camera this visit plays under (`camera.ts`): the link's, or the one kept.
    this.scene.useCamera(readCamera());
    this.scene.contactFx = this.contactOn;
    // The batter's follow-through, off on `?follow=0` for holding the two side by side: only how he is drawn.
    // `?follow=2` or `3` draws it that many times over, for seeing what it does.
    { const asked = new URLSearchParams(location.search).get('follow'); this.scene.followThrough = asked === null ? 1 : Math.min(3, Math.max(0, Number(asked) || 0)); }
    // Bowled or stumped, the wicket is heard when the ball reaches it.
    this.scene.onStumps = () => { this.audio.play('stumps'); if (this.outcome?.isWicket) this.knockoutHit(); };
    // The stars' keys first, so the moments' keys come after them in the page
    // and can be lifted clear of them when both are asked for.
    if (this.rateKeys) this.hud.rateKeys(RATE_KEYS, thing => this.previewRating(thing));
    if (this.levelUpKeys) this.hud.levelUpKeys(LEVEL_UP_KEYS, (tier, mode) => this.previewLevelUp(tier, mode));
    if (this.topSpotKeys) this.hud.topSpotKeys(TOP_SPOT_KEYS, mode => this.previewTopSpot(mode));
    if (SUNDAY_ASKED) this.hud.weekOverKeys(['11:20 PM', '11:46 PM', '11:40 PM', '12:01 AM', '12:04 AM'], at => this.previewSunday(at), 'Sunday night');
    if (WEEK_BELL_ASKED) this.hud.weekOverKeys(['SUNDAY', 'MONDAY', 'WINNER', '2ND', 'END CARD'], at => this.previewWeekBell(at), 'the week on Notifications');
    if (this.weekOverKeys) this.hud.weekOverKeys(WEEK_OVER_KEYS.map(one => one.label), at => this.previewWeekOver(at));
    if (this.welcomeKeys) this.hud.welcomeKeys(WELCOME_KEYS, scenario => this.previewWelcome(scenario));
    if (this.dressingKeys) this.hud.dressingKeys(DRESSING_KEYS, scenario => this.previewDressing(scenario));
    if (this.momentKeys) this.hud.momentKeys(MOMENT_KEYS, moment => this.askMoment(moment));
    if (this.actionKeys) this.hud.actionKeys(ACTION_KEYS, kind => this.askAction(kind));
    if (this.netsKeys) this.hud.netsKeys(NETS_BOWLERS,
      bowler => { this.nets = { ...this.nets, bowler }; this.applyNets(); },
      () => { this.nets = { ...this.nets, round: !this.nets.round }; this.applyNets(); });
    this.input = new InputManager(() => this.phase === 'BALL_IN_FLIGHT', this.clockAt, this.shoot, this.hud.viewport,
      () => this.isPrimed === 'CHARGE' ? ADVANCE.coverLean : 0,
      // The downward diagonals are the scoops whenever there is a meter to
      // spend on them. Which ball they get is settled in `playedAs`.
      () => this.charged,
      // A left-hander's swipes and side keys, read the way his mirrored
      // screen shows them. Asked of the scene, so the two cannot disagree.
      () => this.scene.mirrored,
      // The leg side is the hook at a bouncer on or outside off.
      () => !!this.delivery && hookable(this.delivery),
      // The block narrower in the Blast, where nobody blocks: see `SWIPE_ZONES`.
      () => this.surviving || this.marathoning ? SWIPE_ZONES.test : SWIPE_ZONES.blast,
      // The broadcast camera faces him: a swipe goes the way it went on the picture.
      () => this.scene.facing);
    // The play key opens the picker rather than an innings — unless a link has
    // already named the mode, in which case it is that mode's play key.
    this.hud.on('start', this.play);
    // The update's stories open on the Dressing Room's stage, which takes a
    // second or two to make on a phone. Where they are due, it is made while the
    // cover is up, a moment after the game's own load, so the first story opens
    // on the batter rather than on an empty room.
    if (!NO_BOARD && whatsNewDue()) window.setTimeout(() => { if (whatsNewDue() && this.phase === 'START' && !this.disposed) this.hud.warmStories(); }, 800);
    this.hud.on('mode-classic', () => { this.hud.closeModes(); this.choose('CLASSIC'); });
    this.hud.on('mode-survive', () => { this.hud.closeModes(); this.choose('SURVIVE'); });
    this.hud.on('mode-marathon', () => { this.hud.closeModes(); this.choose('MARATHON'); });
    this.hud.on('mode-challenge', () => { void this.openMatch(); });
    this.hud.on('challenge-set', () => { void this.openMatch({ card: encodeInnings(this.score.history) }); });
    this.hud.on('challenge-share-done', () => { this.hud.closeSheets(); this.showRoom(); });
    this.hud.on('challenge-copy', () => { void this.copyInvite(); });
    this.hud.on('challenge-more', () => { void this.shareInvite(); });
    this.hud.on('challenge-bat', () => { if (this.asking === 'create') void this.nameThenCreate(); else void this.nameThenJoin(); });
    this.hud.on('challenge-rename', () => this.hud.challengeRename());
    this.hud.on('challenge-solo', () => { void this.declineMatch(); });
    this.hud.on('room-back', () => this.leaveRoom());
    this.hud.onRoomAct = act => { void this.roomAct(act); };
    // Challenges from a profile (Figma section 23): never from a private window or a build with no board.
    if (!NO_BOARD && this.canRegister) {
      this.hud.onChallengeFoot = handle => this.footFor(handle);
      this.hud.onPlayerChallenge = them => this.challengeFrom(them);
      this.hud.onInviteAnswer = code => this.answerInvite(code);
      this.hud.onInviteNudge = code => { void this.nudgeInvite(code); };
      this.hud.onInviteRoom = code => { this.hud.closePlayer(); void this.listAct('open', code); };
      window.setInterval(() => {
        if (document.visibilityState === 'visible' && !this.challenge.playing && ['START', 'INNINGS_END'].includes(this.phase)) void this.syncChallenges();
      }, LIST_REFRESH_MS);
    }
    this.hud.on('modes-challenges', () => { void this.showChallenges(); });
    this.hud.on('modes-dressing', () => this.openDressing('modes'));
    this.hud.on('mode-super10', () => { track('super10-play-poster', 'Played Super10 from Choose a mode'); this.choose('SUPER10'); });
    this.hud.onModePicked = mode => track(`modes-tile-${mode.toLowerCase()}`, 'A mode’s tile tapped on Choose a mode');
    // Super Knockout's PLAY opens its home.
    this.hud.on('mode-knockout', this.openKnockout);
    this.hud.on('ko-home-back', () => this.hud.knockoutHome(null));
    // PLAY WITH FRIENDS, live where matches can be kept: off production, with a board, in a window that can keep a name.
    this.hud.knockoutFriendsLive(this.friendsOpen);
    this.hud.on('ko-friends', () => this.openFriends());
    this.hud.on('ko-home-figures', () => this.openKnockoutBoard('home'));
    // Super Knockout on another player's profile, and INVITE TO A MATCH under it, where matches with friends are played.
    if (this.friendsOpen) {
      this.hud.onPlayerKnockout = handle => readKnockoutCareer(handle);
      this.hud.onPlayerInvite = them => this.inviteFromProfile(them);
    }
    // Super Knockout on the Leaderboard's mode menu, where matches with friends are played: its own board, over that one.
    if (this.friendsOpen) {
      this.hud.boardAlso = [{ id: 'knockout', name: 'Super Knockout', colour: '#ee2a2a', art: KNOCKOUT_HERO, line: 'Points, wins and totals with friends' }];
      this.hud.onBoardAlso = () => this.openKnockoutBoard('board');
    }
    this.hud.on('ko-home-info', () => { markRulesSeen(); this.hud.knockoutRules(true); });
    this.hud.on('ko-rules-back', () => this.hud.knockoutRules(false));
    this.hud.on('ko-quick', this.chooseKnockout);
    this.hud.on('ko-rules-quick', this.chooseKnockout);
    // My Stats from Choose a mode: the avatar at the top and My profile's tile.
    this.hud.on('modes-profile', this.showStats);
    this.hud.on('modes-stats', this.showStats);
    this.hud.on('modes-bell', () => this.openNotices());
    // My profile's Rank down card opens Notifications on Board, which replaced its sheet.
    if (!NO_BOARD) this.hud.onActivityOpen = () => this.openNotices('board');
    this.hud.onNoticeKey = notice => this.noticeKey(notice);
    this.hud.onNoticeRow = notice => this.noticeRow(notice);
    this.hud.onNoticesBoard = () => { track('notices-board', 'The boards opened from an empty Notifications'); this.showBoard(); };
    // In December the year recap's card stands under the modes, above the week's,
    // where the first screen of Choose a mode shows it (`recap-door.ts`).
    // The card goes up once the store has answered with the player's year (`askYear`), or at once for `?recapdoor=`:
    // the same card for everybody, a player under the line finding out by opening it.
    if ((RECAP_ASKED || RECAP_EARLY_ASKED) && !NO_BOARD) this.hud.showRecapCard(true);
    this.hud.on('modes-recap', () => void this.openRecapDoor('card'));
    // The boards, from the mode screen: the same sheet the cover's trophy
    // opens, laid over the picker, which is still there when it is put away.
    if (NO_BOARD) document.getElementById('modes-week')?.remove();
    else {
      // The Weekly Slogger Leaderboard: the card opens this week's board, ALL BOARDS the boards there always were.
      this.hud.on('modes-week-open', () => void this.openWeek(0, 'modes'));
      this.hud.on('modes-week-all', () => {
        this.mark('modes-week-all', 'All the boards opened from the week card');
        this.showBoard();
      });
      this.hud.onWeekTab = ago => void this.openWeek(ago, 'tab');
      this.hud.onWeekYours = () => {
        const mine = this.weekMine[this.weekAgo];
        return mine ? yourWeekView(mine, Date.now()) : null;
      };
      this.hud.onWeekPlay = () => {
        this.hud.closeBoard();
        this.hud.closeModes();
        this.choose(this.weekMode());
      };
      this.hud.onWeekClaim = () => this.askProfile(false);
      this.hud.onWeekEndClaim = () => this.askProfile(false);
      this.hud.onWeekEndOpen = () => void this.openWeek(0, 'card');
    }
    this.hud.on('challenge-list-ranking', () => { this.mark('rivals-ranking', 'The Rivals ranking opened'); this.hud.showRanking(); });
    this.hud.on('challenge-list-done', () => { this.hud.closeChallenge(); this.modes(); });
    this.hud.on('challenge-list-new', () => { this.hud.closeChallenge(); void this.openMatch(); });
    this.hud.on('rivalry-again', () => { this.hud.closeChallenge(); void this.challengeRival(); });
    this.hud.on('rivalry-back', () => { void this.showChallenges(); });
    this.hud.on('challenge-offline-retry', () => { this.hud.closeChallenge(); void this.openChallenges(); });
    this.hud.on('challenge-offline-solo', () => { this.challenge.clear(); this.pinRoom(null); this.hud.closeChallenge(); this.hud.showCover(); this.modes(); });
    // The rows are drawn fresh each time the list opens, so their keys are
    // listened for on the list itself rather than bound to buttons that will
    // not exist by the time anybody presses one. The room's keys likewise.
    this.hud.viewport.querySelector('#challenge-sections')!.addEventListener('click', event => {
      const key = (event.target as HTMLElement).closest('[data-open],[data-rival],[data-drop],[data-accept],[data-decline],[data-answer],[data-nudge],[data-again]') as HTMLElement | null;
      if (!key) {
        // Anywhere else on a card opens its match: the verdict, the badge, the
        // padding. Only the face and the accept and decline keys mean something
        // else, and they are caught above.
        const card = (event.target as HTMLElement).closest('.rival-row[data-code]') as HTMLElement | null;
        if (card?.dataset.code) { event.stopPropagation(); void this.listAct('open', card.dataset.code); }
        return;
      }
      event.stopPropagation();
      if (key.dataset.answer) { this.answerInvite(key.dataset.answer); return; }
      if (key.dataset.nudge) { void this.nudgeInvite(key.dataset.nudge); return; }
      if (key.dataset.again) { this.againFrom(key.dataset.code ?? '', key.dataset.again); return; }
      if (key.dataset.drop) void this.listAct('drop', key.dataset.drop);
      else if (key.dataset.accept) void this.listAct('accept', key.dataset.accept);
      else if (key.dataset.decline) void this.listAct('decline', key.dataset.decline);
      else if (key.dataset.rival) void this.listAct('rival', key.dataset.code ?? '', key.dataset.rival);
      else if (key.dataset.open) void this.listAct('open', key.dataset.open);
    });
    this.hud.viewport.querySelector('#room-keys')!.addEventListener('click', event => {
      const key = (event.target as HTMLElement).closest('[data-act]') as HTMLElement | null;
      if (!key || key.tagName === 'A') return;
      this.hud.onRoomAct?.(key.dataset.act as RoomAct);
    });
    this.hud.on('room-card', () => this.hud.onRoomAct?.('card'));
    this.hud.on('modes-cancel', this.closePicker);
    this.hud.on('survive-again', this.start);
    this.hud.on('survive-modes', () => this.modes());
    this.hud.on('card-result', () => this.backToResult());
    this.hud.on('card-modes', () => { this.hud.hideScorecard(); this.leaveRoom(); });
    // The Marathon card's own two keys under its play-again key.
    this.hud.on('mcard-modes', () => { if (this.phase === 'INNINGS_END') this.modes(); });
    this.hud.on('card-change', () => { if (this.phase === 'INNINGS_END') this.modes(); });
    this.hud.on('mcard-share', () => { void this.hud.shareMarathon(); });
    this.hud.on('again', this.start); this.hud.on('pause', this.togglePause); this.hud.on('resume', this.togglePause);
    this.hud.on('tutorial', this.howToPlay); this.hud.on('tutorial-play', this.walkOut);
    // Not the covers from a skip: that is pressed with a lesson ball on its way,
    // and the ball would go on being bowled, heard, behind them.
    this.hud.on('skip-tutorial', this.start);
    this.hud.on('sound', this.toggleSound);
    // The end card's own sound key, in its header.
    this.hud.on('end-sound', this.toggleSound);
    this.hud.on('survive-sound', this.toggleSound);
    this.hud.on('survive-share', () => { void this.hud.shareSurvive(); });
    // The switch as it was left last visit.
    this.hud.sound(this.audio.setting);
    this.hud.on('restart', () => this.guardLeave(this.start));
    this.hud.on('declare', this.declare);
    // The pause sheet's sound switches: the crowd, and the ambience under it.
    this.hud.on('crowd-switch', () => { this.audio.setCrowd(!this.audio.crowdOn); this.soundSwitches(); });
    this.hud.on('ambience-switch', () => { this.audio.setAmbience(!this.audio.ambienceOn); this.soundSwitches(); });
    // Out of a paused innings and back to the picker. The picker is a screen
    // rather than a card, so it covers the pause card rather than replacing
    // it: pick a mode and the innings is walked out on, back out of it and the
    // card is exactly where it was.
    this.hud.on('change-mode', () => { if (this.phase === 'PAUSED') this.guardLeave(() => { this.markQuit(); this.modes(); }); });
    // Day or night, from the pause card, between balls. Remembered for the next Blast innings.
    for (const time of ['day', 'night'] as const) this.hud.on(`lights-${time}`, () => {
      if (this.phase !== 'PAUSED' || this.test) return;
      keepLights(time); this.light(time); this.hud.lightsSwitch(time);
    });
    this.hud.on('share', () => { void this.hud.share(); });
    this.hud.on('board', this.showBoard);
    // Both ladders exist, so the sheet carries a way between them.
    this.hud.showBoardTabs(SHOW_SURVIVE && !SURVIVE_ONLY);
    this.hud.showMarathonTab(MARATHON_OPEN);
    // Super10's board where Super10 can be played, and never in the tester build, which keeps nothing.
    this.hud.showSuper10Tab(SUPER10_OPEN && !SUPER10_ONLY);
    this.hud.showKnockout(KNOCKOUT_OPEN);
    this.hud.onBoardTab = this.tabBoard;
    this.hud.onBoardStories = () => this.showStories('board');
    // OPEN THE DRESSING ROOM, on the last story: after the stories, the room,
    // over Choose a mode where the stories were on the way to it.
    this.hud.onStoriesOpen = (what, shown) => (what === 'recap' ? this.recapFromStory(shown) : what === 'super10' ? this.playFromStory(shown) : what === 'rivals' ? this.rivalsFromStory(shown)
      : what === 'knockout' ? this.knockoutFromStory(shown) : what === 'week' ? this.weekFromStory(shown) : this.openDressing('story', shown));
    this.hud.onStoryReel = (shot, beat) => this.playReel(shot, beat);
    this.hud.onStoryShow = (kind, beat) => this.playShow(kind, beat);
    this.hud.onLadderTab = this.tabLadder;
    this.hud.onBoardFrame = (mode, ladder) => this.boardFrame(mode, ladder);
    this.hud.onBoardPlay = mode => {
      this.hud.closeBoard();
      this.choose(this.inningsOf(mode));
    };
    this.hud.onBoardRetry = () => this.reopenBoard();
    // Another player's profile, from a row: a look counted for them only when
    // a named player is looking, and never their own.
    this.hud.onPlayerFetch = handle => {
      const looking = readPlayer()?.name && this.player ? handleOf(this.player) : null;
      const asked = fetchProfile(handle, looking);
      return CROWN_ASKED ? asked.then(profile => profile && { ...profile, ...CROWN_COUNT }) : asked;
    };
    // CHASE: their best is the target for the next innings of that mode, and
    // the store is told it was a chase when the innings is posted.
    this.hud.onWinBack = event => {
      this.mark('activity-win-back', 'Win it back from Your profile');
      this.hud.closeStats();
      this.hud.onPlayerChase?.({
        handle: event.handle, name: event.name, avatar: event.avatar, mode: event.mode, target: event.runs,
        theirPlace: event.place ? event.place - 1 || 1 : null, result: event.result?.mine ?? null, answers: true,
      });
    };
    this.hud.onPlayerChase = chase => {
      this.chase = chase;
      this.chaseFresh = true;
      this.chaseWon = false;
      this.chaseNext = null;
      chaseFor(chase.handle, chase.mode, chase.ladder);
      this.mark(chase.ladder === 'solo' ? 'chase-start-batter' : 'chase-start', 'Chase: started from a profile');
      this.hud.closeBoard();
      this.choose(this.inningsOf(chase.mode));
    };
    this.hud.onBoardName = () => this.askProfile(false);
    this.hud.onStatsOpen = this.showStats;
    this.hud.onStatsPlay = mode => {
      this.hud.closeStats();
      this.choose(this.inningsOf(mode));
    };
    // Either key in the sheet counts as saved. Which one was used is worth
    // knowing — one of them finishes the job and the other leaves homework —
    // so they are counted apart even though they retire the same prompts.
    this.hud.onKeySave = how => this.saveKey(how);
    // Fetched while the sheet is still being read, so the first tap on SAVE AS
    // IMAGE is not the thing that waits on a font.
    void prepareKeyAssets();
    this.hud.onRestore = entry => void this.sendRestore(entry);
    this.hud.onRestoreFind = name => void this.findForRestore(name);
    // The career password: every way into the one sheet, what it saves, and
    // the forgot-password sheets off the restore sheet.
    this.hud.passwordNow = () => (this.statsCardDue ? { runs: this.careerRuns() } : null);
    this.hud.onPasswordOpen = from => this.openPasswordSheet(from);
    this.hud.onPasswordSave = (entry, mode) => void this.savePassword(entry, mode);
    this.hud.onPasswordClosed = kind => {
      if (kind === 'nudge') track('password-nudge-later', 'Password nudge sheet put off');
      else if (kind === 'set' || kind === 'change') track(`password-closed-${this.passwordFrom}`, 'Password sheet closed unsaved');
    };
    this.hud.onRestoreForgot = name => void this.forgotPassword(name);
    this.hud.onAnswer = answer => void this.checkAnswer(answer);
    this.hud.onRestoreOpen = from => this.openRestore(from);
    this.hud.keyNow = () => this.careerKeyHeld();
    this.hud.whoNow = () => readPlayer();
    this.hud.onNewKey = () => void this.makeNewKey();
    this.hud.onProfile = entry => void this.saveProfile(entry);
    this.hud.onProfileSkip = entry => this.skipProfile(entry);
    this.hud.onProfileEdit = () => this.askProfile(false);
    // Back from the gate goes to the cover, and the innings it was asked for
    // goes with it: nobody bats without a name.
    this.hud.onProfileLeave = () => {
      this.afterProfile = null;
      this.welcomeScenario = null;
      this.hud.closeProfile();
      this.hud.closeModes();
      if (this.phase === 'START') this.hud.showCover();
    };
    this.hud.onRestoreShown = () => {
      restoreOfferShown();
      trackOnce('restore-offered-card', 'Offered the way back at the end of an innings');
    };
    this.hud.onRestoreDismiss = () => {
      restoreOfferDone();
      track('restore-offer-dismissed', 'Restore offer waved away');
    };
    // Only to somebody with no name. A record comes back as a name and a key
    // together, so there is nothing to offer a player who already has one.
    this.hud.restoreNow = () => !readPlayer();
    // The three ways into the questionnaire. The cover offers it only to
    // somebody who has played before: a form is a strange thing to be handed by
    // a game you have not started.
    this.hud.on('feedback-open', () => this.openFeedback('cover'));
    this.hud.on('feedback-card', () => this.openFeedback('card'));
    this.hud.on('feedback-pause', () => this.openFeedback('pause'));
    this.hud.offerFeedback({ cover: this.best > 0, card: false, pause: false });
    this.hud.on('claim', this.startClaim);
    this.hud.on('claim-cancel', () => this.hud.closeClaim());
    (this.hud.viewport.querySelector('#card-claim') as HTMLFormElement).addEventListener('submit', event => {
      event.preventDefault();
      void this.sendClaim();
    });
    if (!NO_BOARD) this.hud.on('cover-board', () => {
      // A challenge waiting has the line: one opens its invite, several Rival Matches.
      const waiting = this.waitingOnMe();
      if (waiting.length === 1) this.answerInvite(waiting[0].code);
      else if (waiting.length > 1) void this.showChallenges();
      // The weekly line in front opens the weekly board (Figma R3).
      else if (this.hud.coverLineIs('week')) void this.openWeek(0, 'cover');
      else this.showBoard();
    });
    // The chip on the cover is always the way to My Stats. Delegated, because
    // the chip is redrawn whenever the player behind it changes.
    this.hud.viewport.addEventListener('click', event => {
      if ((event.target as HTMLElement).closest('#cover-profile')) this.showStats();
    });
    this.hud.on('help', () => { trackOnce('help-open', 'Instructions opened'); if (!['START', 'PAUSED', 'INNINGS_END'].includes(this.phase)) this.togglePause(); this.hud.help(); });
    this.hud.on('fullscreen', () => {
      if (document.fullscreenElement) void document.exitFullscreen();
      else if (this.hud.viewport.requestFullscreen) void this.hud.viewport.requestFullscreen().catch(() => {});
    });
    this.hud.viewport.addEventListener('pointerdown', () => { this.walkedOn(true); this.skipReplay(); });
    this.hud.onHold(down => (down ? this.holdBoard() : this.letGoBoard()));
    // The pause sheet's replays switch (`replay.ts`), kept across visits.
    // The pause sheet's Camera row (`camera.ts`), kept across visits; taken at once, mid-innings too.
    for (const { id } of CAMERAS) this.hud.on(`camera-${id}`, () => this.useCamera(id));
    this.hud.on('haptics-switch', () => { setHaptics(!hapticsWanted()); this.hud.hapticsSwitch(hapticsWanted()); });
    this.hud.on('replay-switch', () => { this.replaysOn = !this.replaysOn; try { localStorage.setItem(REPLAYS_KEY, this.replaysOn ? 'on' : 'off'); } catch { /* For this visit, then. */ } this.hud.replaySwitch(this.replaysOn); });
    window.addEventListener('keydown', this.shortcuts); window.addEventListener('beforeunload', this.leaving); document.addEventListener('visibilitychange', this.visibility);
    window.addEventListener('blur', this.blur); window.addEventListener('pagehide', this.markQuit);
    // A bundle built survive-only plays one innings and offers no way out of
    // it — that is the whole of what makes it publishable somewhere with no
    // board behind it. A `?mode=` link does the same thing at runtime.
    const named = SURVIVE_ONLY ? 'SURVIVE' : SUPER10_ONLY ? 'SUPER10' : KNOCKOUT_ASKED ? 'CLASSIC' : new URLSearchParams(location.search).get('mode')?.toUpperCase();
    // Off production the Marathon has a card on the picker; on it, until it
    // ships, it is this link and nothing else. See `docs/MARATHON.md`.
    if (named === 'SURVIVE' || named === 'CLASSIC' || named === 'MARATHON' || (named === 'SUPER10' && SUPER10_OPEN)) {
      this.mode = named as GameMode;
      this.locked = true;
      this.hud.lockMode(NO_BOARD);
    } else {
      // The picker opens whenever there is something to pick. Challenging a
      // friend is always on offer, so from here that is always — where before,
      // with the Test match behind a flag, Play went straight to the innings and
      // the screen was never seen. The Test card is hidden rather than removed
      // when its flag is off, so the picker still reads as two choices.
      if (!SHOW_SURVIVE) this.hud.hideSurviveCard();
      if (!SHOW_MARATHON) this.hud.hideMarathonCard();
    }
    // The cover has music of its own. It is asked for rather than waited on:
    // a browser that will not play it yet is not a failure, it is a browser
    // nobody has touched, and the first touch of the page lets it through.
    this.audio.music('cover');
    this.frameId = requestAnimationFrame(this.frame);
    if (this.debug) Object.defineProperty(window, '__cricket', { configurable: true, value: {
      snapshot: () => this.snapshot(), batter: () => this.scene.inspectBatter(), bowler: () => this.scene.inspectBowler(),
      // Where every fielder is and what he is doing, for `field-check.mjs`.
      field: () => this.scene.fieldState,
      // What the stands are doing, for `crowd-check.mjs`.
      crowd: () => this.scene.crowdState,
      fireworks: () => this.scene.fireworksUp,
      // And what it sounds like: see `GameAudio.describe`.
      sound: () => this.audio.describe(),
      // Where this ball is drawn `progress` of the way through its flight: from
      // the hand round the wicket, for `marathon-check.mjs`.
      drawn: (progress: number) => this.delivery ? this.scene.drawnBall(this.delivery, progress) : null,
      // Which ground was built, for `scene-check.mjs`: `?ground=bowl` or the default.
      ground: () => this.scene.ground,
      turf: () => this.scene.turf,
      ledStumps: () => this.scene.ledStumps,
      // The ball's colour: Super10's white, the Blast's red, the Test's cherry.
      ball: () => this.scene.ballColour,
      // The arena's mood and what it is showing, and any of its moments on
      // demand, for photographing them without batting to them.
      arena: () => this.scene.arenaState,
      contactShown: () => this.scene.contactShown,
      // A Test's day put anywhere from morning (0) to evening (1), for looking at it; null lets the innings have it back.
      day: (at: number | null) => { this.scene.dayAt(at); return this.scene.dayShown; },
      polish: () => this.scene.polishShown,
      arenaCue: (kind: ArenaCue | 'wave' | 'stumps' | 'diwali', word?: string) => this.scene.arenaCue(kind, this.elapsed, word),
      // The Test look, for the checks: the green strip down, or the Blast's.
      greenTop: () => this.scene.greenTop,
      // How worn the Marathon's strip is, a stage of `WEAR_STAGES`.
      worn: () => this.scene.worn,
      // Day or night, for the checks.
      lights: () => this.scene.lit,
      // Who this browser settled on being. Asked by `key-check.mjs`, which
      // cannot know it any other way: the id is resolved from three stores
      // against a one-second fuse, and a headless browser with a cold
      // IndexedDB loses that race and plays as a freshly minted stranger. A
      // check that plants an id and assumes it took is checking its own
      // planting — and a new key is only ever given to the id that already
      // holds the name, so it was asking as somebody else and being refused.
      player: () => this.player,
      // Fills the meter so the charge can be driven straight from a test.
      fillConfidence: () => { this.confidence.value = CONFIDENCE_FULL; this.showConfidence(); },
      // Leaves him one blow from the floor, so the fall can be looked at without
      // waiting for an innings that retires hurt to come round on its own.
      hurt: () => { this.health.value = 1; this.showConfidence(); },
      // The innings ended where it stands, for looking at the card it ends on.
      finish: () => { if (!['START', 'INNINGS_END'].includes(this.phase)) this.end(); },
      // A moment on demand, for `milestone-check.mjs`: getting to a real
      // hundred in a headless browser is thirty balls of perfect timing.
      milestone: (kind: Milestone = 'century', mark?: number) => this.celebrate({ kind, mark: mark ?? MARK_OF[kind] }),
      // The special stroke's flash, on demand, for the same reason — in the
      // style named, so `power-check.mjs` can see each, or the next one dealt;
      // `low` for a scoop's, the bursts out from under the squat.
      power: (style?: PowerStyle, low?: boolean) => this.powerUp(style, low),
      // And a pulled bouncer's, for `pull-check.mjs`.
      pull: () => this.pullUp(),
      // The wait for one, from an innings written out ball by ball — runs, or
      // 'W' for a wicket — for `nearing-check.mjs`, which cannot bat its way to
      // 96 either. Each call is one ball: the card moves as it would have.
      nearing: (balls: (number | 'W')[]) => this.showNearing(balls.map(ball => (
        { runs: ball === 'W' ? 0 : ball, isWicket: ball === 'W' } as ShotOutcome))),
      // Dresses him in a Rivals kit on the spot, so the four can be looked at
      // without four friends.
      kit: (kit: BatterKit) => this.scene.kit(kit),
      /** Puts any kit and bat from the Dressing Room on him, earned or not: for looking at them in play. */
      dress: (outfit: string, bat: string, gloves?: string) => this.scene.dressBatter(outfitOf(outfit), batOf(bat), gloveOf(gloves ?? this.myLook().guard.id)),
      /** Celebrates an unlock as if it had just been earned, by name: `unlock('bat', 'icecold')`. Nothing is put on or marked seen. */
      unlock: (shelf: 'kit' | 'bat', id: string) => {
        if (this.unlock) return;
        const look = this.myLook();
        const item: UnlockItem = shelf === 'bat' ? { moment: { kind: 'bat', bat: batOf(id) } }
          : isSuper10Kit(id) ? this.super10Moment(id)
          : { moment: { kind: 'kit', from: look.outfit.id === id ? outfitOf(FREE_OUTFIT) : look.outfit, to: outfitOf(id), bat: look.bat, guard: look.guard } };
        this.playUnlocks([item], true);
      },
      unlocking: () => this.unlock?.showing ? (this.unlock.showing.moment.kind === 'bat' ? `bat:${this.unlock.showing.moment.bat.id}` : `kit:${this.unlock.showing.moment.to.id}`) : null,
      // A Marathon written out ball by ball between deliveries — runs, 'W' for
      // a wicket, 'H' for a blow that carries him off — for `marathon-check.mjs`,
      // which cannot bat its way to over twenty in a software-rendered browser.
      // Each entry is bowled, so the plan moves on with it, and the next man
      // walks out at once. An entry that ends the innings ends it, card and all.
      marathon: (balls: (number | 'W' | 'H')[]) => this.writeMarathon(balls),
      // A Blast innings written ball by ball, the same way, for looking at its card,
      // and a Super10 one, for jumping to its later bowlers.
      blast: (balls: (number | 'W')[]) => this.writeBlast(balls),
      // Super Knockout's end moment held at `t` seconds (null lets it run), and where its clock is.
      knockoutAt: (t: number | null) => { KnockoutMoment.pinned = t; },
      // The knockout bar stood in a made-up room in each mood, for photographing it (`sampleTrack`); `left` is the balls left in the over.
      knockoutMood: (mood: TrackMood, left = 2) => { this.hud.knockoutTrack(sampleTrack(mood, left), this.knockout?.you.face ?? 0); },
      // The floodlights' flash or dip put up now, for photographing (`floodlights.ts`).
      knockoutFlood: (kind: 'flash' | 'dip' | null) => { this.scene.floodlights(kind, this.elapsed); },
      knockout: () => this.knockout && { standing: this.knockout.standing(), bowled: this.knockout.bowled, left: this.knockout.alive.length, you: { ...this.knockout.you },
        freeNext: this.knockout.freeHit(), freeAhead: this.knockout.freeHitAhead(), freeBall: this.knockout.freeBallNext, hitStops: this.hitStops, flood: this.scene.floodShown, night: this.scene.lit === 'night',
        roomOn: !!this.room, pending: !!this.room?.pending, finished: this.knockout.finished, watching: this.room?.watching ?? null, watchBall: this.room?.ball ? { seat: this.room.ball.seat, struck: this.room.ball.struck, shown: this.room.ball.shown, told: !!this.room.ball.how,
          shot: this.room.ball.how ? this.room.ball.how.swing?.shot ?? null : this.room.ball.play?.shot ?? null, helicopter: !!this.room.ball.how?.swing?.helicopter } : null, done: this.knockout.done,
        ending: this.room?.ending ? (this.room.ending.wiped ? 'wipe' : this.room.ending.shown ? 'over' : 'last') : null, results: !!document.getElementById('ko-results'),
        winner: this.knockout.winner?.name ?? null, rings: this.room ? this.ringsOf().map(r => `${r.name}${r.out ? ':out' : ''}`) : [],
        // A match with friends: the room's own clock, every seat as it stands, and this phone's balls sent and to send.
        roomBalls: this.knockout.roomBalls, table: this.knockout.seats.map(s => `${s.name}:${s.runs}${s.out ? 'w' : ''}/${s.played}#${s.place ?? '-'}`).join(' '),
        match: this.matchPlay ? { code: this.matchPlay.code, round: this.matchPlay.round, batted: this.matchPlay.batted, out: this.matchPlay.out, held: this.matchPlay.held, outbox: Math.max(0, this.matchPlay.balls.length - this.storedCard(this.matchPlay).length), holding: this.matchHolding } : null },
      // The room played on to its end at once, for the checks: software rendering would take minutes over it.
      knockoutResultsNow: () => this.resultsNow(),
      // Holds the room's end at `ms` into its beats (null lets it run on), for photographing MATCH OVER on a slow renderer.
      knockoutEndAt: (ms: number | null) => { const e = this.room?.ending; if (!e) return; if (ms === null) { e.from = performance.now() - (e.pin ?? 0); delete e.pin; } else e.pin = ms; },
      knockoutPlayOn: () => { while (this.room && this.knockout && !this.knockout.done) this.roomNews(this.knockout.ball(this.generator.next(0), null), false); },
      knockoutWatch: (id: number | null) => this.watch(id), knockoutStep: (by: 1 | -1) => this.watchStep(by), knockoutUnwatch: () => this.unwatch(),
      // The star prompt on demand, for `rating-check.mjs`: which thing, asked
      // as the end of an innings would ask it, and nothing about when.
      rating: (thing: RatedThing = 'game') => this.showRating(thing, thing === 'game' ? 'innings' : 'mode'),
      // The physio's card, up by name, for looking at it without batting to it.
      physio: (injury = 90) => this.hud.hurtNote(() => {}, injury),
      // Whether it is up.
      ratingOpen: () => !!this.ratingPrompt?.open,
      // Level Up by rung, for `levelup-check.mjs`: `levelUp('star', 'marathon')`.
      levelUp: (tier = 'star', mode?: CareerMode) => this.previewLevelUp(tier, mode),
      /** The walk-on's clock pinned at `t` milliseconds, or let run again with null. */
      introAt: (t: number | null) => { this.introPin = t; this.scene.introAt(t); },
      walkingOn: () => this.walking?.film ?? null,
      /** The camera held where it is put, for photographing a ground; null hands it back to the game. */
      camera: (pose: CameraPose | null) => this.scene.cinematic(pose ? () => pose : null),
      /** Fireworks over the far end for `ms`, on any ground after dark, for photographing. */
      burst: (ms = 3000) => this.scene.fireworks(this.elapsed, ms),
      // New #1 by board, over a made-up board, for `topspot-check.mjs`: `topSpot('marathon')`.
      topSpot: (mode?: CareerMode) => this.previewTopSpot(mode),
      // Whether it is playing.
      topSpotOpen: () => !!this.topSpot,
      // The end of a challenge's chase, over a made-up one, for looking at: `chaseEnd('won')`, `'short'` or `'level'`, then its verdict.
      chaseEnd: (kind: 'won' | 'short' | 'level' = 'won', mode: 'classic' | 'super10' = 'classic', hold = 2200) => {
        const target = 31, limits = mode === 'super10' ? { balls: 60, wickets: 5 } : { balls: 30, wickets: 3 };
        const runs = kind === 'won' ? 35 : kind === 'level' ? 31 : 27;
        const end = chaseEndOf({ runs, balls: kind === 'won' ? 13 : limits.balls, wickets: kind === 'won' ? 1 : 2, limits }, target, 'Kabir');
        void this.hud.chaseEnd(end, mode, hold).then(() => {
          const outcome = kind === 'won' ? 'W' : kind === 'short' ? 'L' : 'D';
          const row = (name: string, avatar: number, made: number, balls: number, at: number) => ({ name, avatar, runs: made, balls, status: 'done', at });
          this.showVerdict(verdictOf({ outcome, forfeit: false, mine: row('You', 1, runs, kind === 'won' ? 13 : limits.balls, 2), them: row('Kabir', 3, target, limits.balls, 1),
            mode, balls: limits.balls, youAvatar: readPlayer()?.avatar ?? 1 }), outcome === 'L' ? () => this.hud.notice('WIN IT BACK: the rematch would start here.') : undefined);
        });
      },
      verdictOpen: () => !!this.verdict,
      // Where it has got to — 'rush' to 'ready' — or null when it is not up.
      levelingUp: () => this.levelUp?.at ?? null,
    } });
  }
  /**
   * The mode picker, and the cover's music with it.
   *
   * The picker is a start screen — it replaces the ground rather than standing
   * over it, and the end card it can be opened from is put away to make room —
   * so it is the cover's music that belongs on it however it was reached. From
   * the cover that is already what is playing and this changes nothing; from
   * the Test card it is the card's music handing over to the screen that has
   * just replaced the card.
   */
  private modes = (at = lastMode()) => {
    // Choose a mode from inside a match with friends lets it go: running away, if the player was still in it.
    if (this.matchPlay && !this.matchPlay.fresh) this.endMatch(!this.matchDone);
    this.audio.music('cover');
    // The bar rides on the picker, capped at two showings. Nothing is issued
    // yet, so it only appears where a key exists to be saved.
    this.hud.careerKey(this.careerKeyHeld(), { panel: false, bar: true });
    // The picker replaces the card, and the stars were asked of the card.
    this.putRatingAway();
    this.hud.modes(at);
    this.warmRecap();
    // What this browser already knows goes up with the screen, and the places
    // the store keeps are asked for behind it.
    const view = this.modeSelectView();
    this.hud.modesFill(view);
    void this.placeOnModes(view);
    void this.askWeek();
    // What the Rivals widget wears is the last sync's word, and a sync is asked
    // for behind it so the next look is fresher.
    if (this.rooms) this.hud.challengesOpen(this.rooms.yourMove.length, this.rooms.waitingOnThem.length);
    void this.refreshCount();
    this.askNotices();
    if (this.noticed) this.bannerChallenge();
    void this.bannerMatchInvite();
    // Anything earned away from an innings's end — a Rival Match settled while
    // the player was elsewhere — is celebrated here instead.
    this.celebrateUnlocks();
  };

  /**
   * Choose a mode's figures from what this browser holds: the bests off the
   * career mirrors and the Blast's own best, the Blast's top three off the
   * board last fetched, the tier the Blast career is on, and the Rivals record
   * from the last sync. Places come after, from the store.
   */
  private modeSelectView(): ModeSelectView {
    const career = heldCareer('classic') as BlastCareer, tier = standingOf('classic', career).tier;
    const marathon = heldCareer('marathon') as MarathonCareer;
    const survive = heldCareer('survive') as SurviveCareer;
    const at = this.board.findIndex(row => ownsHandle(row.handle, this.player));
    // Survival's best is a result, not a score: the best the career has had.
    const surviveBest = survive.wins > 0 ? 'Won a chase' : survive.draws > 0 ? SURVIVED : survive.innings > 0 ? 'Bowled out' : null;
    return {
      player: readPlayer(),
      knockout: readTally(),
      marathon: { best: marathon.innings > 0 && marathon.highest > 0 ? String(marathon.highest) : null, rank: null },
      blast: { best: this.best > 0 ? String(this.best) : null, rank: at >= 0 ? at + 1 : null },
      survive: { best: surviveBest, rank: null },
      super10: { best: this.super10Best > 0 ? String(this.super10Best) : null, rank: null },
      stats: { runs: career.runs, tier: { key: tier.key, name: tier.name } },
      rivals: this.rooms?.record ?? null,
      dressing: this.dressingCount(),
    };
  }
  /** The Dressing Room, laid over Choose a mode; null while it is shut. */
  private dressing: DressingRoom | null = null;
  /**
   * Opens the Dressing Room over Choose a mode, which is still there when it
   * is put away. The screen and its stage are loaded the first time, so the
   * game itself never waits on them. `shown` is called once the room is on
   * screen — or once it is plain it will not be — for whatever it is to cover.
   * `from` is the way in, counted: its card on Choose a mode or a story.
   */
  private openDressing(from: 'modes' | 'story', shown?: () => void) {
    if (this.dressing) { shown?.(); return; }
    this.dressingMark(`dressing-open-${from}`, `The Dressing Room opened from ${from === 'story' ? 'a story' : 'Choose a mode'}`);
    const held = readDressing();
    if (!this.dressingPreview) writeDressing({ ...held, visited: true });
    const look = this.myLook();
    void Promise.all([import('./ui/DressingRoom'), import('./scene/DressingStage')]).then(([{ DressingRoom }, { DressingStage }]) => {
      if (this.dressing || this.disposed) return;
      this.dressing = new DressingRoom(this.hud.viewport, {
        shelf: 'kit', kit: look.outfit.id, bat: look.bat.id, guard: look.guard.id, wearing: look.outfit.id, holding: look.bat.id, wearingGuard: look.guard.id,
        wearingSuper10: this.super10Pick(), super10: SUPER10_SHELF, weekly: !NO_BOARD, reward: this.dressingPreview?.weekly?.champion ? 'miami' : undefined,
        record: this.dressingRecord(), pictures: {},
      }, {
        wear: (shelf, id) => {
          if (this.dressingPreview) return;
          const now = readDressing();
          // A Super10 kit is Super10's pick alone: what he wears everywhere else stays on.
          if (shelf === 'kit' && isSuper10Kit(id)) {
            writeDressing({ ...now, super10: id });
            this.dressingMark(`dressing-wear-kit-${id}`, `Picked the Super10 kit ${id}`);
            return;
          }
          writeDressing(shelf === 'kit' ? { ...now, outfit: id as OutfitId } : shelf === 'bat' ? { ...now, bat: id as BatId } : { ...now, guard: id as GuardId });
          const worn = this.myLook(); this.scene.dressBatter(worn.outfit, worn.bat, worn.guard);
          this.dressingMark(`dressing-wear-${shelf}-${id}`, `Put on the ${shelf} ${id}`);
        },
        play: mode => {
          this.dressingMark(`dressing-play-${mode ?? 'any'}`, `Went to play for a goal in the Dressing Room (${mode ?? 'any mode'})`);
          this.closeDressing();
          this.hud.closeModes();
          if (mode === 'rivals') { void this.showChallenges(); return; }
          // A weekly reward's key goes to the mode of the race they play.
          if (mode === null) { this.choose(this.weekMode()); return; }
          this.choose(mode === 'survival' ? 'SURVIVE' : mode === 'marathon' ? 'MARATHON' : mode === 'super10' && SUPER10_OPEN ? 'SUPER10' : 'CLASSIC');
        },
        claim: (shelf, id) => {
          // Taken the moment the key is pressed, so a player who leaves mid-moment has it all the same.
          if (this.dressingPreview) this.dressingPreview = { ...this.dressingPreview, welcomed: true };
          else {
            const held = readDressing(), key = seenKey(shelf, id);
            writeDressing({ ...held, seen: [...new Set([...held.seen, key])], shown: [...new Set([...held.shown, key])] });
          }
          this.dressing?.update({ record: this.dressingRecord() });
          this.dressingMark(`dressing-claim-${shelf}-${id}`, `Unlocked the ${shelf} ${id} in the room`);
          const look = this.myLook();
          this.playUnlocks([shelf === 'kit' && isSuper10Kit(id) ? this.super10Moment(id)
            : { moment: shelf === 'bat' ? { kind: 'bat', bat: batOf(id) } : { kind: 'kit', from: look.outfit, to: outfitOf(id), bat: look.bat, guard: look.guard } }], !!this.dressingPreview);
        },
        close: () => this.closeDressing(),
      }, () => new DressingStage({ room: true }));
      // Put up, or failed to be: either way, nothing more to wait for.
    }).finally(() => shown?.());
  }
  /** One of `?dressing=1`'s keys. */
  private previewDressing(scenario: DressingScenario) {
    if (scenario === 'week' || scenario === 'monday') {
      this.unlock?.close(); this.unlock = null;
      this.playUnlocks([scenario === 'monday' ? this.lockerMoment(1) : { moment: { kind: 'bat', bat: batOf('phoenix') } }], true);
      return;
    }
    if (scenario === 'kit' || scenario === 'bat' || scenario === 'two') {
      const kits = OUTFITS.filter(o => !FREE_OUTFITS.includes(o.id)), bats = BATS.filter(b => !FREE_BATS.includes(b.id));
      const items: UnlockItem[] = [];
      const look = this.myLook();
      if (scenario !== 'bat') {
        const to = kits[this.previewTurn.kit++ % kits.length];
        items.push({ moment: { kind: 'kit', from: look.outfit.id === to.id ? outfitOf(FREE_OUTFIT) : look.outfit, to, bat: look.bat, guard: look.guard } });
      }
      if (scenario !== 'kit') {
        items.push({ moment: { kind: 'bat', bat: bats[this.previewTurn.bat++ % bats.length] } });
      }
      this.unlock?.close(); this.unlock = null;
      this.playUnlocks(items, true);
      return;
    }
    // Over whatever is on screen, and back to it when the room is put away.
    this.closeDressing();
    this.dressingPreview = previewRecord(scenario);
    this.openDressing('modes');
  }
  /**
   * Puts the unlocks up; a preview's wear nothing and mark nothing. `up` marks
   * a real one, as it goes up and not when it is asked for: its pieces take
   * seconds to arrive on a slow phone, and a player who has walked out to bat
   * by then must never have it land over the ball. It is left as it was, and
   * celebrated on the next card or the next look at Choose a mode.
   */
  private playUnlocks(items: UnlockItem[], preview = false, up?: () => void) {
    const innings = this.innings;
    void Promise.all([import('./ui/Unlock'), import('./scene/DressingStage')]).then(([{ UnlockMoment }, { DressingStage }]) => {
      if (this.unlock || this.disposed) return;
      if (!preview) {
        // One asked for with a key in the room belongs over the room; any other, over the card or Choose a mode it was asked on.
        if (this.innings !== innings || this.levelUp) return;
        if (up ? this.dressing || !(this.hud.modesOpen || this.phase === 'INNINGS_END') : !this.dressing) return;
        // New #1 went up while the room's pieces loaded: these wait in the room for their keys instead.
        if (this.topSpot) { this.unlocksToRoom(items); return; }
        up?.();
      }
      this.unlock = new UnlockMoment(this.hud.viewport, items, new DressingStage(), {
        wear: (shelf, id) => {
          if (shelf === 'kit' && isSuper10Kit(id)) {
            if (!preview) { writeDressing({ ...readDressing(), super10: id }); this.dressingMark(`dressing-wear-kit-${id}`, `Picked the Super10 kit ${id}`); }
            this.dressing?.update({ kit: id, wearingSuper10: id, shelf });
            return;
          }
          if (!preview) {
            const now = readDressing();
            writeDressing(shelf === 'kit' ? { ...now, outfit: id as OutfitId } : { ...now, bat: id as BatId });
            const worn = this.myLook(); this.scene.dressBatter(worn.outfit, worn.bat, worn.guard);
            this.dressingMark(`dressing-wear-${shelf}-${id}`, `Put on the ${shelf} ${id}`);
          }
          // Over the room, the room puts it on too.
          this.dressing?.update(shelf === 'kit' ? { kit: id as OutfitId, wearing: id as OutfitId, shelf } : { bat: id as BatId, holding: id as BatId, shelf });
        },
        done: () => {
          this.unlock?.close(); this.unlock = null;
          if (!this.hud.viewport.querySelector('#modes.hidden')) this.hud.modesFill(this.modeSelectView());
          // The champion's top three may have earned something too: it follows.
          if (!preview && items.some(one => one.locker)) this.weekRewardsDue();
        },
      });
    });
  }
  private closeDressing() {
    const was = !!this.dressing;
    this.dressing?.close(); this.dressing = null;
    // A preview's record goes with the room it was shown in.
    this.dressingPreview = null;
    if (!was) return;
    // The card's line and its NEW tag, as they now stand.
    this.hud.modesFill(this.modeSelectView());
    document.getElementById('modes-dressing')?.focus();
  }

  /** Unlocks known to be earned and not celebrated: they wait in the Dressing Room, each with its dot and its own UNLOCK key. */
  private unlocksToRoom(items: readonly UnlockItem[]) {
    const keys = items.filter(one => !one.locker).map(unlockKey), held = readDressing();
    writeDressing({ ...held, seen: [...new Set([...held.seen, ...keys])], shown: held.shown.filter(key => !keys.includes(key)) });
  }
  /** The unlock on show, if one is. */
  private unlock: UnlockMoment | null = null;
  /** Once this innings is counted: its unlocks, over its card, a moment after it is up. */
  private unlocksAfter(innings: number) {
    window.setTimeout(() => {
      if (this.disposed || this.innings !== innings || this.phase !== 'INNINGS_END') return;
      this.celebrateUnlocks();
    }, UNLOCK_DELAY_MS);
  }
  /**
   * What has been earned and not yet celebrated, in the order the shelves
   * run, kits first. The first time this browser asks, everything earned so
   * far is noted as seen without a fuss: an old career arriving in the room is
   * not a run of unlocks, and the What's new stories are its welcome.
   */
  private freshUnlocks(): UnlockItem[] {
    const got = earned(this.dressingRecord()), held = readDressing();
    const keys = [...got.outfits.map(id => seenKey('kit', id)), ...got.super10.map(id => seenKey('kit', id)), ...got.bats.map(id => seenKey('bat', id))];
    if (!held.seen.length) { writeDressing({ ...held, seen: keys }); return []; }
    const look = this.myLook();
    const items: UnlockItem[] = [];
    // The free kits are nobody's prize: Papaya arriving on an old record is not an unlock.
    for (const id of got.outfits) if (!FREE_OUTFITS.includes(id) && !held.seen.includes(seenKey('kit', id)))
      items.push({ moment: { kind: 'kit', from: look.outfit.id === id ? outfitOf(FREE_OUTFIT) : look.outfit, to: outfitOf(id), bat: look.bat, guard: look.guard } });
    // The Panthers are everybody's: never a prize either.
    for (const id of got.super10) if (id !== FREE_SUPER10 && !held.seen.includes(seenKey('kit', id))) items.push(this.super10Moment(id));
    // Nor are the free bats: the Diwali bats arriving on a record are not an unlock.
    for (const id of got.bats) if (!FREE_BATS.includes(id) && !held.seen.includes(seenKey('bat', id)))
      items.push({ moment: { kind: 'bat', bat: batOf(id) } });
    return items;
  }
  /**
   * Plays whatever has been earned and not celebrated; each is marked seen as
   * it goes up, so none is played twice.
   *
   * An innings that took the top of a board has New #1 for its moment, and
   * one celebration is the end of an innings, not two: what it also earned
   * is noted as seen and left waiting in the Dressing Room with its dot and
   * its own UNLOCK key. So it waits for the store's answer to say which
   * innings this was, a few tries, before playing anything.
   */
  private celebrateUnlocks(tries = 0) {
    if (this.unlock || this.levelUp || this.dressing || this.practising || this.demoing) return;
    const answering = this.phase === 'INNINGS_END' && this.postFor?.innings === this.innings && this.standing?.innings !== this.innings;
    if (answering && tries < 10) {
      const innings = this.innings;
      window.setTimeout(() => { if (!this.disposed && this.innings === innings && this.phase === 'INNINGS_END') this.celebrateUnlocks(tries + 1); }, 500);
      return;
    }
    const items = this.freshUnlocks();
    if (!items.length) return;
    if (this.topSpot || (this.phase === 'INNINGS_END' && this.topTaken === this.innings)) { this.unlocksToRoom(items); return; }
    this.playUnlocks(items, false, () => {
      const held = readDressing(), keys = items.map(unlockKey);
      writeDressing({ ...held, seen: [...new Set([...held.seen, ...keys])], shown: [...new Set([...held.shown, ...keys])] });
      this.putRatingAway();
      for (const one of items) {
        const [shelf, id] = one.moment.kind === 'bat' ? ['bat', one.moment.bat.id] : ['kit', one.moment.to.id];
        this.dressingMark(`dressing-unlock-${shelf}-${id}`, `Earned the ${shelf} ${id}`);
      }
    });
  }

  /**
   * Whether this browser keeps its Dressing Room with the store: a player
   * with a name, which is what a career key brings back on another device,
   * and not in a private window, whose id does not outlive it.
   */
  private keepsDressing() { return !!this.player && this.canRegister && !!readPlayer()?.name; }
  private stopDressingSends: (() => void) | null = null;
  private dressingTimer = 0;
  /** A change here, sent a moment later. */
  private queueDressingSend() {
    if (!this.keepsDressing()) return;
    window.clearTimeout(this.dressingTimer);
    this.dressingTimer = window.setTimeout(() => void this.sendDressing(), DRESSING_SEND_MS);
  }
  /** This browser's copy sent, and the store's merged answer taken up. */
  private async sendDressing() {
    const player = this.player;
    if (!player || this.disposed) return;
    const kept = await sendSaved(player, readDressing());
    if (kept && player === this.player) this.takeDressing(kept);
  }
  /**
   * What the store keeps for this player, merged into this browser's copy —
   * the later pick, every unlock either has shown — and sent back where the
   * store was missing any of it. Asked once a load, after a restore, and when
   * a name is claimed. An answer that could not be had changes nothing.
   */
  private async pullDressing() {
    if (!this.keepsDressing()) return;
    const player = this.player!;
    const kept = await fetchSaved(player);
    if (kept === undefined || this.disposed || player !== this.player) return;
    const mine = readDressing();
    const merged = kept ? mergeDressing(kept, mine) : mine;
    this.takeDressing(merged);
    if (!sameDressing(merged, kept)) void this.sendDressing();
  }
  /** A copy from the store taken up here, quietly, and whatever shows it redrawn; the batter wears it from his next innings. */
  private takeDressing(kept: SavedDressing) {
    const mine = readDressing(), merged = mergeDressing(kept, mine);
    if (sameDressing(merged, mine)) return;
    writeDressing(merged, { quiet: true });
    const look = this.myLook();
    this.dressing?.update({ record: this.dressingRecord(), wearing: look.outfit.id, holding: look.bat.id, wearingGuard: look.guard.id, wearingSuper10: this.super10Pick() });
    if (!this.hud.viewport.querySelector('#modes.hidden')) this.hud.modesFill(this.modeSelectView());
  }

  /** The Dressing Room card's line: how much of both shelves is earned. */
  private dressingCount() {
    const record = this.dressingRecord(), got = earned(record);
    // The card's NEW stays until the room has been opened and Boom, waiting there, unlocked.
    // Super10's kits count where they are on the shelf.
    const super10 = SUPER10_SHELF ? { earned: got.super10.length, of: SUPER10_KITS.length } : { earned: 0, of: 0 };
    return { earned: got.outfits.length + got.bats.length + super10.earned, of: OUTFITS.length + BATS.length + super10.of + (NO_BOARD ? 0 : REWARDS.length), visited: readDressing().visited && record.welcomed && !record.waiting?.length };
  }

  /**
   * Where the player stands on each mode's whole board, asked of the store and
   * drawn onto the posters as each answers: below the fifty as readily as on it.
   * Only for a player with a name; nobody else is on a board to stand anywhere.
   */
  private async placeOnModes(view: ModeSelectView) {
    if (!readPlayer() || !this.player) return;
    const [blast, survive, marathon, super10] = await Promise.all([
      fetchStanding(this.player, 'classic'), fetchStanding(this.player, 'survive'), fetchStanding(this.player, 'marathon'),
      SUPER10_OPEN && !SUPER10_ONLY ? fetchStanding(this.player, 'super10') : Promise.resolve(null),
    ]);
    if (this.disposed || !this.hud.modesOpen) return;
    const row = survive?.row as SurviveInnings | null | undefined;
    const team = marathon?.team?.row as { runs?: number } | null | undefined;
    const ten = super10?.row as Super10Innings | null | undefined;
    this.hud.modesFill({
      ...view,
      blast: { best: view.blast.best, rank: blast?.rank ?? view.blast.rank },
      survive: row ? { best: surviveResult(row) === 'Drew the match' ? SURVIVED : surviveResult(row), rank: survive?.rank ?? null } : view.survive,
      marathon: team?.runs ? { best: String(team.runs), rank: marathon?.team?.rank ?? null } : view.marathon,
      super10: ten ? { best: `${ten.runs}/${ten.wickets}`, rank: super10?.rank ?? null } : view.super10,
    });
  }

  /** The count on the hero card, refreshed without putting anything up. */
  private async refreshCount() {
    if (!this.player || NO_BOARD) return;
    const list = await ChallengeRun.mine(this.player);
    if (!list) return;
    this.rooms = list;
    this.hud.challengesOpen(list.yourMove.length, list.waitingOnThem.length);
    this.refreshChallenges();
  }

  /**
   * The key this player holds, or null.
   *
   * Only ever offered to somebody who has claimed a name. A record is brought
   * back with a name and a key together, so a key held by nobody opens nothing
   * — it is a lifeline with the far end tied to air. Four of the seven ways
   * somebody can arrive at this screen have no name yet: a first visit, a
   * career built but never registered, a new phone before restoring, and a new
   * phone with a few innings on it. All four were once handed a key, because
   * the rule was written in a comment and nowhere else.
   */
  private careerKeyHeld() { return keyView(!!readPlayer()); }

  /**
   * Whether the end of this innings offers the way back instead of a key.
   *
   * Only where there is no name, which is the same four arrivals that get no
   * key: a first innings, a career built but never registered, and either of
   * those on a phone that has forgotten somebody. We cannot tell them apart,
   * so the offer goes to all of them and the words carry the doubt.
   */
  private offerRestoreOnCard() {
    return !readPlayer() && offerRestoreHere();
  }

  /**
   * And at the foot of the board, for the same four arrivals.
   *
   * A ladder somebody is not on is the screen a returning player opens first
   * to find out their record is gone, so it is worth asking there — but not
   * against the innings-end cap. That cap is there because a card pushed in
   * front of somebody after every innings becomes scenery; the board is a
   * screen they chose to open, and a line at the foot of it is not in the way.
   * Waving it away anywhere still ends it everywhere.
   */
  private boardRestoreOffer() {
    this.hud.offerRestoreOnBoard = !readPlayer() && !restoreOfferDismissed();
  }

  /**
   * What this device has that no record has counted: the innings and the runs
   * a player put together before realising they could bring their own back.
   *
   * Null where there is nothing, which is the ordinary case — a genuinely
   * wiped phone is empty, so the restore screen never asks the question and
   * stays two fields and a key.
   */
  private localCareer(): LocalCareer | null {
    const held = Object.values(this.myCareer).map(one => one.career);
    const innings = held.reduce((sum, one) => sum + one.innings, 0);
    if (!innings) return null;
    return { innings, runs: held.reduce((sum, one) => sum + one.runs, 0) };
  }

  /** The way back, offered with whatever the screen already knows. */
  private openRestore(from: string, name = '') {
    track(`restore-open-${from}`, `Restore opened from the ${from}`);
    this.hud.openRestore(name, this.localCareer());
  }

  /**
   * A name and a key, offered to the store.
   *
   * Only the store can answer this. What is kept on our side is a salted hash,
   * so a check this browser could run is a check anybody could run offline as
   * often as they liked — and the store is also the only thing that can count
   * the attempts, which is most of what stands between a key and a keyspace.
   */
  private async sendRestore(entry: RestoreEntry) {
    // Opening the screen and filling it in are different acts, and the gap
    // between them is its own answer: somebody who opened this and never
    // pressed the key did not have one to try.
    const by = entry.key === undefined ? 'password' : 'key';
    track(by === 'key' ? 'restore-sent' : 'restore-sent-password',
      by === 'key' ? 'A name and key offered to the store' : 'A name and password offered to the store');
    this.hud.restoreSending(true);
    const answer = entry.key === undefined
      ? await restoreByPassword(entry.name, entry.password)
      : await restoreRecord(entry.name, entry.key);
    if (this.disposed) return;
    if (!answer.ok || !answer.playerId) {
      const why = restoreFailure(answer.reason);
      track(`restore-failed-${why}`, `Restore turned down: ${why}`);
      return this.hud.restoreFailed(answer.reason ?? 'That did not go through.');
    }
    track(by === 'key' ? 'restore-done' : 'restore-done-password', 'Record brought back');
    this.becomeRestored(answer.playerId, entry.name);
    this.hud.closeRestore();
    if (by === 'password') {
      // Brought back by a password, so it has one.
      markPasswordKnown();
      this.passwordState = 'set';
      this.hud.restoreDone(entry.name);
      void this.catchUpOnPassword(true);
    } else {
      // By a career key: the store is asked, and Welcome back offers a
      // password where there is none, so next time the name is enough.
      const state = await this.catchUpOnPassword(true);
      if (this.disposed) return;
      this.hud.restoreDone(entry.name, state === 'none');
    }
    // Brought back from the details sheet: it is drawn again under the name
    // that came back, for the player to carry on with.
    if (this.hud.profileOpen) this.askProfile(this.afterProfile !== null);
  }

  /**
   * The list under the restore sheet's name field, for what has been typed.
   * The HUD drops an answer that arrives after the name has moved on.
   */
  private async findForRestore(name: string) {
    const answer = await findPlayers(name);
    if (this.disposed) return;
    if (!answer) return this.hud.restoreFound(name, null, 'The list could not be reached. Type your whole name instead.');
    if ('reason' in answer) return this.hud.restoreFound(name, null, answer.reason);
    this.hud.restoreFound(name, answer.players);
  }

  /* ── Career password ─────────────────────────────────────────────────────
     When it is asked for is `game/password-nudge.ts`; the screens are
     `ui/Password.ts`; the store is `server/recovery-store.ts`. */

  /**
   * What the store last said about this player's password. "set" from this
   * browser's memory until the store is asked; "unknown" while it has not
   * answered, which asks for nothing — a card offered over an outage would be
   * offered to players who already have one.
   */
  private passwordState: PasswordState = passwordKnown() ? 'set' : 'unknown';
  /** The question the player picked, for the change sheet, and when the password was set. */
  private passwordQuestion: number | null = null;
  private passwordAt: number | null = null;
  private caughtUpOnPassword = false;
  /** Which way into the sheet was taken, for the counts. */
  private passwordFrom = 'stats';
  /** A forgotten password being replaced: the name and the right answer. */
  private recovering: { name: string; answer: string; avatar: number } | null = null;
  /** The nudge sheet is asked once a visit at most. */
  private nudgeShownThisVisit = false;

  /** The store asked, quietly: once a load, and again after a claim or a restore. */
  private async catchUpOnPassword(again = false): Promise<PasswordState> {
    const player = readPlayer();
    if (!player || !this.player || !this.canRegister) return this.passwordState;
    if (this.caughtUpOnPassword && !again) return this.passwordState;
    this.caughtUpOnPassword = true;
    const status = await passwordStatus(player.name, this.player);
    if (this.disposed || !status) return this.passwordState;
    const was = this.passwordState;
    this.passwordState = status.password ? 'set' : 'none';
    this.passwordQuestion = status.question;
    this.passwordAt = status.at;
    if (status.password) markPasswordKnown(); else forgetPasswordKnown();
    if (was !== this.passwordState) {
      if (this.passwordState === 'set') this.hud.passwordCard(null);
      this.redrawKeyPlacements();
    }
    return this.passwordState;
  }

  private get statsCardDue() {
    return statsCardDue({ named: !!readPlayer(), canRegister: this.canRegister, state: this.passwordState });
  }

  /** Career runs, every mode added up, as this browser last heard them. */
  private careerRuns() {
    return (['classic', 'survive', 'marathon'] as const).reduce((sum, mode) => sum + (Number((heldCareer(mode) as { runs?: number }).runs) || 0), 0);
  }

  private careerInnings() {
    return (['classic', 'survive', 'marathon'] as const).reduce((sum, mode) => sum + (Number((heldCareer(mode) as { innings?: number }).innings) || 0), 0);
  }

  /**
   * The end card's password card, and after three end cards walked past the
   * sheet that asks outright, then every five, once a visit. Counted per card
   * shown: one it carried and the player did not answer is one ignored.
   */
  private offerPassword(best: number | null) {
    const runs = this.careerRuns();
    const due = endCardDue({
      named: !!readPlayer(), canRegister: this.canRegister, practice: this.practising, rival: this.challenge.playing,
      demo: this.demoing, state: this.passwordState, runs,
    });
    this.hud.passwordCard(due ? { runs, best } : null);
    if (!due) return;
    track('password-card-end', 'Password card on the end card');
    const ignored = readIgnored();
    writeIgnored(ignored + 1);
    if (!sheetDue(ignored, this.nudgeShownThisVisit)) return;
    const innings = this.innings;
    window.setTimeout(() => {
      if (this.disposed || this.innings !== innings || this.phase !== 'INNINGS_END' || this.passwordState === 'set') return;
      // An unlock or the stars are this innings' moment; the sheet comes at the next one.
      if (this.unlock || this.ratingPrompt?.open || this.hud.passwordOpen) return;
      this.nudgeShownThisVisit = true;
      track('password-nudge-shown', 'Password nudge sheet shown');
      const ranks = (['classic', 'survive', 'marathon'] as const).map(mode => this.bestRank(mode)).filter((r): r is number => !!r);
      this.hud.openNudge({ runs, innings: this.careerInnings(), rank: ranks.length ? Math.min(...ranks) : null });
    }, RATING_DELAY_MS + 600);
  }

  /** Every way into the sheet: the cards, the nudge, Your details, Welcome back. */
  private openPasswordSheet(from: string) {
    const player = readPlayer();
    if (!player || !this.player || !this.canRegister) return;
    this.passwordFrom = from;
    this.recovering = null;
    const mode: PasswordMode = this.passwordState === 'set' ? 'change' : 'set';
    track(`password-open-${from}`, `Password sheet opened from ${from}`);
    this.hud.openPassword({
      mode, name: player.name, avatar: player.avatar,
      question: mode === 'change' ? this.passwordQuestion : null, answerKept: mode === 'change' && this.passwordQuestion !== null,
    });
  }

  /**
   * The sheet's answer, sent. A change that keeps the question and leaves the
   * answer blank sends no question, so the answer the store holds is kept.
   */
  private async savePassword(entry: PasswordEntry, mode: PasswordMode) {
    if (mode === 'recover') return this.finishRecovery(entry);
    const player = readPlayer();
    if (!player || !this.player) return;
    this.hud.passwordSending(true);
    const keepAnswer = mode === 'change' && entry.question === this.passwordQuestion && !entry.answer.trim();
    const question = keepAnswer ? null : entry.question;
    const result = await setCareerPassword(player.name, this.player, entry.password, question, entry.answer);
    if (this.disposed) return;
    if (!result.ok) {
      track('password-save-failed', 'Password not saved');
      return this.hud.passwordFailed(result.reason ?? 'That did not go through.');
    }
    const changed = mode === 'change';
    this.passwordState = 'set';
    markPasswordKnown();
    if (question !== null) this.passwordQuestion = question;
    if (entry.password.trim()) this.passwordAt = Date.now();
    writeIgnored(0);
    track(changed ? 'password-changed' : `password-set-${this.passwordFrom}`, changed ? 'Password changed' : `Password set from ${this.passwordFrom}`);
    // Every first password, whichever way in it came, as one figure.
    if (!changed) track('password-created', 'Password created');
    if (question !== null) track('password-question-set', 'Security question picked');
    this.hud.passwordDone(player.name, player.avatar, changed);
    this.hud.passwordCard(null);
    this.redrawKeyPlacements();
    if (this.hud.profileOpen) this.askProfile(this.afterProfile !== null);
  }

  /** Forgot password, off the restore sheet: the question, or the career key where there is none. */
  private async forgotPassword(name: string) {
    track('password-forgot', 'Forgot password opened');
    const found = await findQuestion(name);
    if (this.disposed) return;
    if ('reason' in found) return this.hud.restoreFailed(found.reason);
    if (found.question === null) { track('password-forgot-no-question', 'Forgot password, no question set'); return this.hud.openNoQuestion(); }
    this.recovering = { name, answer: '', avatar: this.hud.restoreAvatarOf(name) };
    this.hud.openAnswer({ name, avatar: this.recovering.avatar, question: found.question });
  }

  /** The answer, checked; right, and a new password is asked for. */
  private async checkAnswer(answer: string) {
    const r = this.recovering;
    if (!r) return;
    this.hud.answerSending(true);
    const result = await recoverByAnswer(r.name, answer);
    if (this.disposed) return;
    if (!result.ok) {
      track('password-answer-wrong', 'Security answer turned down');
      return this.hud.answerFailed(result.reason ?? 'That did not go through.');
    }
    this.recovering = { ...r, answer };
    this.hud.closePassword();
    this.hud.openPassword({ mode: 'recover', name: r.name, avatar: r.avatar, question: null });
  }

  /** The new password, with the answer again; the store changes it and hands the player back. */
  private async finishRecovery(entry: PasswordEntry) {
    const r = this.recovering;
    if (!r) return;
    this.hud.passwordSending(true);
    const result = await recoverByAnswer(r.name, r.answer, entry.password);
    if (this.disposed) return;
    if (!result.ok || !result.playerId) return this.hud.passwordFailed(result.reason ?? 'That did not go through.');
    track('restore-done-question', 'Record brought back with the security question');
    this.recovering = null;
    this.becomeRestored(result.playerId, r.name);
    markPasswordKnown();
    this.passwordState = 'set';
    this.hud.closePassword();
    this.hud.closeRestore();
    this.hud.restoreDone(r.name);
    void this.catchUpOnPassword(true);
    if (this.hud.profileOpen) this.askProfile(this.afterProfile !== null);
  }

  /**
   * Saving a key, which until now was a thing the sheet said and did not do.
   *
   * Both keys called through to a handler that recorded the save and retired
   * the prompts, and neither ever opened WhatsApp or wrote to the clipboard.
   * The player was told their key was safe and was holding nothing, which is
   * the exact failure this file's own comment warns about — and the one the
   * whole widget exists to prevent.
   *
   * The save is recorded only where something actually happened. A clipboard
   * that refuses, or a window the browser blocks, leaves the prompt standing:
   * a key that did not get out of here is a key still worth asking about.
   */
  private async saveKey(how: 'whatsapp' | 'copy' | 'image'): Promise<boolean> {
    const code = this.careerKeyHeld()?.code;
    const name = readPlayer()?.name;
    if (!code || !name) return false;
    // Counted, because a save that cannot happen is invisible from a dashboard
    // otherwise: the player presses a key, nothing is recorded, and the figures
    // read as somebody who never bothered. A browser that refuses one of these
    // for everybody would show up here as a flat line against a busy sheet.
    const refused = (why: 'blocked' | 'refused') => {
      track(`key-save-failed-${how}`, `Career key could not be saved: ${how} ${why}`);
      return false;
    };
    if (how === 'image') {
      const went = await this.saveKeyImage(name, code);
      // Dismissing the share sheet is somebody changing their mind, and it is
      // not counted as a failure: a browser that cannot save is a bug worth
      // seeing, and a player who thought better of it is not, and a figure
      // holding both answers neither.
      if (went === 'cancelled') return false;
      if (!went) return refused('blocked');
    } else if (how === 'copy') {
      // No clipboard at all, or permission refused. Either way nothing was
      // saved, and the sheet stays up rather than closing on a promise it
      // did not keep.
      try { await navigator.clipboard.writeText(code); } catch { return refused('refused'); }
    } else if (!window.open(keyWhatsappLink(name, code, gameLink()), '_blank')) {
      // Blocked as a popup. Opening inside the click that asked for it is what
      // usually prevents that, and this is the case where it did not.
      return refused('blocked');
    }
    // Which one was used is worth knowing — they do not all finish the job, and
    // the one that leaves the most homework is the one a player reaches for
    // first — so they are counted apart even though they retire the same
    // prompts.
    markKeySaved();
    track(`key-saved-${how}`, how === 'whatsapp'
      ? 'Career key sent to WhatsApp'
      : how === 'image' ? 'Career key saved as a picture' : 'Career key copied');
    this.redrawKeyPlacements();
    return true;
  }

  /**
   * The key as a picture, handed to the phone to put wherever it puts pictures.
   *
   * The share sheet first, because on a phone that is the road to the camera
   * roll and it is also where "save to Files" and every messaging app live. A
   * download is the desktop answer and the fallback for a browser that will not
   * hand a file to anything.
   *
   * A dismissed share sheet throws `AbortError`, and that is not a failure —
   * it is somebody changing their mind. Reporting it as one would put a
   * "could not save" notice under a key that worked perfectly.
   */
  private async saveKeyImage(name: string, code: string): Promise<boolean | 'cancelled'> {
    try {
      const picture = await keyImage(name, code);
      const file = new File([picture], keyImageName(name), { type: 'image/png' });
      if (typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] })) {
        try {
          await navigator.share({ files: [file] });
        } catch (error) {
          if ((error as { name?: string })?.name === 'AbortError') return 'cancelled';
          throw error;
        }
        return true;
      }
      const url = URL.createObjectURL(picture);
      const link = document.createElement('a');
      link.href = url;
      link.download = keyImageName(name);
      link.click();
      // Given a moment to be read before the blob behind it is let go.
      window.setTimeout(() => URL.revokeObjectURL(url), 30_000);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Every screen the key and the offer appear on, redrawn from what is true now.
   *
   * Making a key, saving one, and bringing a record back all change what these
   * should say, and all three happen inside a modal standing over them. Closing
   * that modal put the player back in front of the screen as it was before —
   * still offering a new key they had just made, still offering to restore a
   * record they had just restored.
   */
  private redrawKeyPlacements() {
    // Only where that slot is already carrying something. Drawing the offer
    // into it is what counts a showing against its cap, so a redraw aimed at a
    // card nobody is looking at would spend one of the two.
    if (this.hud.keyPanelShowing) {
      this.hud.offerRestorePanel = this.offerRestoreOnCard();
      this.hud.careerKey(this.careerKeyHeld(), { panel: true, bar: false });
    }
    // The board is drawn when it is opened and not again, so an offer already
    // standing on it outlives the thing it was offering.
    this.boardRestoreOffer();
    if (!this.hud.offerRestoreOnBoard) this.hud.dropBoardRestore();
    this.hud.redrawStoryKey();
    this.redrawStats();
  }

  /** Whose career the innings in play counts toward. */
  private get careerMode(): CareerMode { return this.surviving ? 'survive' : this.marathoning ? 'marathon' : this.super10 ? 'super10' : 'classic'; }

  /** My Stats, in whichever of its two presentations is on the screen. */
  private redrawStats() {
    const mode = this.careerMode;
    if (this.statsPage) {
      this.railStats(mode, view => {
        if (this.disposed || !this.statsPage) return;
        this.hud.stats(view);
      });
    } else if (this.hud.boardOpen && this.sheetTab === 'mine') {
      this.openMine();
    }
  }

  /**
   * The key an existing player never got, fetched quietly on sight of the game.
   *
   * Every name on the board was claimed before keys existed, so none of them
   * has one — and the path that mints a key is a *claim*, which happens when an
   * innings beats the one already up there, not when an innings is played.
   * Somebody sitting fourth with two thousand runs behind them could go weeks
   * without registering anything, and all that time the thing built to save
   * their record could not reach them. Waiting for them to find a button on My
   * Stats is the same problem wearing a hat.
   *
   * So it is asked for rather than waited for. The store mints only where the
   * name has none, which is what makes this safe to do unasked: a second
   * browser gets nothing and goes on saying `lost`, rather than minting a
   * replacement that would quietly stop the key on the first one working.
   *
   * Quietly, and once. No sheet is thrown in front of anybody on load — the
   * card and the strip at the end of an innings are where the asking belongs,
   * and they can only do it once there is a key for them to ask about.
   */
  private caughtUpOnKey = false;
  private async catchUpOnKey() {
    if (this.caughtUpOnKey) return;
    const player = readPlayer();
    if (!player || !this.player || this.careerKeyHeld()?.state !== 'lost') return;
    this.caughtUpOnKey = true;
    const made = await firstCareerKey(player.name, this.player);
    if (this.disposed || !made) return;
    keepKey(made);
    track('key-caught-up', 'A key issued to a name that never had one');
    this.redrawKeyPlacements();
  }

  /**
   * A key to replace one this browser cannot produce.
   *
   * Proved by holding the player id, which is the same secret the board is
   * written with — somebody who has it can already post innings under that
   * name, so this hands them nothing new. Making it is what stops the old one
   * working, which is the point: a key somebody has lost is a key somebody
   * else may have found.
   */
  private async makeNewKey() {
    const player = readPlayer();
    if (!player || !this.player) return;
    const made = await newCareerKey(player.name, this.player);
    if (this.disposed) return;
    if (!made.ok || !made.key) {
      track('key-new-failed', 'New career key refused');
      return;
    }
    keepKey(made.key);
    track('key-new', 'New career key made');
    // The card behind the sheet asked for this and has to stop asking: it still
    // reads "make a new key" over a browser that now holds one.
    this.redrawKeyPlacements();
    this.hud.openKeySheet();
  }

  /**
   * Who is batting, asked before the first innings — of a new player and an
   * old one alike, the old one's filled in — and from My Stats whenever they
   * want to change it.
   *
   * Not asked of the scripted browser the checks drive (`?debug=1`), which
   * would otherwise have to answer it in every one of them; `?profile=1` asks
   * it there too, for the check that walks it. Nor of the attract mode, which
   * nobody is playing.
   */
  private get profileDue() {
    if (profileDone() || this.demoing) return false;
    return !this.debug || new URLSearchParams(location.search).get('profile') === '1';
  }
  /** What the gate is holding up: the innings it was put in front of. */
  private afterProfile: (() => void) | null = null;
  private askProfile(gate: boolean) {
    this.welcomeScenario = null;
    const mine = readPlayer();
    const deal = kitDeal(this.player);
    const tier = standingOf('classic', heldCareer('classic') as BlastCareer).tier;
    this.hud.openProfile({
      name: mine?.name ?? '', avatar: mine?.avatar ?? deal.opening, hand: readHand(), order: deal.order,
      gate, fresh: !mine, tier: { key: tier.key, name: tier.name },
      // Played before?, for a browser that forgot them; and from My Stats, the
      // password row, where a password can be kept.
      played: gate && !mine,
      password: !gate && mine && this.canRegister && this.passwordState !== 'unknown'
        ? { set: this.passwordState === 'set', at: this.passwordAt, question: this.passwordQuestion !== null } : null,
      // The bio, on the edit for a player with a name and a store to keep it.
      ...(!gate && mine && this.canRegister ? { bio: this.bioKnown ?? '' } : {}),
    });
  }
  /** The bio as the store last said, from the activity My profile asks for; undefined until it has. */
  private bioKnown: string | null | undefined = undefined;

  /**
   * The answer. The name goes to the store whether or not it changed: a name
   * typed into a Rivals sheet lives only in this browser, and this is where it
   * is claimed. The store holds a new name to the rules and to once a month,
   * and a name the player already holds to nothing, so saying the same name
   * again costs nothing — and brings the key, where they have none.
   */
  private async saveProfile(entry: { name: string; avatar: number; hand: Hand; bio?: string; bioWas?: string }) {
    const mine = readPlayer();
    const name = cleanName(entry.name), folded = foldName(name);
    if (!folded) return this.hud.profileFailed('Your name, up to 14 letters or numbers.');
    const changed = !mine || foldName(mine.name) !== folded;
    if (changed) {
      const problem = nameProblem(name, folded);
      if (problem) return this.hud.profileFailed(problem);
    }
    if (this.welcomeScenario) return this.answerPreview(this.welcomeScenario, name, changed);
    writeHand(entry.hand);
    // A private window can keep nothing, so the name stays in it and goes nowhere.
    if (!this.canRegister || !this.player) {
      writePlayer({ name, avatar: entry.avatar });
      return this.profileSaved(false);
    }
    this.hud.profileSending(true);
    // The request carries its own timeout, and a phone's first visit has still
    // left this key saying SAVING… until a reload. So the sheet keeps a clock
    // of its own: past it, the answer is the outage's, which lets them bat.
    const result = await Promise.race([
      claimName(this.player, name, entry.avatar, mine?.name),
      new Promise<Awaited<ReturnType<typeof claimName>>>(settle => window.setTimeout(() => settle({
        ok: false, reason: 'The board could not be reached. Try again in a moment.', offline: true,
      }), PROFILE_PATIENCE_MS)),
    ]);
    if (this.disposed) return;
    if (!result.ok) {
      this.mark(result.taken ? 'profile-name-taken' : result.offline ? 'profile-offline' : 'profile-refused',
        result.taken ? 'Name already held' : result.offline ? 'Board unreachable from the form' : 'Name turned down');
      return this.hud.profileFailed(result.reason ?? 'That did not go through.', {
        held: result.taken ? (result.held ?? name) : null, offline: result.offline,
      });
    }
    this.mark(changed ? 'profile-named' : 'profile-confirmed', changed ? 'Name claimed or changed' : 'Details confirmed');
    writePlayer({ name: result.name ?? name, avatar: entry.avatar });
    // The bio, only where it was changed: a field drawn before the store had
    // said what it was must not send an empty one over a bio that exists.
    if (entry.bio !== undefined && cleanBio(entry.bio) !== cleanBio(entry.bioWas ?? '')) {
      const saved = await saveBio(this.player, result.name ?? name, entry.bio).catch(() => ({ ok: false as const, reason: 'Your bio could not be saved. Try again in a moment.' }));
      if (this.disposed) return;
      if (!saved.ok) { this.hud.profileSending(false); return this.hud.profileFailed(saved.reason); }
      this.bioKnown = saved.bio;
      this.hud.statsBio(saved.bio);
      this.mark(saved.bio ? 'bio-saved' : 'bio-cleared', saved.bio ? 'Bio saved' : 'Bio cleared');
    }
    // A new name has no password behind it yet; the store says so, quietly.
    if (!mine) void this.catchUpOnPassword(true);
    if (result.key) {
      keepKey(result.key);
      track('key-issued', 'Career key issued');
    }
    this.profileSaved(changed);
  }

  /**
   * The board could not be reached, and the player bats anyway: a gate that
   * held somebody at the crease for an outage would be the game's fault, not
   * theirs. What they typed is kept here and the form asks again next time.
   */
  private skipProfile(entry: { name: string; avatar: number; hand: Hand }) {
    if (this.welcomeScenario) return this.hud.closeProfile();
    this.mark('profile-skipped', 'Batted without the board');
    writeHand(entry.hand);
    if (!readPlayer() && cleanName(entry.name)) writePlayer({ name: cleanName(entry.name), avatar: entry.avatar });
    this.hud.closeProfile();
    this.continueAfterProfile();
  }

  /**
   * The welcome as `?welcome=1` puts it up: the screen a player in that spot
   * would see, filled in the way theirs would be.
   */
  private previewWelcome(scenario: WelcomeScenario) {
    const mine = readPlayer(), deal = kitDeal(this.player);
    const known = mine?.name ?? 'Virat18';
    const names: Record<WelcomeScenario, string> = {
      new: '', offline: '', back: known, edit: known, month: known, taken: 'Rohit', sibling: 'Rohit 2',
    };
    this.afterProfile = null;
    this.hud.openProfile({
      name: names[scenario], avatar: mine?.avatar ?? deal.opening, hand: readHand(), order: deal.order,
      gate: scenario !== 'edit' && scenario !== 'month',
      fresh: scenario === 'new' || scenario === 'taken' || scenario === 'sibling' || scenario === 'offline',
      played: scenario === 'new' || scenario === 'taken' || scenario === 'sibling' || scenario === 'offline',
      password: scenario === 'edit' || scenario === 'month' ? { set: true, at: Date.now() - 12 * 24 * 60 * 60 * 1000, question: true } : null,
    });
    this.welcomeScenario = scenario;
  }

  /**
   * What the store would have said, said after the moment it takes to ask it.
   * The words are the store's own: the same functions write them.
   */
  private answerPreview(scenario: WelcomeScenario, name: string, changed: boolean) {
    this.hud.profileSending(true);
    window.setTimeout(() => {
      if (this.disposed || this.welcomeScenario !== scenario) return;
      if (scenario === 'taken') return this.hud.profileFailed('Somebody already bats under that name.', { held: name });
      if (scenario === 'sibling') {
        const held = name.replace(/\s*\d+$/, '') || name;
        return this.hud.profileFailed(siblingReason(held), { held });
      }
      // The month holds back only a new name: the one already held is never refused.
      if (scenario === 'month' && changed) return this.hud.profileFailed(renameReason(Date.now() - 12 * 24 * 60 * 60 * 1000));
      if (scenario === 'offline') {
        return this.hud.profileFailed('The board could not be reached. Try again in a moment.', { offline: true });
      }
      this.hud.closeProfile();
    }, 600);
  }

  private profileSaved(changed: boolean) {
    markProfileDone();
    // A name claimed is a Dressing Room the store can keep: this browser's goes up, merged with any it held.
    void this.pullDressing();
    // Everything drawn under the old name is dropped, so the next look draws it under the new.
    if (changed) {
      forgetCareer();
      forgetBoard();
      this.careerBoards = {};
      this.myCareer = {};
      this.boardSeen = false;
      this.surviveSeen = false;
      this.boardEpoch++;
      this.surviveEpoch++;
    }
    this.hud.closeProfile();
    this.redrawKeyPlacements();
    this.continueAfterProfile();
  }

  private continueAfterProfile() {
    const then = this.afterProfile;
    this.afterProfile = null;
    then?.();
  }

  /**
   * This browser is that player now.
   *
   * The id is the whole of who somebody is here, so adopting it is the entire
   * act of restoring — the career, the board row and the card all key off it
   * and arrive on the next fetch. Everything held from before is dropped: it
   * describes whoever this browser used to be, and a card drawn from it over a
   * record that has just come back would be the wrong figures under the right
   * name.
   *
   * The key is forgotten rather than guessed at. The store has a hash and
   * cannot produce the key that made it, so this browser holds none — which is
   * what `lost` on the widget says, and it offers a new one.
   */
  private becomeRestored(playerId: string, name: string) {
    this.player = playerId;
    // Written down, so the next visit is this player too and not the one this browser minted.
    void adoptPlayerId(playerId);
    writePlayer({ name: name.trim(), avatar: readPlayer()?.avatar ?? 0 });
    forgetKey();
    // What was known about the last player's password is not this one's.
    forgetPasswordKnown();
    this.passwordState = 'unknown';
    this.passwordQuestion = null;
    this.passwordAt = null;
    forgetCareer();
    this.careerBoards = {};
    this.myCareer = {};
    this.board = [];
    this.surviveRows = [];
    this.boardSeen = false;
    this.surviveSeen = false;
    this.boardEpoch++;
    this.surviveEpoch++;
    // The offer that brought them here is answered. Left alone it stays on the
    // card under the career widget, inviting somebody to restore the record
    // they are already looking at.
    this.redrawKeyPlacements();
    // And their Dressing Room with it: what they wear and hold, from the device they played on.
    void this.pullDressing();
  }
  /**
   * Out of the picker without picking. Opened from the cover that is the cover
   * again; opened from a paused innings it is the pause card again, silent the
   * way a paused innings is, with the focus back on the key that resumes it.
   */
  private closePicker = () => {
    this.hud.closeModes();
    // Before any innings, back from the picker is back to the cover. The cover
    // is not always still under it: Rival Matches, the room and the sheets all
    // take it down to stand in its place, and a picker reopened from one of
    // them closed onto the bare ground, frozen, with nothing to press.
    if (this.phase === 'START') { this.hud.showCover(); return; }
    // Opened from an end card, which the picker put away to make room for
    // itself. Backing out has to put it back: the innings is over, so there is
    // nothing under the picker but the ground, holding the score it finished on
    // and refusing every key because the phase says the innings is done.
    if (this.phase === 'INNINGS_END') {
      this.hud.showResult(this.surviving);
      // The card's own music again, in place of the cover's that the picker
      // brought with it. `modes` hands one to the other on the way in and this
      // is the same handover run backwards.
      this.audio.music('result');
      return;
    }
    if (this.phase !== 'PAUSED') return;
    // Back to the card, and back to silence with it. `stop` is the one-shot
    // clips; the picker's own music is a track, and a track left wanted goes
    // on playing over a card whose whole point is that nothing is happening.
    this.audio.music(null); this.audio.stop();
    this.hud.pause(true);
  };
  /** Pick an innings. The mode is remembered, so Play Again replays the same one. */
  /**
   * The innings a board, a profile or My Stats means by its mode. Every way in
   * goes through this one: three had their own, which knew the Blast and the
   * Marathon and sent everything else to Survival, so a Super10 chase walked
   * out to a Test and the chase was let go at the first ball.
   */
  private inningsOf(mode: CareerMode): GameMode {
    return mode === 'marathon' ? 'MARATHON' : mode === 'survive' ? 'SURVIVE' : mode === 'super10' && SUPER10_OPEN ? 'SUPER10' : 'CLASSIC';
  }
  choose = (mode: GameMode) => {
    this.mode = mode;
    this.knockoutPicked = false;
    // The mode played last, where Choose a mode's rail opens next time.
    try { if (mode === 'CLASSIC' || mode === 'MARATHON' || mode === 'SURVIVE' || mode === 'SUPER10') localStorage.setItem(LAST_MODE_KEY, mode); } catch { /* Then it opens on the Blast. */ }
    this.walkOut();
  };
  /**
   * An innings chosen, by whichever way a player chose it: the picker, a link
   * that named the mode, or the tutorial's way out. The first one used to put
   * the old ground up first, to be swiped off the new one; the stadium is
   * nobody's news any more, so a player now walks straight out to bat.
   */
  /** Super Knockout from its home: a practice room against subs, the Blast's ball with one wicket. */
  private chooseKnockout = () => {
    this.hud.knockoutRules(false); this.hud.knockoutHome(null); this.hud.closeModes();
    this.mode = 'CLASSIC';
    this.knockoutPicked = true;
    try { localStorage.setItem(LAST_MODE_KEY, 'KNOCKOUT'); } catch { /* Then it opens on the Blast. */ }
    track('knockout-quick-match', 'Quick match in Super Knockout (practice room)');
    this.walkOut();
  };
  /** Super Knockout's home over Choose a mode, with its rules over it the first time a browser opens it. */
  private openKnockout = () => {
    this.showKnockoutHome();
    track('knockout-home', 'Opened Super Knockout');
    if (!rulesSeen()) { markRulesSeen(); this.hud.knockoutRules(true); }
    // The card's figures are the store's once matches with friends have counted: asked each time the home opens.
    const me = this.friendsOpen ? this.matchMe() : null;
    if (me && !this.knockoutStanding) void readKnockoutStanding(me.playerId).then(standing => { if (standing) { this.knockoutStanding = standing; if (this.hud.knockoutHomeOpen) this.showKnockoutHome(); } });
  };
  /** This player's Knockout record and places as the store last said; let go when a match pays, so the next look asks again. */
  private knockoutStanding: KnockoutStanding | null = null;
  /**
   * INVITE TO A MATCH on a profile: a match hosted with them asked into it, as INVITE on somebody around now does. Not
   * in the middle of an innings, where the profile may be up over the Leaderboard.
   */
  private inviteFromProfile(them: { handle: string; name: string }) {
    if (!['START', 'INNINGS_END'].includes(this.phase) || this.matchPlay || this.lobbyScreen?.open) {
      this.hud.notice(`Finish what you’re playing first, then invite ${them.name} from Play with friends.`);
      return;
    }
    track('knockout-invite-profile', 'Invited a player to a match from their profile');
    this.hud.closePlayer();
    this.knockoutBoard?.close(); this.knockoutBoard = null;
    this.hud.closeBoard(); this.hud.closeNotices(); this.hud.closeList();
    this.modes('KNOCKOUT');
    this.openKnockout();
    this.openFriends();
    void this.hostFriends(them.handle);
  }
  private showKnockoutHome() {
    const career = this.knockoutStanding?.career ?? null;
    this.hud.knockoutHome(readTally(), career && { weekPoints: career.weekPoints, bestPlace: career.bestPlace ?? 0, wins: career.wins, played: career.played }, this.friendsOpen);
  }
  /**
   * Super Knockout's leaderboard (K13), over its home: the ladders and this player's standing asked for as it opens.
   * Its key plays with friends.
   */
  private knockoutBoard: KnockoutBoard | null = null;
  private openKnockoutBoard = (from: 'home' | 'board' = 'home') => {
    if (!this.friendsOpen || this.knockoutBoard) return;
    const me = this.matchMe();
    track(`knockout-board-${from}`, 'Opened the Super Knockout leaderboard');
    const board = this.knockoutBoard = new KnockoutBoard(this.hud.viewport, me && { playerId: me.playerId, avatar: me.avatar }, {
      back: () => { this.knockoutBoard = null; },
      // Over the Leaderboard it is a look and nothing more: that board may be up in the middle of an innings.
      ...(from === 'home' ? { play: () => { this.knockoutBoard = null; this.openFriends(); } } : {}),
      open: (row, from) => { track('profile-open-knockout', 'A player’s profile opened off the Super Knockout leaderboard'); this.hud.openPlayer({ ...row, mode: 'classic', place: null, best: null }, from); },
      mine: () => { board.close(); this.knockoutBoard = null; if (from === 'home') this.hud.knockoutHome(null); this.showStats(); },
    });
    void Promise.all([readKnockoutBoards(), me ? readKnockoutStanding(me.playerId) : Promise.resolve(null)]).then(([boards, standing]) => {
      if (this.knockoutBoard !== board) return;
      if (standing) this.knockoutStanding = standing;
      board.fill(boards, standing);
    });
  };
  /* ── Super Knockout with friends (Figma Battle Royale page, sections 53 and 54) ─────────────────────── */

  /** Play with friends and the lobby, made the first time either is asked for. */
  private friendsScreen: FriendsScreen | null = null;
  private lobbyScreen: LobbyScreen | null = null;
  /** The match being waited for in the lobby, or batted. */
  private matchLink: MatchLink | null = null;
  /**
   * A match with friends being batted: its seed and seats, the balls bowled so
   * far by index, this player's balls as batted here (sent from wherever the
   * store's own card has got to, so one lost or turned away on the way is sent
   * again rather than leaving a gap nobody can fill), and when the room last
   * asked to have a sub bat for whom.
   */
  private matchPlay: {
    code: string; me: MatchMe; seed: number; seats: SeatSpec[]; you: number;
    deliveries: Delivery[]; balls: string[]; sending: boolean; sendAt: number; refused: string | null; sendFails: number;
    /** How each of this phone's balls was played, sent with it; and how the other players' were, as their phones told it, by handle and ball. */
    hows: string[]; told: Map<string, Map<number, BallHow>>;
    /** Balls this player has batted on this phone, sent or not, and whether one of them was the wicket. */
    batted: number; out: boolean;
    asked: Map<string, number>; beatAt: number; fresh: boolean; view: MatchView; logAt: number;
    /** Which match of the room this is; whether the room has news the screen has not been shown (held while a ball is live); and whether the store has been told it is over. */
    round: number; dirty: boolean; doneSent: boolean; leaving: boolean;
    /** The store's result for this match has been shown (`resultIn`). */
    paid?: boolean;
    /** Whether the bowler has ever waited at his mark for the room, for the checks. */
    held: boolean;
    /** Reactions already shown here, by the store's id for each. */
    reacted: Set<string>;
    /** Which ball of the match the one being bowled is, as it was bowled. */
    facing: number;
    /** Back in the room with the match still being played: kept under the room, to be watched from it. */
    parked: boolean;
    /**
     * In the room without ever batting this match on this phone (joined late, or the page was loaded again after going
     * back): the room is built from the store's cards to be watched from, with no seat of this phone's own (`spectate`).
     * `staged` once the ground has been put up for the first story.
     */
    onlooker?: boolean; staged?: boolean;
  } | null = null;
  /** Walking out of the lobby: the moment every phone counts to, by the store's clock. */
  private walkOutAt: { at: number; timer: number } | null = null;
  /** Matches anybody can play with friends in: off production, with a board, in a window that can keep a name. */
  private get friendsOpen() { return KNOCKOUT_OPEN && this.canRegister; }
  private matchMe(): MatchMe | null {
    const mine = readPlayer();
    return this.player && mine?.name ? { playerId: this.player, name: mine.name, avatar: mine.avatar } : null;
  }
  /** Who is around now, as the friends screen and the lobby list them: never this player. */
  private aroundNow(invited: readonly string[] = []): AroundPlayer[] {
    const mine = this.player ? handleOf(this.player) : '';
    return livePlayers().filter(p => p.handle !== mine).map(p => ({
      handle: p.handle, name: p.name, avatar: p.avatar, sent: invited.includes(p.handle),
      batting: p.state === 'batting' ? `Batting ${MODE_WORD_LIVE[p.mode ?? 'classic'] ?? 'an innings'}` : null,
    }));
  }
  /** PLAY WITH FRIENDS (1C): a name first, for a player who has none, then the friends screen, a code from a link joined straight away. */
  private openFriends = (code: string | null = null) => {
    if (!this.friendsOpen) return;
    if (!this.matchMe()) { this.afterProfile = () => this.openFriends(code); this.askProfile(true); return; }
    this.friendsScreen ??= new FriendsScreen(this.hud.viewport, {
      back: () => this.friendsScreen!.hide(),
      join: entered => void this.joinFriend(entered),
      host: () => void this.hostFriends(null),
      invite: handle => void this.hostFriends(handle),
    });
    this.friendsScreen.show(this.aroundNow());
    void this.bannerMatchInvite();
    track('knockout-friends', 'Opened Play with friends');
    void refreshLive(true).then(() => { if (this.friendsScreen?.open) this.friendsScreen.around(this.aroundNow()); });
    if (code) void this.joinFriend(code);
  };
  private async joinFriend(code: string) {
    const me = this.matchMe(), screen = this.friendsScreen;
    if (!me || !screen) return;
    screen.busy(true);
    // Joining twice is joining once, so a join the network lost is simply asked again.
    let answer = await joinMatch(code, me);
    for (let tries = 1; !answer.ok && answer.retry && tries < 3; tries++) answer = await joinMatch(code, me);
    screen.busy(false);
    if (!answer.ok || !answer.match) {
      track('knockout-join-refused', 'A code that was not a match');
      return screen.error(answer.status === 404 ? `No match with code ${code}. Check it with your friend.` : answer.reason ?? 'That did not work. Try again.');
    }
    track('knockout-joined', 'Joined a match with friends');
    this.enterLobby(answer.match);
  }
  /** HOST A MATCH, or INVITE on somebody around now, which hosts one and asks them in. */
  private async hostFriends(invite: string | null) {
    const me = this.matchMe(), screen = this.friendsScreen;
    if (!me || !screen) return;
    screen.busy(true);
    const answer = await hostMatch(me);
    screen.busy(false);
    if (!answer.ok || !answer.match) { this.hud.notice(answer.reason ?? 'The match could not be made. Try again.'); return; }
    track('knockout-hosted', 'Hosted a match with friends');
    this.enterLobby(answer.match);
    if (invite) void this.inviteFriend(invite);
  }
  private enterLobby(match: MatchView) {
    this.friendsScreen?.hide();
    this.matchLink?.stop();
    keepMatch(match.code);
    this.lobbyScreen ??= new LobbyScreen(this.hud.viewport, {
      back: () => void this.leaveLobby(),
      share: () => void this.shareMatch(),
      copy: () => { const code = this.matchLink?.code; if (code) void navigator.clipboard?.writeText(code).then(() => this.hud.notice('Code copied'), () => undefined); },
      invite: handle => void this.inviteFriend(handle),
      start: () => void this.startFriends(),
      ready: on => { const me = this.matchMe(), link = this.matchLink; if (me && link) void readyMatch(link.code, me, on).then(answer => link.take(answer)); },
      nudge: handle => {
        const me = this.matchMe(), link = this.matchLink;
        if (!me || !link) return;
        track('knockout-nudge', 'The host nudged somebody not ready');
        void nudgeInMatch(link.code, me, handle).then(answer => link.take(answer));
      },
      remove: handle => {
        const me = this.matchMe(), link = this.matchLink;
        if (!me || !link) return;
        track('knockout-removed', 'The host took somebody out of the match');
        void removeFromMatch(link.code, me, handle).then(answer => { if (!answer.ok) this.hud.notice(answer.reason ?? 'They could not be taken out. Try again.'); link.take(answer); });
      },
      watchSeat: handle => this.watchFromRoom(handle, null),
      watchRing: id => this.watchFromRoom(null, id),
      board: () => { if (this.knockout && this.matchPlay?.parked) { this.mark('knockout-leaderboard-room', 'The leaderboard opened from the room'); this.hud.knockoutResults(this.resultsView(), undefined, () => undefined); } },
      lastBoard: () => {
        const results = this.lastResults();
        if (results) { this.mark('knockout-last-match', 'The last match’s results opened from the room'); this.hud.knockoutResults(results, undefined, () => undefined); }
      },
    });
    this.matchLink = new MatchLink(match.code, view => this.lobbyNews(view), reason => this.matchGone(reason));
    this.matchLink.take({ ok: true, match });
    this.matchLink.start();
    void refreshLive(true).then(() => { const view = this.matchLink?.match; if (view && view.state === 'lobby') this.lobbyNews(view); });
  }
  /** The lobby as the store says it stands, or the walk-out counted to the start every phone was given. */
  private lobbyNews(match: MatchView) {
    // An answer that throws on the way into the room is caught and said (`?matchlog=1`), never left to stop the match unseen.
    if (this.matchPlay) {
      try { this.matchNews(match); } catch (error) { this.frameFailed(error); }
      // Kept under the room (section 57), the match moves on there and the room is drawn over it, unless somebody is being
      // watched from it; `matchNews` lets it go once it is over.
      if (this.matchPlay && (!this.matchPlay.parked || this.room?.watching != null || this.room?.ending)) return;
    }
    const me = this.matchMe(), lobby = this.lobbyScreen;
    if (!me || !lobby) return;
    const mine = handleOf(me.playerId);
    const self = match.members.find(m => m.handle === mine);
    if (!self || self.left) return this.matchGone('You are no longer in this match.');
    // Seated in the match being played and not back from it: the walk-out. Anybody else is in the room, where those
    // batting are tagged PLAYING and the next match waits for them.
    if (match.state === 'live' && self.playing) {
      if (!this.walkOutAt && match.startAt) {
        this.walkOutAt = { at: match.startAt, timer: 0 };
        const tick = () => {
          if (!this.walkOutAt || !this.matchLink) return;
          const left = this.walkOutAt.at - this.matchLink.serverNow();
          if (left <= 0) { this.walkOutAt = null; lobby.walkOut(null); this.beginMatch(this.matchLink.match!); return; }
          lobby.walkOut(Math.ceil(left / 1000));
          this.walkOutAt.timer = window.setTimeout(tick, 100);
        };
        tick();
      }
      return;
    }
    const live = match.state === 'live';
    // Still here: a phone with the room on screen says so every few seconds, so one that has gone quiet (a closed tab, a
    // phone put down) is shown as away and not waited for. The poll alone is a read, which tells the store nothing.
    if (!live && performance.now() - this.lobbyBeatAt > LOBBY_BEAT_MS && !document.hidden) {
      this.lobbyBeatAt = performance.now();
      const link = this.matchLink;
      void beatInMatch(match.code, me).then(answer => { if (link === this.matchLink && answer.ok) link?.take(answer); });
    }
    // Nobody still batting it: the room is asked back to its lobby (the store decides), a few seconds apart.
    if (live && match.busy === 0 && performance.now() - this.settleAsked > 3000) {
      this.settleAsked = performance.now();
      const link = this.matchLink;
      void settleMatch(match.code, me).then(answer => { if (link === this.matchLink) link?.take(answer); });
    }
    // A match being played that this phone never batted (joined the room late, or loaded again): the room is built from
    // the store's cards, so those still batting can be watched from here as from any phone that was in it.
    if (live && !this.matchPlay && match.busy > 0) this.spectate(match);
    const members = match.members.filter(m => !m.left);
    // A match this phone batted in and kept under the room: who is still batting it, their scores, and who can be watched.
    const play = this.matchPlay?.parked ? this.matchPlay : null, room = play && this.knockout && !this.knockout.done ? this.knockout : null;
    const seatOf = (handle: string) => room?.seats.find(seat => seat.handle === handle) ?? null;
    const still = (seat: Seat | null) => !!seat && seat.place === null && !seat.out;
    const you = room?.you ?? null;
    const view: LobbyView = {
      code: match.code, hosting: match.host === mine, hostName: match.members.find(m => m.host)?.name ?? 'the host',
      ready: !!self.ready, live, playing: members.filter(m => m.playing).length, now: match.now, nudged: self.nudged ?? 0,
      seats: members.map(m => {
        const seat = seatOf(m.handle), own = m.handle === mine, batting = still(seat) && !(own && play?.out);
        return {
          handle: m.handle, name: m.name, avatar: m.avatar, host: m.host, ready: m.ready, you: own, joined: m.joined, away: !own && !!m.away,
          playing: m.playing || batting, score: batting ? `${seat!.runs}*` : undefined, watch: batting && !own,
          // (Watching a match this phone is not batting, their own seat still going is a sub's.)
          out: seat && !batting ? (seat.place !== null ? `Out · ${ordinal(seat.place).toLowerCase()}` : own && play?.onlooker && still(seat) ? 'A sub is batting' : 'Out') : undefined,
        };
      }),
      around: this.aroundNow(match.invited),
      match: room && you ? {
        heading: room.final ? 'MATCH ON · THE FINAL' : `MATCH ON · OVER ${Math.min(KNOCKOUT.cuts.length + 1, Math.floor(room.roomBalls / KNOCKOUT.ballsPerOver) + 1)}`,
        line: `${room.alive.length} still in · tap a face to watch`,
        rings: this.ringsOf(),
      } : null,
      last: !live ? this.lastOf(match) : null,
      worth: live ? null : { first: match.worth?.[0] ?? 0, from: match.pointsFrom ?? 3 },
    };
    lobby.render(view);
  }
  private lobbyBeatAt = -Infinity;
  /** The match that just ended in the room this phone is in, as this phone had it: who won it, and its Results for the room's LEADERBOARD. */
  private lastMatch: { code: string; title: string; line: string; face: number; results: ResultsView } | null = null;
  /** The store's result for the match before the one the room is waiting to start, if it has one. */
  private storedLast(match: MatchView | null | undefined) {
    return match?.result && match.state === 'lobby' && match.result.round === match.round - 1 ? match.result : null;
  }
  /**
   * The lobby's card for the match before: off the store's result, which every phone in the room has, whoever asked the
   * room back to its lobby first; this phone's own memory of it only where the store has none. The card used to go by
   * the phone's memory alone, and was missing on any phone another had beaten back to the lobby.
   */
  private lastOf(match: MatchView): { title: string; line: string; face: number } | null {
    const stored = this.storedLast(match), me = this.matchMe();
    if (stored && me) return lastCard(stored, handleOf(me.playerId));
    return this.lastMatch?.code === match.code ? { title: this.lastMatch.title, line: this.lastMatch.line, face: this.lastMatch.face } : null;
  }
  private lastResults(): ResultsView | null {
    const match = this.matchLink?.match, stored = this.storedLast(match), me = this.matchMe();
    if (stored && me && match) return resultsOf(stored, handleOf(me.playerId), match.code, 'BACK TO ROOM');
    return this.lastMatch?.results ?? null;
  }
  /** The match a phone could not make a room to watch from, by code and round: not tried again each answer. */
  private spectated = '';
  /**
   * Watching from the room on a phone that never batted the match (section 57's last case): somebody who joined by the
   * code while it was on, or who loaded the page again after going back. The room is built here as every phone in the
   * match builds it, off the seed, the seats and the cards the store holds, with no seat of this phone's own
   * (`you: -1`, the room's ghost), and kept under the room's screen as a match gone back from is (`parked`): MATCH ON,
   * the scores, the rings and WATCH. Nothing on the ground is touched until a story is opened (`stageOnlooker`).
   */
  private spectate(match: MatchView) {
    const me = this.matchMe(), key = `${match.code}:${match.round}`;
    if (!me || this.matchPlay || this.spectated === key || !match.seats.length || !['START', 'INNINGS_END'].includes(this.phase) || this.walkOutAt) return;
    this.spectated = key;
    const seats: SeatSpec[] = match.seats.map(handle => {
      const m = match.members.find(one => one.handle === handle);
      return { name: m?.name ?? 'Player', face: m?.avatar ?? 0, sub: false, handle };
    });
    this.matchPlay = { code: match.code, me, seed: match.seed, seats, you: -1, deliveries: [], balls: [], hows: [], told: new Map(), sending: false, sendAt: 0, refused: null, sendFails: 0,
      batted: 0, out: true, asked: new Map(), beatAt: performance.now(), fresh: false, view: match, logAt: 0, held: false, round: match.round, dirty: false, doneSent: false, leaving: false,
      reacted: new Set(), facing: 0, parked: true, onlooker: true };
    this.seed = match.seed;
    this.knockout = new KnockoutRoom(match.seed, { seats, you: -1 });
    this.generator = new DeliveryGenerator(new SeededRandom(match.seed), matchPlan(match.seed));
    this.room = { nextAt: Infinity, watching: null, ball: null };
    this.hearHows(match);
    this.knockout.advance(this.matchSource, this.matchPaced);
    // Already won on the balls the store holds (it is about to say so): nothing to watch.
    if (this.knockout.done) { this.matchPlay = null; this.knockout = null; this.room = null; return; }
    document.body.classList.add('ko-parked');
    track('knockout-spectate', 'A match watched from the room by a phone that was not batting it');
  }
  /**
   * The ground put up for an onlooker's first story: what walking out does for a player, with no innings begun. The
   * room's screens go, the canopy is lit and the batter dressed, and the game stands as it does after an innings, so
   * the stories play over it and ✕ is the room.
   */
  private stageOnlooker() {
    const play = this.matchPlay;
    if (!play?.onlooker || play.staged) return;
    play.staged = true;
    this.hud.closeNotices(); this.hud.closeChaseEnd(); this.verdict?.close();
    this.friendsScreen?.hide();
    this.hud.knockoutRules(false); this.hud.knockoutHome(null); this.hud.closeModes();
    this.mode = 'CLASSIC'; this.knockoutPicked = true; this.lesson = -1;
    this.audio.stop(); this.audio.music(null); this.audio.unlock();
    this.score = new ScoreManager(this.limits); this.confidence = new Confidence(); this.health = new Health();
    this.marathon = null; this.ending = null;
    this.koCut = null; this.held = null; this.heldBall = -1; this.hud.knockoutHeld(null); this.scene.floodlights(null);
    this.hud.knockoutTrack(null); this.hud.knockoutEnd(null); this.hud.knockoutFreeHit(null, true);
    this.delivery = null; this.attempt = null; this.outcome = null; this.primed = null;
    this.input.reset(); this.scene.reset();
    const look = this.myLook(); this.scene.dressBatter(look.outfit, look.bat, look.guard, null);
    this.scene.whites(false);
    this.light(blastLights());
    this.scene.prewarm();
    this.told = { swing: false }; this.bannerUntil = 0; this.keeperHeld = 0; this.hud.closeIntro(); this.hud.closeWeekLate();
    this.scene.overcast(false, true); this.hud.levelBanner(null);
    this.hud.start(false, false);
    document.body.classList.remove('s10-solid');
    this.hand();
    this.s10 = Game.freshField();
    this.scene.arenaMood('calm');
    this.fieldUi.show(false, this.scene.mirrored, this.scene.facing);
    this.nearing = null; this.hud.nearing(null, null);
    this.hud.score(this.score); this.showConfidence();
    this.setPhase('INNINGS_END');
  }
  /**
   * BACK TO ROOM with the match still being played (section 57): the match is kept as it stands under the room, moving on
   * as the store's balls arrive, so everybody still batting can be watched from it. The end screen waits out of sight.
   */
  private park(match: MatchView) {
    const play = this.matchPlay;
    if (!play) return;
    play.parked = true;
    this.hud.knockoutWaiting(null); this.hud.knockoutResults(null);
    this.audio.music(null);
    track('knockout-back-to-room', 'Back to the room from a match with friends');
    this.enterLobby(match);
    this.showMatchRoom();
  }
  /** The room, over a match kept under it. */
  private showMatchRoom() {
    document.body.classList.add('ko-parked');
    const view = this.matchLink?.match;
    if (view) this.lobbyNews(view);
  }
  /** A face with the story ring, tapped in the room: that player's game as a story, and ✕ is the room. */
  private watchFromRoom(handle: string | null, id: number | null) {
    const play = this.matchPlay, room = this.knockout, on = this.room;
    if (!play?.parked || !room || !on || room.done || on.ending) return;
    const seat = handle ? room.seats.find(one => one.handle === handle) : id !== null ? room.seats[id] : null;
    if (!this.batting().length) return;
    this.stageOnlooker();
    this.lobbyScreen?.hide();
    this.hud.knockoutResults(null);
    document.body.classList.remove('ko-parked');
    this.watch(seat ? seat.id : null);
    if (on.watching === null) { this.showMatchRoom(); return; }
    track('knockout-watch-room', 'Watched somebody’s game from the room');
  }
  /** A match kept under the room, let go: it is over, or the room has moved on, or the player has left the room. */
  private dropParked() {
    if (!this.matchPlay?.parked) return;
    this.hud.knockoutWatch(null, this.watchKeys);
    this.leaveMatchScreens();
  }
  private settleAsked = 0;
  private async inviteFriend(handle: string) {
    const me = this.matchMe(), link = this.matchLink;
    if (!me || !link) return;
    const answer = await inviteToMatch(link.code, me, handle);
    if (!answer.ok) { this.hud.notice(answer.reason ?? 'The invite did not go. Try again.'); return; }
    track('knockout-invite-sent', 'Invited somebody around into a match');
    link.take(answer);
  }
  private async startFriends() {
    const me = this.matchMe(), link = this.matchLink;
    if (!me || !link) return;
    const answer = await startMatch(link.code, me);
    if (!answer.ok) { this.hud.notice(answer.reason ?? 'The match could not start. Try again.'); return; }
    track('knockout-match-started', 'Started a match with friends');
    link.take(answer);
  }
  /** INVITE, or the share key: the phone's own share sheet with the match's link, or the link copied. */
  private async shareMatch() {
    const code = this.matchLink?.code;
    if (!code) return;
    const url = new URL(location.href);
    url.search = ''; url.hash = ''; url.searchParams.set(MATCH_PARAM, code);
    const text = `Bat with me in Super Knockout. Code ${code}`;
    track('knockout-share', 'Shared a match with friends');
    try {
      if (navigator.share) { await navigator.share({ title: 'Super Knockout', text, url: url.toString() }); return; }
    } catch { /* Turned down, or no sheet: copied instead. */ }
    try { await navigator.clipboard.writeText(`${text} ${url}`); this.hud.notice('Link copied'); } catch { this.hud.notice(`Code ${code}`); }
  }
  private async leaveLobby() {
    const me = this.matchMe(), link = this.matchLink;
    this.dropParked();
    this.closeLobby();
    this.friendsScreen?.show(this.aroundNow());
    if (me && link) await leaveMatch(link.code, me);
  }
  private closeLobby() {
    this.matchLink?.stop(); this.matchLink = null; keepMatch(null);
    if (this.walkOutAt) { window.clearTimeout(this.walkOutAt.timer); this.walkOutAt = null; }
    this.lastMatch = null; this.spectated = '';
    this.lobbyScreen?.hide(); this.lobbyScreen?.forget();
  }
  /** A match that has closed, or started without this player: said once, and back to Play with friends. */
  private matchGone(reason: string) {
    if (this.matchPlay && !this.matchPlay.parked) return;
    this.dropParked();
    this.closeLobby();
    this.hud.notice(reason);
    if (this.friendsOpen && this.matchMe()) this.friendsScreen?.show(this.aroundNow());
  }
  /**
   * The walk-out (3B, 3C): the lobby goes and the match is batted, every phone
   * on the same seed and the same seats, the empty seats subs.
   */
  private beginMatch(match: MatchView) {
    const me = this.matchMe();
    if (!me) return;
    const mine = handleOf(me.playerId);
    const seats: SeatSpec[] = match.seats.map(handle => {
      const m = match.members.find(one => one.handle === handle);
      return { name: m?.name ?? 'Player', face: m?.avatar ?? 0, sub: false, handle };
    });
    this.lobbyScreen?.hide(); this.friendsScreen?.hide();
    this.hud.knockoutRules(false); this.hud.knockoutHome(null); this.hud.closeModes();
    this.matchPlay = { code: match.code, me, seed: match.seed, seats, you: match.seats.indexOf(mine), deliveries: [], balls: [], hows: [], told: new Map(), sending: false, sendAt: 0, refused: null, sendFails: 0,
      batted: 0, out: false, asked: new Map(), beatAt: 0, fresh: true, view: match, logAt: 0, held: false, round: match.round, dirty: false, doneSent: false, leaving: false, reacted: new Set(), facing: 0, parked: false };
    this.lastMatch = null;
    document.body.classList.remove('ko-parked');
    this.mode = 'CLASSIC';
    this.knockoutPicked = true;
    track('knockout-match-walkout', 'Walked out in a match with friends');
    this.walkOut();
  }
  /**
   * The match and its room let go, for somewhere else in the game: walked out
   * of while still to bat is running away (5A), and a sub bats the seat; done
   * batting, the seat in the room simply empties.
   */
  private endMatch(ranAway: boolean) {
    const play = this.matchPlay;
    if (!play) return;
    this.matchPlay = null;
    this.hud.knockoutWaiting(null);
    if (ranAway) track('knockout-ran-away', 'Left a match with friends');
    void leaveMatch(play.code, play.me);
    this.closeLobby();
  }
  /** Whether this player's batting in the match is done: out, knocked out, or the match over. */
  private get matchDone() {
    const room = this.knockout;
    return !!this.matchPlay && (!room || room.finished || room.you.out || room.you.place !== null || this.matchPlay.out);
  }
  /** The match's screens put away, the game left on Choose a mode under whatever comes next (the room, or Play with friends). */
  private leaveMatchScreens() {
    // The match over, the room keeps who won it and its Results, for one card and its LEADERBOARD until the next begins.
    const play = this.matchPlay, room = this.knockout;
    if (play && room?.done && room.winner) {
      const won = room.winner === room.you, place = room.you.place ?? room.seats.length;
      this.lastMatch = { code: play.code, face: room.winner.face, results: this.resultsView(),
        title: won ? 'YOU WON IT' : `${room.winner.name.toUpperCase()} WON IT`,
        line: `${room.winner.runs} off ${room.winner.balls} · ${won ? 'the room was yours' : play.onlooker ? 'you sat this one out' : `you were ${ordinal(place).toLowerCase()}`}` };
    }
    document.body.classList.remove('ko-parked');
    this.matchPlay = null;
    this.knockout = null; this.room = null;
    this.hud.knockoutWaiting(null); this.hud.knockoutResults(null); this.hud.knockoutEnd(null); this.hud.knockoutTrack(null); this.hud.knockout(null);
    this.hud.knockoutWatched(null);
    this.audio.music(null);
    this.modes(); this.openKnockout();
  }
  /**
   * BACK TO ROOM: batting done (out, knocked out, or the match over), the
   * player goes back to the room under the same code. Everybody still batting
   * is tagged PLAYING there, and the host starts the next match once nobody
   * is. Any ball of theirs the store has not got yet goes first.
   */
  private backToRoom = async () => {
    const play = this.matchPlay;
    if (!play || play.leaving) return;
    // Already back, the match kept under the room: the room again.
    if (play.parked) { this.hud.knockoutResults(null); this.showMatchRoom(); return; }
    play.leaving = true;
    this.hud.knockoutWaiting('BACK TO THE ROOM…');
    for (let tries = 0, refused = 0; tries < 6 && refused < 2 && this.matchPlay === play && this.storedCard(play).length < play.balls.length; tries++) {
      const next = this.storedCard(play).length;
      if (play.balls[next] === undefined) break;
      const sent = await ballInMatch(play.code, play.me, next, play.balls[next], play.round, play.hows[next]);
      if (sent.ok && sent.match) { play.view = sent.match; continue; }
      // Turned away twice, it is not going to land (the room has moved on to its next match, a sub has the ball): the way
      // back is not held up for it. A send lost on the way is tried again.
      if (!sent.retry) refused++;
      await new Promise(done => window.setTimeout(done, 400));
    }
    const answer = await backToRoom(play.code, play.me);
    if (this.matchPlay !== play) return;
    play.leaving = false;
    if (!answer.ok || !answer.match) { this.hud.notice(answer.reason ?? 'The room could not be reached. Try again.'); this.matchWaitLine(); return; }
    // Still being played, and this phone has it (its end screen and rings): kept under the room to be watched from it.
    if (this.knockout && !this.knockout.done && this.room && !this.room.ending && answer.match.round === play.round && answer.match.state === 'live') { this.park(answer.match); return; }
    track('knockout-back-to-room', 'Back to the room from a match with friends');
    this.toRoom(answer.match);
  };
  /** The room's screen, over Choose a mode: from a match this phone was batting, or was left behind by. */
  private toRoom(match: MatchView) {
    this.leaveMatchScreens();
    this.enterLobby(match);
  }
  /** What a seat did with a ball, from the match as the store last said: a real player's card, a sub where they were away, nothing yet. */
  private matchSource = (seat: Seat, ball: number): SeatBall => {
    const play = this.matchPlay;
    if (!play || seat.sub || !seat.handle) return 'sub';
    const card = play.view.members.find(m => m.handle === seat.handle)?.card ?? '';
    return seatBallOf(card[ball]);
  };
  /**
   * A ball of the match, by index, off the match's own bowler: the same list on
   * every phone, drawn as far as it is asked for. This player is bowled ball
   * `batted` from it, and the room bats every seat's ball by the same index, so
   * a phone the store has moved on (a sub batted its over while it was away)
   * still has every ball in between. Drawn only as each ball was bowled here,
   * those were missing and the room stood at the first of them for good.
   */
  private matchDelivery = (ball: number): Delivery | null => {
    const play = this.matchPlay;
    if (!play || ball < 0 || ball >= KNOCKOUT.maxBalls) return null;
    while (play.deliveries.length <= ball) play.deliveries.push(this.generator.next(0));
    return play.deliveries[ball];
  };
  /**
   * The balls the room may bat a sub on: those this phone has reached, so the
   * subs keep pace with the player ball by ball as they do in a practice room,
   * or every ball once the player is done batting. A player's own balls never
   * wait on it; and since `batted` catches up with the store's card, a phone
   * moved on by a sub has every ball before where it stands.
   */
  private matchPaced = (ball: number): Delivery | null => {
    const play = this.matchPlay, room = this.knockout;
    if (!play || !room) return null;
    const batting = room.you.place === null && !room.you.out && !play.out;
    return batting && ball >= play.batted ? null : this.matchDelivery(ball);
  };
  /** The ball this player is bowled next in a match, released when the run-up says. */
  private matchBowled(release: number): Delivery {
    const play = this.matchPlay!;
    play.facing = play.batted;
    const ball = this.matchDelivery(Math.min(play.batted, KNOCKOUT.maxBalls - 1))!;
    return { ...ball, releaseTimeMs: release, idealContactTimeMs: release + ball.durationMs };
  }
  /**
   * How the other players' latest balls were played, kept as their phones tell it (the store's answers carry each
   * player's last few): read once each against the ball's own figure on their card, for the stories (`watchStored`).
   */
  private hearHows(match: MatchView) {
    const play = this.matchPlay;
    if (!play || match.round !== play.round) return;
    const mine = handleOf(play.me.playerId);
    for (const member of match.members) {
      if (!member.hows || member.handle === mine) continue;
      let told = play.told.get(member.handle);
      member.hows.list.forEach((raw, i) => {
        const at = member.hows!.from + i;
        if (!raw || told?.has(at)) return;
        const how = readHow(raw, member.card[at]);
        if (how) { if (!told) play.told.set(member.handle, told = new Map()); told.set(at, how); }
      });
    }
  }
  /** The room moved on as far as the balls that have arrived allow, its news shown as a practice room's is. */
  private matchStep() {
    const room = this.knockout;
    if (!room || !this.matchPlay) return;
    const before = room.seats.reduce((n, seat) => n + seat.played, 0);
    const news = room.advance(this.matchSource, this.matchPaced);
    const moved = room.seats.reduce((n, seat) => n + seat.played, 0) !== before;
    if (!news.length && !moved && !this.matchPlay.fresh) { this.matchWaitLine(); return; }
    this.matchPlay.fresh = false;
    // Knocked out, the room is the end screen's rings (and a watched seat's story): they keep up with every ball, not only a cut.
    if (this.room) {
      this.settleOut(); this.hud.knockoutRings(this.ringsOf());
      if (!room.done) this.hud.knockoutStandings(() => this.resultsView());
      for (const one of news) this.roomNews(one, false);
      return;
    }
    this.knockoutNews(news);
    this.matchWaitLine();
    // Settled with the player between balls (the final won as the other's wicket arrives): the innings ends there.
    if (room.finished && this.phase === 'READY') this.end();
  }
  /** Every answer from the store while the match is batted: the room moved on, and anybody quiet that it waits on handed to a sub. */
  private matchNews(match: MatchView) {
    const play = this.matchPlay, room = this.knockout, me = play?.me;
    if (!play || !room || !me) return;
    // The room has moved on from the match this phone was batting (it went back to its lobby, or the next match has begun):
    // nothing of the new round is this match's. Left on its own screens until the next match is this player's to walk out
    // to, which takes the phone to the room for the count.
    this.hearHows(match);
    if (match.round !== play.round) {
      // Kept under the room: let go, unless its end is being watched (MATCH OVER and the Results, whose key is the room).
      if (play.parked) { if (this.room?.watching == null && !this.room?.ending && !this.hud.knockoutResultsOpen) this.dropParked(); return; }
      const self = match.members.find(m => m.handle === handleOf(me.playerId));
      if (match.state === 'live' && self?.playing) { this.hud.notice('The next match is starting'); this.toRoom(match); }
      return;
    }
    play.view = match;
    this.tellWatching();
    // The store has worked the match's result out: what it paid goes on the end screen and under the Results, once.
    if (match.result && match.result.round === play.round && !play.paid) { play.paid = true; this.resultIn(match.result); }
    const mine = match.members.find(m => m.handle === handleOf(me.playerId));
    // The store went on ahead of this phone (a sub batted for it while it was away): what is batted here catches up.
    if (mine && mine.card.length > play.batted) play.batted = mine.card.length;
    // With a ball live nothing of the room is worked out or redrawn: it waits for the ball to be dead (`matchFrame`), so a
    // friend's ball landing mid-flight never costs this player a frame.
    if (MATCH_BALL_LIVE.includes(this.phase)) { play.dirty = true; return; }
    play.dirty = false;
    this.matchStep();
    this.showReactions(match);
    // Who is watching this player bat, under their scoreboard between balls; gone once their batting is.
    const watched = this.matchDone ? null : match.watching?.find(one => one.seat === play.you) ?? null;
    this.hud.knockoutWatched(watched && { n: watched.n, faces: watched.faces });
    // The match is over, somebody having won it (not this player's part of it alone, which leaves the rest batting): the
    // store is told once, so the room knows nobody is still batting it.
    if (room.done && !play.doneSent) {
      play.doneSent = true;
      void doneMatch(play.code, me, play.round).then(answer => {
        if (this.matchPlay !== play) return;
        if (!answer.ok) { if (answer.retry) play.doneSent = false; return; }
        this.matchLink?.take(answer);
        // The store plays the room back itself and says over only when it comes to the same end: said again in a while if
        // it had not (a ball of somebody's still on its way to it).
        if (answer.match && answer.match.round === play.round && !answer.match.over) window.setTimeout(() => { if (this.matchPlay === play) play.doneSent = false; }, 4000);
      });
    }
    // Over while this player sat in the room: nothing is played over the room. The match is let go, and the room says who won.
    if (play.parked && room.done && this.room?.watching == null && !this.hud.knockoutResultsOpen) { this.dropParked(); return; }
    const over = Math.floor(room.roomBalls / KNOCKOUT.ballsPerOver), now = performance.now();
    for (const seat of room.waitingOn()) {
      if (seat === room.you || !seat.handle) continue;
      const member = match.members.find(m => m.handle === seat.handle);
      const key = `${seat.handle}:${over}`;
      // Gone quiet, or still checking in with no ball for a minute (a page whose game stopped): the store decides by its own
      // clock, so an ask it turns down is asked again a little later rather than never.
      if (!member || now - (play.asked.get(key) ?? -Infinity) < MATCH_REASK_MS) continue;
      if (!member.left && member.quiet < AWAY_MS + 1000 && (member.idle ?? 0) < STALL_MS + 1000) continue;
      play.asked.set(key, now);
      void awayInMatch(play.code, me, seat.handle, over).then(answer => this.matchLink?.take(answer));
    }
  }
  /** Each frame of a match: this player's balls sent in order, and a check-in every few seconds while they bat or wait. */
  private matchFrame() {
    const play = this.matchPlay, room = this.knockout;
    if (!play || !room) return;
    const now = performance.now();
    // The match is always kept fresh while it is batted, whatever let its link go.
    if (!this.matchLink) {
      this.matchLink = new MatchLink(play.code, view => this.lobbyNews(view), reason => this.matchGone(reason));
      this.matchLink.take({ ok: true, match: play.view });
      this.matchLink.start();
    }
    // The next ball the store does not have yet, sent from where its card has got to: a ball lost on the way, or
    // turned away, is sent again from there, a little later each time it fails (up to four seconds).
    const next = this.storedCard(play).length;
    if (!play.sending && now >= play.sendAt && next < Math.min(play.balls.length, KNOCKOUT.maxBalls) && play.balls[next] !== undefined) {
      play.sending = true;
      void ballInMatch(play.code, play.me, next, play.balls[next], play.round, play.hows[next]).then(answer => {
        play.sending = false;
        if (answer.ok) { play.sendFails = 0; play.refused = null; }
        else {
          play.sendFails++;
          play.sendAt = performance.now() + Math.min(4000, 500 * play.sendFails);
          if (!answer.retry) { play.refused = `${next}: ${answer.reason ?? answer.status}`; trackOnce('knockout-ball-refused', `A ball turned away: ${answer.reason ?? answer.status}`); }
        }
        this.matchLink?.take(answer);
      });
    }
    const live = MATCH_BALL_LIVE.includes(this.phase);
    // What the store said while the ball was live, taken up now it is dead.
    if (play.dirty && !live) this.matchNews(play.view);
    // Still here: a check-in every few seconds for as long as this phone is in the match, never with a ball live, and
    // not while paused, so a pause is the same as dropping out.
    // (With a ball live only once it is well overdue: the store takes twenty seconds of silence for away, and a ball that
    // took that long, on a phone that stalled or a page starved of frames, had its batter's over handed to a sub. The
    // check-in is one small request; what it answers still waits for the dead ball.)
    if ((!live || now - play.beatAt > MATCH_BEAT_OVERDUE_MS) && this.phase !== 'PAUSED' && now - play.beatAt > MATCH_BEAT_MS) {
      play.beatAt = now;
      void beatInMatch(play.code, play.me).then(answer => this.matchLink?.take(answer));
    }
    this.matchLog();
  }
  /** This player's card as the store last said it. */
  private storedCard(play: NonNullable<Game['matchPlay']>): string {
    const mine = handleOf(play.me.playerId);
    return play.view.members.find(m => m.handle === mine)?.card ?? '';
  }
  /**
   * `?matchlog=1`: a line over the top of the screen saying where a match with
   * friends stands on this phone — its own balls batted and stored, every real
   * seat's card as the store last said, how long since it was heard from, and
   * the last error — so a match that stalls on a real phone says why.
   */
  private matchLog() {
    const play = this.matchPlay, room = this.knockout;
    if (!MATCH_LOG || !play || !room || performance.now() - play.logAt < 400) return;
    play.logAt = performance.now();
    let line = document.getElementById('match-log');
    if (!line) {
      line = document.createElement('pre');
      line.id = 'match-log';
      line.style.cssText = 'position:fixed;left:4px;right:4px;top:calc(env(safe-area-inset-top,0px) + 2px);z-index:99999;margin:0;padding:4px 6px;'
        + 'background:#000c;color:#9f9;font:10px/1.3 ui-monospace,monospace;white-space:pre-wrap;pointer-events:none;border-radius:4px';
      document.body.append(line);
    }
    const heard = this.matchLink ? Math.round((Date.now() - this.matchLink.heardAt) / 100) / 10 : -1;
    // The picture's pace over the last couple of seconds: frames a second, the slowest frame, and how much of a frame the game's own work took.
    const frames = this.frameStats, span = frames.reduce((sum, f) => sum + f[0], 0) || 1;
    const pace = frames.length ? `${Math.round(frames.length * 1000 / span)}fps worst ${Math.round(Math.max(...frames.map(f => f[0])))}ms work ${(frames.reduce((sum, f) => sum + f[1], 0) / frames.length).toFixed(1)}ms` : '';
    const seats = play.view.members.filter(m => m.seat !== null)
      .map(m => `${m.name.slice(0, 8)}:${m.card || '-'} q${Math.round(m.quiet / 1000)} i${Math.round((m.idle ?? 0) / 1000)}`).join(' | ');
    line.textContent = `${pace}\n${play.code} r${play.round} ${this.phase} batted ${play.batted} local ${play.balls.join('')} stored ${this.storedCard(play)} `
      + `sendFails ${play.sendFails}${play.refused ? ` refused@${play.refused}` : ''} hold ${this.matchHolding} room ${room.roomBalls} you ${room.you.played}`
      + `\nheard ${heard}s link ${this.matchLink ? 'on' : 'OFF'} wait ${room.waitingOn().map(s => `${s.name}:${s.played}`).join(',') || '-'}\n${seats}`
      + `${this.frameError ? `\nERROR ${this.frameError}` : ''}`;
  }
  /** The bowler waits at his mark (4A): this player's over is done, or they are out, and the room is still batting the over. */
  private get matchHolding() {
    const room = this.knockout;
    if (!this.matchPlay || !room || room.finished) return false;
    if (room.you.out || this.matchPlay.out) return true;
    // By this phone's own count: a ball still on its way to the store is a ball batted.
    const overEnd = (Math.floor(room.roomBalls / KNOCKOUT.ballsPerOver) + 1) * KNOCKOUT.ballsPerOver;
    return Math.max(room.you.played, this.matchPlay.batted) >= Math.min(overEnd, KNOCKOUT.maxBalls);
  }
  /** The pill while the room is waited on: who is still batting the over, and how far they have to go. */
  private matchWaitLine() {
    const room = this.knockout;
    // While somebody is being watched the pill is the watcher's (waiting for their next ball).
    if (this.room && this.room.watching !== null) return;
    // Out, the end screen is on its way or up: nothing is waited for at the crease.
    if (!room || !this.matchPlay || !this.matchHolding || this.matchPlay.out || room.you.out || this.room) { this.hud.knockoutWaiting(null); return; }
    const overEnd = Math.min(KNOCKOUT.maxBalls, (Math.floor(room.roomBalls / KNOCKOUT.ballsPerOver) + 1) * KNOCKOUT.ballsPerOver);
    this.matchPlay.held = true;
    const real = room.waitingOn().filter(seat => seat !== room.you && !seat.sub);
    if (this.matchPlay.leaving) return;
    // Subs bat as soon as their balls are bowled: only a friend is ever waited on by name.
    if (!real.length) { this.hud.knockoutWaiting('THE CUT IS COMING'); return; }
    const first = real[0], left = overEnd - first.played;
    const who = real.length > 1 ? `${first.name.toUpperCase()} AND ${real.length - 1} MORE` : first.name.toUpperCase();
    this.hud.knockoutWaiting(`WAITING FOR ${who} · ${left} ${left === 1 ? 'BALL' : 'BALLS'} TO GO`);
  }
  private walkOut = () => this.start();
  start = () => {
    // Whatever led here — ANSWER, AGAIN or WIN IT BACK on Notifications — the innings is not played under it.
    this.hud.closeNotices(); this.hud.closeChaseEnd(); this.verdict?.close();
    if (this.walking) { this.walking = null; this.scene.walkOn(null); this.hud.walkOn(null); this.hud.walkOnCard(null, true); }
    this.stopReplay(); this.endCatchCam(); this.replayLog = freshLog(); this.kept = null; this.replayQueued = null;
    if (this.chaseWon) { this.chaseWon = false; this.clearChase(); }
    // Who is batting, first: once, before the first innings there is.
    if (this.profileDue) {
      this.afterProfile = () => this.start();
      return this.askProfile(true);
    }
    // A restart is an innings walked out on, and reads as nothing else: it is
    // the only way here that is not the cover, the tutorial, or the card.
    if (!['START', 'INNINGS_END'].includes(this.phase) && this.lesson < 0 && !this.weekSwapping) { this.mark('innings-restart', 'Innings restarted'); this.markQuit(); }
    // A match with friends, and its key under the end screens (BACK TO ROOM): batting done, the way on is the room, where the
    // next match is started. A restart with batting still to do is running away (5A), and the way on is Play with friends.
    if (this.matchPlay && !this.matchPlay.fresh) {
      if (this.matchDone) { void this.backToRoom(); return; }
      this.endMatch(true);
      this.knockout = null; this.room = null;
      this.hud.knockoutEnd(null); this.hud.knockoutTrack(null); this.hud.knockout(null);
      this.modes(); this.openKnockout(); this.openFriends();
      return;
    }
    this.innings++;
    // An unlock still up as an innings begins (a friend's match counted down under it) never stands over the ball: what it had not got to waits in the room.
    if (this.unlock) { this.unlocksToRoom(this.unlock.left); this.unlock.close(); this.unlock = null; }
    this.quitMarked = false; this.fieldLooked = false;
    this.putRatingAway();
    this.inningsFrom = this.playedMs;
    this.spinPulls = freshTally(); this.hooks = freshTally();
    this.mark('innings-start', 'Innings started');
    if (this.innings > 1) this.mark('innings-replay', 'Innings replayed');
    this.lesson = -1;
    // Walking out takes the cover's music with it: an innings is played to the
    // bat and the crowd. The card's music is fetched now instead, so that the
    // card does not go up in silence waiting for a megabyte to arrive.
    this.audio.stop(); this.audio.music(null); this.audio.warm('result'); if (this.knockingOut) { this.audio.warm('knockout'); this.audio.warm('winner'); } this.audio.unlock();
    // And the crowd comes in with him: see `crowd.ts`.
    this.audio.crowd(this.test ? MURMUR.test : MURMUR.blast);
    this.score = new ScoreManager(this.limits); this.confidence = new Confidence(); this.health = new Health();
    this.sledger = new Sledger(); this.sledgeDue = false; this.lastSledge = 0; this.ending = null;
    this.playedFrom = 0; this.changed = null; this.felled = false;
    this.wasCritical = false; this.noticeDue = false;
    this.lastAfterBall = null; this.afterBallSince = Infinity; this.sweepsScored = 0;
    // Not on the live site: the same thirty balls again and again is an innings learnt by heart, not batted.
    const param = LIVE_SITE ? null : new URLSearchParams(location.search).get('seed');
    this.seed = param !== null && Number.isFinite(Number(param)) ? Number(param) >>> 0 : crypto.getRandomValues(new Uint32Array(1))[0];
    this.rng = new SeededRandom(this.seed);
    // A challenge from a profile: both innings bowled from the room, so the chaser faces the same balls.
    if (this.challenge.playing && this.challenge.room?.invite) { this.seed = roomSeed(this.challenge.room.code); this.rng = new SeededRandom(this.seed); }
    // A match with friends: everybody bowled from the match's seed. The strokes take their dice from a stream of their own, so the
    // balls are the same on every phone whatever anybody does with them.
    if (this.matchPlay) { this.seed = this.matchPlay.seed; this.rng = new SeededRandom((this.seed ^ 0x5eed5eed) >>> 0); }
    // The score at the other end is drawn first, off the innings seed, so that
    // the same seed always walks out to the same scoreboard. Drawing it from the
    // clock would have made a share card a lie the moment it was reloaded.
    this.chasing = this.surviving ? teamScore(this.rng) : 0;
    // Who bats left-handed is the seed's too, drawn apart from the bowling.
    // `?settled=1` walks every batter out settled with a full meter, for trying
    // the special strokes without batting six overs to earn each one.
    this.marathon = this.marathoning
      ? new MarathonInnings(leftHandersOf(this.seed, location.search, readHand()), new URLSearchParams(location.search).get('settled') === '1')
      : null;
    if (this.marathon) this.health = this.marathon.current.health;
    this.knockout = this.matchPlay ? new KnockoutRoom(this.seed, { seats: this.matchPlay.seats, you: this.matchPlay.you })
      : this.knockingOut ? new KnockoutRoom(this.seed, { name: readPlayer()?.name || 'You', face: readPlayer()?.avatar ?? 0 }) : null;
    this.hud.knockout(this.knockout ? chipOf(this.knockout.standing()) : null);
    this.hud.knockoutFreeHit(null, true);
    this.koCut = null; this.held = null; this.heldBall = -1; this.hud.knockoutHeld(null); this.scene.floodlights(null);
    if (this.room) { this.room = null; this.hud.knockoutWatch(null, this.watchKeys); }
    this.hud.knockoutTrack(this.knockout ? trackOf(this.knockout) : null, this.knockout?.you.face);
    this.hud.knockoutEnd(null);
    this.ease = this.newcomerEase();
    // Which of the helped innings this is, so the dashboard can set the
    // newcomers who come back against the ones who do not.
    if (this.ease > 1) this.mark(`newcomer-${EASE.indexOf(this.ease) + 1}`, 'Innings batted with a newcomer\'s help');
    this.generator = new DeliveryGenerator(this.matchPlay ? new SeededRandom(this.seed) : this.rng, this.plan);
    this.applyNets();
    // `?cover=1`: the cover drive's ball every time, to play the stroke over
    // and over. Practice, so it counts for nothing; and not in a Rival Match.
    if (this.coverDrill && !this.challenge.playing) this.generator.drill('NORMAL', 'OFF');
    // `?straight=1`: the straight drive's ball every time, the same way.
    else if (this.straightDrill && !this.challenge.playing) this.generator.drill('NORMAL', 'MIDDLE');
    // `?supla=1` and `?pickup=1`: the flick's for six.
    else if (this.sixDrill) this.generator.drill(this.pickupSpin ? 'LEG_SPIN' : 'NORMAL', this.pickupSpin ? 'OUTSIDE_LEG' : 'LEG');
    else if (this.pullDrill) this.generator.drill('SHORT', 'MIDDLE');
    else if (this.cutDrill) this.generator.drill(this.crossAsked === 'shortcut' ? 'SHORT' : 'NORMAL', 'OUTSIDE_OFF');
    else if (this.squareDrill) this.generator.drill('NORMAL', 'OUTSIDE_OFF');
    else if (this.slogDrill) this.generator.drill('OFF_SPIN', 'MIDDLE');
    else if (this.scoopDrill) this.generator.drill('NORMAL', this.scoopDrill === 'SCOOP' ? 'MIDDLE' : 'OUTSIDE_OFF');
    this.delivery = null; this.attempt = null; this.outcome = null; this.elapsed = 0; this.primed = null;
    this.input.reset(); this.scene.reset();
    const look = this.myLook(); this.scene.dressBatter(look.outfit, look.bat, look.guard, this.super10 ? this.super10Kit() : null);
    this.scene.whites(this.test);
    // A Test by day; the Blast by the player's clock, or their own choice.
    this.light(this.test ? 'day' : blastLights());
    // Every shader the innings will want compiled now, not on its first ball (`GameScene.prewarm`).
    this.scene.prewarm();
    // Under a clear sky, with nothing yet told.
    this.told = { swing: false }; this.bannerUntil = 0; this.keeperHeld = 0; this.hud.closeIntro(); this.hud.closeWeekLate();
    this.scene.overcast(false, true); this.hud.levelBanner(null);
    this.hud.start(this.surviving, this.marathoning);
    document.body.classList.toggle('s10-solid', this.super10);
    this.hand();
    // Super10's field, and its captain at mid-off, put out before the first ball.
    this.s10 = Game.freshField();
    this.scene.arenaMood('calm');
    this.fieldUi.show(this.super10, this.scene.mirrored, this.scene.facing);
    if (this.super10) this.super10Over(false);
    this.nearing = null; this.hud.nearing(null, null);
    // The Test board is fetched when a Test innings starts rather than on every
    // load: a player who only ever picks the five-over innings never asks for
    // it, and by the time this one ends it is already held.
    if (this.surviving && !SURVIVE_ONLY) void this.loadSurviveBoard();
    this.hud.score(this.score); this.showConfidence();
    if (this.surviving) this.hud.target(this.chasing, this.score.runs, this.score.balls, this.score.wickets);
    this.setPhase('READY');
    this.startWeek();
    (document.activeElement as HTMLElement | null)?.blur();
    // The coachmarks and the chase's card wait for the walk-on, where there is one.
    // A challenge's card goes first, and the coachmarks follow it on LET'S BAT (`afterCard`).
    const told = () => { if (this.marathoning) this.introduce(); else if (!this.cardFirst) this.teachShots(); this.startChase(); };
    const out = () => { if (this.introAsked && !this.walkedIn.has(this.mode) && !this.demoing && !this.challenge.playing && !this.matchPlay) this.walkOn(told); else told(); };
    // On the week's last night, an innings that will likely outlast it is said so first (AD7).
    if (!this.weekLate(out)) out();
    // A match with friends: the first look at the room, and the first check-in.
    if (this.matchPlay) { this.matchStep(); this.matchWaitLine(); }
  };
  /**
   * The walk-on (`IntroReel.ts`), before the first innings of each mode in a
   * visit (`walkedIn`): PLAY AGAIN and a restart go straight to the ball, a
   * mode chosen that has not had one yet gets one, and a Rival Match never
   * does — the other player may be waiting. One of two films, the other one
   * from last time (`nextFilm`, kept in `hitman-walk-on`, drawn from the
   * page's dice and never from the innings' seed), with the player's card over
   * it (`walkOnCard`). The bowler waits at his mark until it is over, or a tap
   * or a key skips it there; nothing about the innings moves.
   *
   * Everybody's, but not under `?debug=1`, whose checks time their innings to
   * the ball, nor for a player who has asked for less motion. `?intro=bat` or
   * `?intro=duel` asks for one film, `?intro=1` for either, wherever; and
   * `?intro=0` for none.
   */
  private readonly introAsked: Film | true | null = (() => {
    const asked = new URLSearchParams(location.search).get('intro');
    if (asked === 'bat' || asked === 'duel') return asked;
    if (asked === '1') return true;
    if (asked === '0' || this.debug) return null;
    return matchMedia('(prefers-reduced-motion: reduce)').matches ? null : true;
  })();
  /** The modes that have had their walk-on this visit. */
  private readonly walkedIn = new Set<GameMode>();
  private walking: { start: number; film: Film | 'arrive'; then: () => void; card: WalkOnCard; carded: boolean } | null = null;
  /** Where the checks pin the walk-on's clock (`__cricket.introAt`), or null to let it run. */
  private introPin: number | null = null;
  private walkOn(then: () => void) {
    let last: Film | null = null;
    try { const kept = localStorage.getItem(WALK_ON_KEY); last = kept === 'bat' || kept === 'duel' ? kept : null; } catch { /* Then a coin. */ }
    const film = this.introAsked === true ? nextFilm(last, Math.random()) : this.introAsked!;
    try { localStorage.setItem(WALK_ON_KEY, film); } catch { /* Then the same one may come round again. */ }
    this.walkedIn.add(this.mode);
    // Who is batting, as this browser last saw their career in this mode.
    const who = readPlayer();
    const card = walkOnCard(this.careerMode, heldCareer(this.careerMode), { name: who?.name ?? '', avatar: who?.avatar ?? 0 }, this.reigning);
    this.walking = { start: this.elapsed, film, then, card, carded: false };
    this.bannerUntil = Number.POSITIVE_INFINITY;
    this.scene.walkOn(this.elapsed, film); this.scene.introAt(this.introPin);
    this.hud.walkOn(introBars(film, 0));
    this.mark(`walk-on-${film}`, 'Walk-on shown');
  }
  /** One frame of it: the bars, and the hand back once it is over. */
  private walkOnFrame() {
    const walking = this.walking!, t = this.introPin ?? this.elapsed - walking.start, film = walking.film;
    if (this.introPin === null && t >= (film === 'arrive' ? ARRIVE.total : filmLength(film))) return this.walkedOn();
    this.hud.walkOn(film === 'arrive' ? arrivalBars(t) : introBars(film, t));
    const carded = film === 'arrive' ? t >= ARRIVAL_CARD[0] && t < ARRIVAL_CARD[1] : cardShown(film, t);
    if (carded !== walking.carded) { walking.carded = carded; this.hud.walkOnCard(carded ? walking.card : null); }
  }
  /** Over, landed or skipped: the camera and the batter handed back, and whatever waited for it told. */
  private walkedOn = (skipped = false) => {
    const walking = this.walking;
    if (!walking) return;
    this.walking = null;
    this.scene.walkOn(null); this.hud.walkOn(null); this.hud.walkOnCard(null, true);
    if (skipped) this.mark(walking.film === 'arrive' ? 'arrival-skipped' : `walk-on-skipped-${walking.film}`, walking.film === 'arrive' ? 'New batter\'s arrival skipped' : 'Walk-on skipped');
    this.bannerUntil = this.elapsed;
    walking.then();
  };
  /**
   * The new batter's arrival (`arrival.ts`), after a wicket or a man carried
   * off with the innings going on: the last strides to his crease, his guard
   * taken and a look round the field, with a card naming him over it. The
   * bowler waits at his mark until it is over, or a tap or a key skips it
   * there, as the walk-on's does; nothing about the innings moves. In every
   * mode, a Rival Match's too; never in the tutorial or a demo, under reduced
   * motion, or under `?debug=1` unless `?arrive=1` asks; `?arrive=0` turns it off.
   */
  private readonly arriveAsked: boolean | null = (() => {
    const asked = new URLSearchParams(location.search).get('arrive');
    return asked === '1' ? true : asked === '0' ? false : null;
  })();
  /**
   * How he carries the bat in (`WalkStyle`): by his side as in the owner's
   * clip, on his shoulder, or tucked under his arm, one of the three at random
   * each time off the page's dice, never the seed. `?arrivewalk=carry`,
   * `shoulder` or `tucked` asks for one, and is not practice.
   */
  private readonly walkAsked = ((): WalkStyle | null => {
    const asked = new URLSearchParams(location.search).get('arrivewalk');
    return asked === 'carry' || asked === 'shoulder' || asked === 'tucked' ? asked : null;
  })();
  /** Which camera shoots the walk (`ArrivalAngle`): at random each time, or `?arrivecam=behind`, `front` or `side`; not practice. */
  private readonly camAsked = ((): ArrivalAngle | null => {
    const asked = new URLSearchParams(location.search).get('arrivecam');
    return asked === 'behind' || asked === 'front' || asked === 'side' ? asked : null;
  })();
  private arrive() {
    const who = readPlayer(), base = walkOnCard(this.careerMode, heldCareer(this.careerMode), { name: who?.name ?? '', avatar: who?.avatar ?? 0 }, this.reigning);
    const eyebrow = `${base.modeName} · ${this.score.runs}/${this.score.wickets}`;
    // Super10's next man is the kit's squad's, the Blast's and the Marathon's a teammate by his place; Survival brings the player back in.
    const mate = this.blastMate();
    const named = this.super10 ? this.lineup()[Math.min(this.score.wickets, 4)] : mate ? { card: NEW_BATSMAN, walkOut: mate.walkOut } : null;
    // A teammate is not the player: a face of his own off his name, never the player's, and no rung of the player's.
    const face = named ? mateFace(named.walkOut, base.avatar) : base.avatar;
    const card: WalkOnCard = named ? { ...base, name: named.card, avatar: face, tier: 'debutant', rung: named.walkOut.split(' · ')[0], debut: true, crowned: false, figures: [], eyebrow }
      : { ...base, eyebrow };
    this.walking = { start: this.elapsed, film: 'arrive', then: () => {}, card, carded: false };
    this.bannerUntil = Number.POSITIVE_INFINITY;
    const style = this.walkAsked ?? WALK_STYLES[Math.floor(Math.random() * WALK_STYLES.length)];
    const angle = this.camAsked ?? ARRIVAL_ANGLES[Math.floor(Math.random() * ARRIVAL_ANGLES.length)];
    this.scene.walkOn(this.elapsed, 'arrive', style, angle); this.scene.introAt(this.introPin);
    this.hud.walkOn(arrivalBars(0));
    this.mark(`arrival-${style}-${angle}`, 'New batter\'s arrival shown');
  }
  /**
   * The Marathon's rules, the first two times one starts: the bowler waits at
   * his mark until the last card is put away, the way he waits for a banner.
   */
  private introduce() {
    if (this.demoing || !introDue()) return;
    noteIntro('shown');
    // They open with how to hit, so a first innings anywhere else has only the meter left to tell.
    noteHowTo(false);
    this.mark('intro', 'Rules shown');
    this.bannerUntil = Number.POSITIVE_INFINITY;
    this.hud.marathonIntro(how => {
      if (how === 'skipped') noteIntro('skipped');
      this.mark(how === 'skipped' ? 'intro-skipped' : 'intro-finished', how === 'skipped' ? 'Rules skipped' : 'Rules read to the end');
      this.bannerUntil = this.elapsed;
    }, INTRO_STEPS, { left: !!this.marathon?.current.left, game: this.coachGame, at: () => this.scene.batterOnScreen() });
  }
  /**
   * How to hit, before the first ball a browser ever faces outside a
   * Marathon, and then the confidence meter where the scoreboard has one: the
   * same coachmarks, and the bowler at his mark until they are put away. Not
   * for a browser that has batted here before.
   */
  private teachShots() {
    const shots = this.demoing ? [] : howToDue(!this.hurts);
    // And Super10's rules, the first time this browser bats one.
    const field = !this.demoing && this.super10 && fieldIntroDue();
    const steps = field ? [...shots, ...SUPER10_STEPS] : shots;
    if (!steps.length) return;
    if (shots.length) noteHowTo(shots.includes(CONFIDENCE_STEP));
    if (field) noteFieldIntro();
    this.mark('shots-intro', 'How to hit shown');
    this.bannerUntil = Number.POSITIVE_INFINITY;
    this.hud.marathonIntro(how => {
      this.mark(how === 'skipped' ? 'shots-intro-skipped' : 'shots-intro-done', how === 'skipped' ? 'How to hit skipped' : 'How to hit put away');
      this.bannerUntil = this.elapsed;
    // Drawn the way round the player bats: a left-hander's swipes are mirrored, so are the lanes.
    }, steps, {
      left: this.scene.mirrored, game: this.coachGame, at: () => this.scene.batterOnScreen(),
      onStep: (step, over) => this.fieldUi.coach(step?.spot === 's10-big-map' ? over : null),
    });
  }
  /**
   * The keeper up to the spinner, once a browser: the coach card over the
   * ground with him outlined where he squats, and the spinner held at his
   * mark until it is put away. Every player's, a returning one's too; not
   * the tutorial's, a demo's, a Rival Match's (the other player may be
   * waiting) or under `?debug=1`, whose checks bat through spinners' overs,
   * unless `?keeperintro=1` asks for it.
   */
  private teachKeeper() {
    const asked = new URLSearchParams(location.search).get('keeperintro') === '1';
    if (this.lesson >= 0 || this.demoing || this.challenge.playing || (this.debug && !asked) || this.hud.introOpen) return;
    // Asked for by the link, once a visit; otherwise once a browser.
    if (asked ? this.keeperTold : !keeperIntroDue()) return;
    this.keeperTold = true;
    noteKeeperIntro();
    this.keeperHeld = Number.POSITIVE_INFINITY;
    this.mark('keeper-intro', 'Keeper card shown');
    this.hud.marathonIntro(how => {
      this.mark(how === 'skipped' ? 'keeper-intro-skipped' : 'keeper-intro-done', how === 'skipped' ? 'Keeper card skipped' : 'Keeper card put away');
      // A beat to get set before he runs in: straight off the card, the ball was on him before his thumb was ready.
      this.keeperHeld = this.elapsed + KEEPER_SETTLE_MS;
    }, [KEEPER_STEP], { game: this.coachGame, place: spot => spot === 'keeper' ? this.scene.keeperOnScreen() : null });
  }
  /** The keeper's card has been up this visit: `?keeperintro=1` shows it once a visit, not every spinner's ball. */
  private keeperTold = false;
  /** The spinner held at his mark until then: while the keeper's card is up, and a beat after it is put away (`teachKeeper`). */
  private keeperHeld = 0;
  /**
   * HOW TO PLAY on the cover: the coachmarks a first innings opens with (how
   * to hit, then the confidence meter), over a picture of the Blast's ground
   * before its first ball, ending on the two ways
   * on — PLAY NOW, which starts a Blast, and CHOOSE A MODE. Seen this way they
   * count as seen, so the Blast that follows does not show them again.
   */
  private howToPlay = () => {
    track('how-to-play', 'How to play opened from the cover');
    noteHowTo(true);
    this.hud.marathonIntro(how => {
      if (how === 'skipped') return;
      // A link or a build locked to one mode plays that mode either way: PLAY NOW started a Blast.
      if (this.locked) return this.walkOut();
      if (how === 'modes') return this.modes();
      this.choose('CLASSIC');
    // Drawn for the right-hander the picture of the ground shows.
    }, [SHOTS_STEP, CONFIDENCE_STEP], { finish: true });
  };

  /** Three scripted balls, no wickets, and a way out at any point. */
  startTutorial = () => {
    track('tutorial-start', 'Tutorial started');
    this.mode = 'CLASSIC';
    this.scene.whites(false); this.scene.overcast(false, true); this.hud.levelBanner(null); this.light(blastLights()); this.scene.leftHanded(false); this.hud.sides(false);
    this.fieldUi.show(false);
    this.audio.stop(); this.audio.music(null); this.audio.crowd(null); this.audio.unlock(); this.score = new ScoreManager();
    this.delivery = null; this.attempt = null; this.outcome = null; this.elapsed = 0; this.lesson = 0; this.primed = null; this.confidence = new Confidence(); this.sledger = new Sledger(); this.sledgeDue = false;
    this.ease = 1; this.input.reset(); this.scene.reset(); this.hud.startTutorial(); this.showConfidence(); this.setPhase('READY');
    this.hud.coach(TUTORIAL[0], 1, TUTORIAL.length);
    (document.activeElement as HTMLElement | null)?.blur();
  };
  /**
   * New or returning, and how long they were away. Worked out on this machine
   * because GoatCounter cannot do it — it forgets a visitor overnight by
   * design — and what goes out is a band, never a date.
   */
  private countVisit() {
    const { held, storable } = readVisits();
    // A browser that cannot remember would report itself new every session, so
    // it reports nothing: one silent visitor beats an inflated count of them.
    if (!storable || !counting(location)) return;
    const { visits, events } = visiting(held, today());
    writeVisits(visits);
    events.forEach(event => track(event));
    this.timing = true;
    this.foldBatting();
  }

  /** The play since the last fold, onto today's and this week's totals, and any mark either has passed. */
  private foldBatting() {
    const ms = this.batted;
    this.batted = 0;
    if (!this.timing) return;
    const { playtime, events } = batting(readPlaytime(), today(), ms);
    writePlaytime(playtime);
    events.forEach(event => track(event));
  }

  /** Test Survival: its rules, its board, its chase. */
  private get surviving() { return this.mode === 'SURVIVE'; }
  /** Test Marathon: three batters, and no end but theirs. */
  private get marathoning() { return this.mode === 'MARATHON'; }
  /** Super10: the Blast's ball for ten overs, three batters and five bowlers. */
  private get super10() { return this.mode === 'SUPER10'; }
  /**
   * The kit a Super10 innings is batted in (`super10KitFor`): the one picked
   * for Super10 in the Dressing Room while it is earned, or else one of those
   * earned, drawn once an innings — the Midnight Panthers for a new player.
   * `?s10kit=neon`, `yellow`, `cherry`, `orange` or `violet` asks for any of
   * them, earned or not, for looking at it; it changes nothing about the
   * batting.
   */
  private super10Kit(): Super10Kit {
    const asked = new URLSearchParams(location.search).get('s10kit');
    const named = SUPER10_KITS.find(kit => kit.id === `s10-${asked}`);
    if (named) return named;
    if (this.super10Drawn?.innings !== this.innings)
      this.super10Drawn = { innings: this.innings, kit: super10KitFor(readDressing().super10, this.dressingRecord(), Math.random()) };
    return this.super10Drawn.kit;
  }
  private super10Drawn: { innings: number; kit: Super10Kit } | null = null;
  /** Super10's five in batting order: the player by name, then the squad of the kit he bats in. */
  private lineup() {
    if (this.linedUp?.innings !== this.innings) this.linedUp = { innings: this.innings, five: lineupOf(this.super10Kit().id, readPlayer()?.name ?? null) };
    return this.linedUp.five;
  }
  private linedUp: { innings: number; five: ReturnType<typeof lineupOf> } | null = null;
  /**
   * The Blast's No. 2 and No. 3 (`blast-squad.ts`), once an innings, each in
   * the guard and the bat the player picked in the Dressing Room: the owner
   * wanted the room's pick on every man in, where they used to be dealt a
   * guard and a bat of their own. Only the number on the back tells them apart.
   */
  private mates() {
    if (this.matesDrawn?.innings !== this.innings) {
      const { guard, bat } = this.myLook();
      this.matesDrawn = { innings: this.innings, two: blastMates().map(mate => ({ ...mate, guard, bat })) };
    }
    return this.matesDrawn.two;
  }
  private matesDrawn: { innings: number; two: (BlastMate & { guard: GloveDesign; bat: BatSkin })[] } | null = null;
  /** The Blast teammate in now, or none: the player opens, and in every other mode there are none. */
  private blastMate() {
    // The Marathon's next man too: not the player walking in again, but NEW BATSMAN IN by his place (NO. 3, TAILENDER), in his own gear.
    const marathon = this.marathon;
    if (marathon) {
      const at = Math.min(marathon.batters.length - 1, 2);
      if (at < 1) return null;
      const mate = this.mates()[at - 1], place = marathon.current.batter.title;
      return { ...mate, place, walkOut: `${place} · ${NEW_BATSMAN} #${mate.number}` };
    }
    if (this.mode !== 'CLASSIC' || this.score.wickets < 1) return null;
    return this.mates()[Math.min(this.score.wickets, 2) - 1];
  }
  /** The Super10 kit picked in the room, while it is still earned. */
  private super10Pick() {
    const pick = readDressing().super10;
    return pick && super10Owned(pick, this.dressingRecord()) ? pick : null;
  }
  /** A Super10 kit's unlock: from the one he would have batted in, or the Panthers, to the new one. */
  private super10Moment(id: Super10KitId): UnlockItem {
    const look = this.myLook(), pick = this.super10Pick();
    return { moment: { kind: 'kit', from: super10KitOf(pick && pick !== id ? pick : FREE_SUPER10), to: super10KitOf(id), bat: look.bat, guard: look.guard } };
  }
  /**
   * Day or night for the innings, and the ground that goes with it
   * (`groundFor`): Super10 at the canopy, always at night, its stumps the LED
   * stumps (`brand`); a Test by day at the pavilion, the stadium or the
   * canopy; the Blast at the pavilion or the stadium by the player's clock.
   */
  /**
   * How far through its day a Test innings is, morning to evening (`DAY_ARC`
   * in `night.ts`): by the balls bowled, Survival's sixty, or twenty
   * overs of a Marathon, its evening held for ten more and then an over of
   * dusk and dawn into the next day's morning, round again (`marathonDay`). Null in every other game, whose day stands still, unless the
   * link asks for a time (`DAY_ASKED`). Only the light: no ball is bowled
   * differently for it.
   */
  private get dayNow(): { at: number; dim: number } | null {
    if (DAY_ASKED !== null) return { at: DAY_ASKED, dim: 1 };
    if (!this.test || this.lesson >= 0) return null;
    return this.marathon ? marathonDay(this.score.balls) : { at: Math.min(1, this.score.balls / SURVIVE.totalBalls), dim: 1 };
  }
  /** The scene's light put where the day has got to. */
  private lightDay() { const day = this.dayNow; this.scene.dayAt(day ? day.at : null, day?.dim); }
  private light(time: SkyTime) {
    const game = this.super10 ? 'super10' : this.test ? 'test' : this.knockingOut ? 'knockout' : 'blast';
    // Super10, and Super Knockout, whose floodlights answer the room's cuts (`floodlights.ts`), are always under lights.
    if (game === 'super10' || game === 'knockout') time = 'night';
    this.scene.stands(groundFor(ASKED_GROUND, game, VENUE_COIN[game === 'test' ? 'test' : 'blast']));
    this.scene.brand(this.super10);
    this.scene.time(time);
    this.lightDay();
    this.hud.bigScreen(this.scene.bigScreen, this.scene.screenMoments);
  }
  /** What the arena's big screen says between moments: the game, the score, the over and, in Super10, who is in. */
  private scoreboard() {
    const { runs, wickets, balls } = this.score;
    const overs = `${Math.floor(balls / 6)}.${balls % 6} OV`;
    // Super Knockout: the line between balls, the cut at an over's end, the score while the ball is live (P5, P6).
    if (this.knockout) {
      const dead = this.phase === 'READY' || this.phase === 'RESULT';
      const cut = this.koCut && this.koCut.at === this.knockout.bowled ? this.koCut.gone : null;
      // The free hit is the screen's from the bowler's first stride, with every other word of it (`tellFreeHit`).
      return { title: 'SUPER KNOCKOUT', score: String(runs), detail: overLine(balls), knockout: dead ? knockoutScreen(this.knockout, cut, false) : this.freeHitTold ? { kind: 'freehit' as const } : null };
    }
    const title = this.super10 ? 'SUPER10' : this.marathoning ? 'TEST MARATHON' : this.surviving ? 'TEST SURVIVAL' : 'THE BLAST';
    return { title, score: `${runs}/${wickets}`, detail: this.super10 ? `${overs} · ${super10Batter(wickets).title}` : overs };
  }
  /**
   * Either Test mode: Survival's ball — its ladder, its injury meter, no
   * confidence and no charge. Which of the two decides everything else.
   */
  private get hurts() { return this.surviving || this.marathoning; }
  /** A Test match of either kind: how it looks — whites, the Test field, by day. See `modes.ts`. */
  private get test() { return isTest(this.mode); }
  /** A Super Knockout practice room: asked for by the link, in the Blast, never in a Rival Match. */
  /** Super Knockout chosen from its home, rather than asked for by the link (`?knockout=1`); let go when any other mode is chosen. */
  private knockoutPicked = false;
  private get knockingOut() { return (KNOCKOUT_ASKED || this.knockoutPicked) && this.mode === 'CLASSIC' && !this.challenge.playing; }
  private get limits() {
    if (this.knockingOut) return KNOCKOUT_LIMITS;
    return this.surviving ? SURVIVE_LIMITS : this.marathoning ? MARATHON_LIMITS : this.super10 ? SUPER10_LIMITS : CLASSIC_LIMITS;
  }
  /** The switches in this link that change the game: see `practice.ts`. */
  private readonly switches = practiceSwitches(location.search, { spinOnly: SPIN_ONLY, chargeOnly: CHARGE_ONLY });
  /**
   * This innings was played with one of them. Not in a Rival Match, where
   * they do nothing: a match has to send its innings to finish.
   */
  /**
   * Practice: an innings from a link carrying a switch that changes the game,
   * and every innings of the Super10 tester build on GitHub Pages
   * (`SUPER10_ONLY`), which keeps nothing. Super10 itself has a board and a
   * career now, and counts everywhere else.
   */
  private get practising() { return (this.switches.length > 0 || (this.super10 && SUPER10_ONLY) || this.knockingOut) && !this.challenge.playing; }
  /**
   * What a card offers, once the innings is known to be practice or played in
   * a private window. An innings with nothing to offer stays quiet either way.
   */
  private shownOffer(offer: CardOffer): CardOffer {
    // The tester build's Super10 has no board, and says so whatever the innings was worth.
    if (this.super10 && SUPER10_ONLY && !this.challenge.playing) return { kind: 'practice', why: 'building' };
    // An innings with nothing for the boards still offers a name to a player
    // who has none — not from a private window, which cannot keep one, nor
    // practice, nor a Rival Match, whose card is the match's.
    if (offer.kind === 'silent') {
      return !readPlayer() && this.canRegister && !this.practising && !this.challenge.playing ? { kind: 'name' } : offer;
    }
    if (this.practising) return { kind: 'practice' };
    return this.canRegister ? offer : { kind: 'private' };
  }
  /** `?spin=1` is the same thing as the build flag, for a dev server. */
  private spinOnly = SPIN_ONLY || this.pickupSpin || new URLSearchParams(location.search).get('spin') === '1';
  /** `?slowmo=0.65` tries a clock speed for the charge on a dev server. */
  private slowmoAsked = Number(new URLSearchParams(location.search).get('slowmo')) || CHARGE_SLOWMO;
  private get chargeSlowmo() { return this.challenge.playing ? CHARGE_SLOWMO : this.slowmoAsked; }
  /** `?charge=1` likewise, and `?charge=ball` for the ball alone. Only the classic innings has a meter to fill. */
  private chargeOnly = CHARGE_ONLY || new URLSearchParams(location.search).get('charge') || '';
  /**
   * The ball the charge is for, in place of whatever was drawn: on the stumps,
   * on a length, at a medium pacer's speed, and the meter filled to walk at it.
   * Nothing else about the innings changes — the same scoring, the same
   * wickets — so a mistimed charge is still a mistimed charge.
   */
  private chargeable(delivery: Delivery): Delivery {
    if (!this.chargeOnly || this.hurts || this.lesson >= 0 || this.challenge.playing || this.matchPlay) return delivery;
    if (this.chargeOnly !== 'ball') this.confidence.value = CONFIDENCE_FULL;
    // `meter`: the meter alone, the ball left to the innings, for the
    // strokes that want a ball the charge does not — the scoops.
    if (this.chargeOnly === 'meter') return delivery;
    const speedKph = Math.round((ADVANCE.minKph + ADVANCE.maxKph) / 2);
    return { ...delivery, line: 'MIDDLE', style: 'NORMAL', speedKph, baseTargetX: 0, finalTargetX: 0,
      bounceZ: GAME.bounceZ, rise: GAME.rise,
      durationMs: (GAME.releaseZ - GAME.contactZ) / (speedKph / 3.6) * 1000 * this.plan.travelScale };
  }
  /**
   * `?bouncers=1`: every ball a bouncer, in either mode, for looking at the
   * pull and its flash without waiting an over for each one. No spinner, and
   * no yorker or slower ball owed, since either would stand in its place.
   * Nothing else changes — the same timing and the same scoring.
   */
  private bouncersOnly = new URLSearchParams(location.search).get('bouncers') === '1';
  /**
   * `?hooks=1`: every ball a bouncer on off stump or wider, the ball the hook
   * answers, for trying the hook every ball. See `bouncersEvery`.
   */
  private hooksOnly = new URLSearchParams(location.search).get('hooks') === '1';

  /**
   * `?spincut=1`: every ball the spinner's, all of his on every line, for
   * trying the cut off the spinner every ball. See `spinCutsEvery`.
   */
  private spinCutsOnly = new URLSearchParams(location.search).get('spincut') === '1';
  /**
   * `?spinpull=1`: every ball the spinner's and every one but the arm ball
   * dropped short, for trying the pull off the spinner. See `spinPullsEvery`.
   */
  private spinPullsOnly = new URLSearchParams(location.search).get('spinpull') === '1';
  /**
   * `?flight=1`: every ball the spinner's and every one but the arm ball
   * tossed up, for trying the flighted ball every ball. See `flightsEvery`.
   */
  private flightsOnly = new URLSearchParams(location.search).get('flight') === '1';
  /**
   * `?flightlen=4`: the tossed-up ball pitched that many metres from the
   * batter's end, for trying lengths against the one it ships at. See `flightAt`.
   */
  private flightLength = flightLengthOf(location.search);
  /** `?latecut=1`: every ball the late cut's, pitched up outside off. See `lateCutsEvery`. */
  private lateCutsOnly = new URLSearchParams(location.search).get('latecut') === '1';
  /**
   * `?swing=1` and `?express=1`, in a Marathon: the Level 2 swing bowler, the
   * Level 3 express bowler, or the two of them, from the first over — so each
   * can be tried without batting ten or twenty overs to reach him. See
   * `marathonOnly`.
   */
  private swingOnly = new URLSearchParams(location.search).get('swing') === '1';
  private expressOnly = new URLSearchParams(location.search).get('express') === '1';
  /** `?reverse=1`: the swing bowler every over, bowling nothing but reverse swing. */
  private reverseOnly = new URLSearchParams(location.search).get('reverse') === '1';
  /** `?wear=fast`: every step of the Marathon in a fifth of the overs. See `marathonFastWear`. */
  private wearFast = new URLSearchParams(location.search).get('wear') === 'fast';
  /** `?round=1`: every over of a Marathon bowled round the wicket, from the first. See `roundEvery`. */
  private roundOnly = new URLSearchParams(location.search).get('round') === '1';
  private get plan() {
    // A match with friends: the knockout's own overs off the match's seed, nothing the link asks for, and no yorker owed for one
    // player's sixes, which would bowl the next ball differently on their phone than on everybody else's.
    if (this.matchPlay) return matchPlan(this.seed);
    // A Rival Match is bowled as its room's mode is, whatever the link asks for.
    if (this.challenge.playing) return this.challenge.room?.mode === 'super10' ? SUPER10_PLAN : CLASSIC_PLAN;
    const plain = this.ease > 1 ? withoutYorkers(this.basePlan) : this.basePlan;
    const base = this.flightLength ? flightAt(plain, this.flightLength) : plain;
    return this.marathoning && (this.roundOnly || this.netsKeys) ? roundEvery(base) : base;
  }
  /**
   * The help for the innings about to start. None in a Rival Match, where both
   * sides must bat the same game; none in practice, whose switches are for
   * trying the game exactly as it is; and none for the scripted browser the
   * checks drive (`?debug=1`), which times its strokes to the real windows —
   * `?newcomer=1` beside it asks the browser's own count, for a check that
   * wants the help. It can only ever give a newcomer the help they are owed.
   */
  private newcomerEase(): number {
    if (this.challenge.playing || this.practising) return 1;
    if (this.debug && new URLSearchParams(location.search).get('newcomer') !== '1') return 1;
    const mode = this.careerMode;
    const career = this.myCareer[mode]?.career ?? heldCareer(mode);
    return easeFor(playedIn(mode, readStored, career.innings));
  }
  /**
   * The Blast's windows for this innings, a newcomer's if it is helped. In
   * Super10, whoever is in, and narrower at the death.
   */
  private get windows() {
    return easedWindows(this.super10 ? super10Windows(this.score.wickets, this.score.balls) : GAME.timing, this.ease);
  }
  /**
   * The grade the mode that pays for this swing gives it: the Blast's windows,
   * or Survival's and the Marathon batter's own, so a stroke picked by its
   * timing (the pull off the spinner, at the arm ball) is the one the score
   * is worked out for. A Marathon's special strokes are the Blast's, but none
   * of them is picked this way.
   */
  private gradeFor(delivery: Delivery, attempt: ShotAttempt): TimingGrade {
    const skill = this.marathon ? this.marathon.current.batter : this.surviving ? TAILENDER : null;
    if (!skill) return gradeOf(delivery, attempt, this.windows);
    return gradeTiming(attempt.inputTimeMs - delivery.idealContactTimeMs, !!STYLES[delivery.style].tight,
      easedSkill(skill, this.ease).timing, SURVIVE.fastTimingScale);
  }
  private get basePlan() {
    if (this.marathoning && (this.swingOnly || this.expressOnly || this.reverseOnly)) {
      return marathonOnly({ swing: this.swingOnly, express: this.expressOnly, reverse: this.reverseOnly });
    }
    if (this.marathoning && this.wearFast) return marathonFastWear();
    // Super Knockout's overs are planned one by one (`knockoutPlan`); the fourth is the swing or the sling bowler, a coin off the room's seed.
    const plan = this.surviving ? SURVIVE_PLAN : this.marathoning ? MARATHON_PLAN : this.super10 ? SUPER10_PLAN
      : this.knockingOut ? knockoutPlan(swingFourthOf(this.seed), this.seed) : CLASSIC_PLAN;
    if (this.bouncersOnly || this.hooksOnly) return bouncersEvery(plan, this.hooksOnly);
    if (this.spinCutsOnly) return spinCutsEvery(plan);
    if (this.spinPullsOnly) return spinPullsEvery(plan);
    if (this.flightsOnly) return flightsEvery(plan);
    if (this.lateCutsOnly) return lateCutsEvery(plan);
    if (!this.spinOnly || !plan.spin) return plan;
    // Every over his, from the first: `spinOvers` always gives him `notBefore`
    // and draws the rest from what follows, so asking for all of them from
    // nought is how you get all of them rather than a coincidence.
    return { ...plan, spin: { ...plan.spin, overs: plan.spin.ofOvers, notBefore: 0 } };
  }
  private get readyMs() { return this.hurts ? SURVIVE.readyMs : GAME.readyMs; }
  private get resultMs() {
    const base = this.hurts ? SURVIVE.resultMs : GAME.resultMs;
    // The ball that puts him on the floor is held open long enough for him to
    // get there. Every other ball is the usual beat.
    if (this.felled) return base + SURVIVE.felledMs;
    // A hundred holds the next ball for the celebration and nothing more, and
    // a man out in his nineties for his look at the sky.
    return Math.max(base, this.celebrating, this.afterBallUntil - this.phaseStart);
  }
  /** How long after the ideal moment a swing still counts as a swing at all. */
  private get swingWindow() {
    if (this.marathon) return this.marathon.current.batter.timing.poor;
    return this.surviving ? SURVIVE.timing.poor : this.super10 ? this.windows.poor : GAME.timing.poor;
  }
  /**
   * A moment, named for the innings it happened in.
   *
   * GoatCounter has no custom properties — an event is a path and a title — so
   * the mode has to be in the name or it is not anywhere. Everything that is
   * about a session rather than an innings (the first shot, the help screen,
   * the minutes played) stays unprefixed: those are the same fact whichever
   * innings it happened in, and splitting them would halve every count for
   * nothing.
   *
   * A practice link — a test switch on, see `practising` — gets a prefix of its
   * own ahead of the mode's: the nets and the tuning switches are somebody
   * trying the game, and counted with the innings they would swell every
   * figure the dashboard is read for.
   */
  private mark(name: string, title: string) {
    track(...this.named(name, title));
  }
  /** The same, for the moments that must not be counted twice in one session. */
  private markOnce(name: string, title: string) {
    trackOnce(...this.named(name, title));
  }
  /**
   * A Dressing Room moment, counted. Not through `mark`: the room is between
   * innings, so the last mode played says nothing about it and would split
   * one count three ways. The item is in the name, because GoatCounter keeps
   * the name and not the title (`dressing-wear-kit-electric`, never
   * `dressing-wear` titled "electric"), and a fixed shelf keeps that a short
   * list. The `?dressing=1` preview counts nothing.
   */
  private dressingMark(name: string, title: string) {
    if (!this.dressingPreview) track(name, title);
  }
  private named(name: string, title: string): [string, string] {
    const [moded, said]: [string, string] = this.surviving ? [`survive-${name}`, `Test match: ${title}`]
      : this.marathoning ? [`marathon-${name}`, `Test Marathon: ${title}`]
      : this.super10 ? [`super10-${name}`, `Super10: ${title}`]
      : [name, title];
    return this.practising ? [`practice-${moded}`, `Practice: ${said}`] : [moded, said];
  }
  private setPhase(phase: GamePhase) {
    this.phase = phase; this.phaseStart = this.elapsed;
    if (phase === 'BOWLER_RUNUP') this.tellFreeHit();
    else if (phase === 'READY' || phase === 'RESULT') this.freeHitTold = false;
    this.hud.phase(phase, this.isPrimed, this.specials);
    this.presence?.changed();
    if (phase === 'READY' && this.marathon) this.tellLevel();
    if (phase === 'READY' && this.super10 && this.lesson < 0) this.super10Over(true);
    // As the bowler sets off: the surge's offer goes, the map goes back into
    // its corner, and the last ball's line comes off it.
    if (phase === 'BOWLER_RUNUP' && this.super10) { this.surgeShown(); this.fieldUi.shot(null, null); }
    if (phase === 'READY' && this.momentAsked) { const moment = this.momentAsked; this.momentAsked = null; this.askMoment(moment); }
    if (phase === 'READY' && this.actionAsked) { const kind = this.actionAsked; this.actionAsked = null; this.askAction(kind); }
  }
  /**
   * Super Knockout's free hit, told as the bowler sets off and not before (the owner found it notified too early, 20
   * November 2026: it went up the moment the ball before it was dead, and stood through the whole walk back): the cyan
   * edge, FH in the ball's slot, FREE HIT on the line under the pitch and on the ground's screen, all from his first stride.
   */
  private freeHitTold = false;
  private tellFreeHit() {
    const room = this.knockout;
    this.freeHitTold = !!room && !room.finished && !room.you.out && room.freeHitOn(this.score.balls);
    // (Let go here too: in a match the room's word that the last one is done with can come after the next run-up.)
    if (!this.freeHitTold) { if (room) this.hud.knockoutFreeHit(null, false, !room.finished && room.freeHitAhead()); return; }
    this.hud.knockoutFreeHit(this.score.balls, false, true);
    this.hud.score(this.score);
  }
  /**
   * A moment asked for with `?moments=1`'s keys. Between balls it goes up at
   * once and the bowler waits at his mark until it is over, the way he does
   * for a level banner; with a ball on its way it waits for that ball to be
   * dead, which is when a real one goes up.
   */
  private askMoment(moment: Moment) {
    if (this.phase === 'READY') {
      this.celebrate(moment, true);
      this.bannerUntil = Math.max(this.bannerUntil, this.elapsed + this.celebrating);
    } else if (['BOWLER_RUNUP', 'BALL_IN_FLIGHT', 'SHOT_RESOLVE', 'RESULT'].includes(this.phase)) this.momentAsked = moment;
  }
  /**
   * One of `?actions=1`'s keys. Between balls he plays it at once and the
   * bowler waits at his mark until he is back in his guard; with a ball on its
   * way it waits for that ball to be dead, as a moment does.
   */
  private askAction(kind: ActionKey) {
    if (this.phase === 'READY') {
      // Down, held there a moment, and up again for the next ball, which is
      // the one thing a real one does not do.
      if (kind === 'fall') {
        this.scene.fall(this.elapsed, FALLS[this.fallShown++ % FALLS.length]);
        this.bannerUntil = Math.max(this.bannerUntil, this.elapsed + FALL_SHOWN_MS);
      } else this.bannerUntil = Math.max(this.bannerUntil, this.scene.rehearse(kind, this.elapsed));
    }
    else if (['BOWLER_RUNUP', 'BALL_IN_FLIGHT', 'SHOT_RESOLVE', 'RESULT'].includes(this.phase)) this.actionAsked = kind;
  }
  /**
   * Super10, between balls: at the top of an over the bowler's field, his
   * first or his other as he reads the innings (`planFor`), with Power Surge
   * on it when this is its over by itself. Kept for the over: nothing a ball
   * does moves a man.
   */
  private super10Over(signal: boolean) {
    const s10 = this.s10;
    const over = Math.min(Math.floor(this.score.balls / SUPER10.ballsPerOver), SUPER10.overs - 1);
    if (s10.over === over) return this.surgeShown();
    const newBatter = this.score.wickets > s10.wicketsAtOver;
    s10.over = over; s10.wicketsAtOver = this.score.wickets;
    const surge = surgeAuto(over, s10.surged !== null);
    if (surge) { s10.surged = over; this.mark('surge-auto', 'Power Surge switched on by itself'); this.scene.arenaCue('surge', this.elapsed); }
    // The arena tells the last two overs coming, unless Power Surge has the ninth.
    else if (over === SUPER10.overs - 2) this.scene.arenaCue('death', this.elapsed);
    // And the stands send a wave round in the breaks a crowd would.
    if (WAVE_OVERS.includes(over)) this.scene.arenaCue('wave', this.elapsed);
    const bowler = bowlerOf(this.generator.overKind(over), over);
    const plan = planFor(bowler, over, { boundaries: s10.boundaries, newBatter });
    if (plan) this.mark(`field-plan-${bowler.toLowerCase()}`, 'A bowler took his other field');
    this.setSuper10Field(fieldFor({ bowler, over, surge, plan }), signal);
    this.surgeShown();
  }
  /**
   * A field into play: the men put straight on their marks (walked there
   * every over, they were forever running about the ground), the bowler's
   * signal when he has changed his mind or Power Surge brings men in, and the
   * map.
   */
  private setSuper10Field(field: FieldSet, signal: boolean) {
    const s10 = this.s10, prev = s10.field;
    s10.field = field;
    // The bowler bowls to it: the field book's id, Power Surge or not.
    this.generator.field = field.id.split('+')[0];
    this.scene.super10Field(drawnOf(field), prev !== null);
    const told = signal && field.change ? signalFor(prev, field) : null;
    if (told) this.scene.bowlerSignals(told.kind, told.man);
    this.fieldUi.overBegins(field, s10.over, { prev });
  }
  /**
   * Power Surge's corner: locked to the end of the fifth over, ready in the
   * break before the sixth to the eighth, on through its over, used after.
   */
  private surgeShown() {
    const s10 = this.s10, used = s10.surged !== null;
    this.scene.arenaMood(s10.surged === s10.over ? 'surge' : s10.over >= SUPER10.overs - 2 ? 'death' : 'calm');
    const between = this.phase === 'READY' && this.score.balls % SUPER10.ballsPerOver === 0;
    const offered = between && surgeOffered(s10.over, used);
    this.fieldUi.surge(s10.surged === s10.over ? 'on' : used ? 'used' : offered ? 'offer' : s10.over < SURGE.from ? 'locked' : 'rest',
      { balls: this.score.balls % SUPER10.ballsPerOver, over: s10.over });
    // The bowler gives it a moment at his mark, which the corner's ring counts down.
    if (offered && this.phase === 'READY') this.bannerUntil = Math.max(this.bannerUntil, this.elapsed + SURGE_WAIT_MS);
  }
  /** Power Surge taken, in the break before an over it is offered for: the chip, or P. */
  private armSurge() {
    const s10 = this.s10;
    if (!this.super10 || this.phase !== 'READY' || this.score.balls % SUPER10.ballsPerOver || !surgeOffered(s10.over, s10.surged !== null) || !s10.field) return;
    s10.surged = s10.over;
    const plan = s10.field.change === 'plan' ? 1 : 0;
    this.setSuper10Field(fieldFor({ bowler: s10.field.bowler, over: s10.over, surge: true, plan }), true);
    this.surgeShown();
    this.scene.arenaCue('surge', this.elapsed);
    this.mark(`surge-${s10.over + 1}`, 'Power Surge taken');
  }
  /**
   * Who got to a Super10 ball, by his place in the field's men, for the map to
   * light: the man the field's rules gave it to, or the man the scene sent
   * for a catch (he is one of the drawn six, in their order).
   */
  private takerOf(outcome: ShotOutcome): number | null {
    const field = this.s10.field;
    if (!field) return null;
    const f = outcome.fielder;
    if (f) { const i = field.men.findIndex(m => m.angle === f.angle && m.deep === f.deep); return i < 0 ? null : i; }
    const caught = (outcome.isWicket && outcome.wicketType === 'CAUGHT') || outcome.dropped;
    const drawn = caught && !outcome.edged ? this.scene.catcher : null;
    if (drawn === null) return null;
    const man = drawnOf(field)[drawn];
    return man ? field.men.indexOf(man) : null;
  }
  /** F: the map enlarged from its corner, or put back. */
  private lookAtField() {
    if (!this.super10) return;
    if (!this.fieldUi.toggle()) return;
    this.mark('field-look', 'Looked at the field');
    // Once an innings too, so the share of innings that ever enlarged it can be read beside the taps.
    if (!this.fieldLooked) { this.fieldLooked = true; this.mark('field-look-innings', 'Looked at the field this innings'); }
  }
  private fieldLooked = false;
  /**
   * A Super10 innings walked out on before its end, by the over it was in
   * (`super10-quit-over-4`): restarted, left for Choose a mode from the pause
   * sheet, or the page closed on it. Once an innings; a finished one, the
   * tutorial and a demo are never a quit.
   */
  private markQuit = () => {
    if (!this.super10 || this.quitMarked || this.demoing || this.lesson >= 0 || ['START', 'INNINGS_END'].includes(this.phase)) return;
    this.quitMarked = true;
    this.mark(`quit-over-${Math.min(SUPER10.overs, Math.floor(this.score.balls / 6) + 1)}`, 'Walked out on the innings, by the over it was in');
  };
  private quitMarked = false;
  /**
   * At the top of an over, whether it is the one the innings changes in: the
   * first over the pace bowler swings it, which brings the cloud over with it.
   * Put up once an innings, and the bowler waits at his mark while it is.
   *
   * The express bowler had a banner of his own too, and the playtest took it
   * off: the swing is a change in conditions a batter cannot see coming and
   * should be told about, but a man running in from forty yards at 180 is his
   * own announcement.
   */
  private tellLevel() {
    const balls = this.score.balls;
    if (balls % MARATHON.ballsPerOver) return;
    const over = balls / MARATHON.ballsPerOver;
    // The strip wears in the same steps the bowling climbs: fresh, then the
    // swing, then the express bowler, then Level 3.
    const level = this.generator.levelAt(over);
    this.scene.wear(!level ? 0 : level.level === 3 ? 3 : level.express > 0 ? 2 : level.swingShare !== undefined ? 1 : 0);
    const kind = this.generator.overKind(over);
    const swinging = kind === 'PACE' && this.generator.levelAt(over)?.swingShare !== undefined;
    const banner = swinging && !this.told.swing ? 'swing' : null;
    if (!banner) return;
    this.told[banner] = true;
    if (banner === 'swing') this.scene.overcast(true);
    this.hud.levelBanner(banner, over + 1, LEVEL_BANNER_MS);
    this.bannerUntil = this.elapsed + LEVEL_BANNER_MS;
  }
  private shoot = (shot: ShotType, inputTimeMs: number, swipe?: number) => {
    if (this.phase !== 'BALL_IN_FLIGHT' || this.attempt) return;
    // The first swing of the session, tutorial or not: a player who never plays
    // one did not understand the controls, and that is a different problem from
    // a player who played and lost.
    trackOnce('first-shot', 'First shot played');
    // A scoop with nothing to spend on it, or at a bouncer, is the block: the
    // rig and the score read the same answer.
    if (((this.sixDrill || this.pullDrill || this.slogDrill) && shot === 'LEG' || this.loftDrill && shot === 'STRAIGHT' || this.cutDrill && shot === 'SQUARE_CUT' || this.squareDrill && shot === 'COVER_LONG_OFF' || shot === this.scoopDrill) && Math.abs(inputTimeMs - this.delivery!.idealContactTimeMs) <= GAME.timing.poor)
      // The bouncer's cuts keep a little of his own timing, so the lofted one is seen for four as well as six.
      inputTimeMs = this.delivery!.idealContactTimeMs + (this.crossAsked === 'shortcut' ? Math.max(-30, Math.min(30, inputTimeMs - this.delivery!.idealContactTimeMs)) : 0);
    this.attempt = playedAs(this.delivery!, { shotType: shot, inputTimeMs, swipe }, this.charged);
    const shotType = this.attempt.shotType;
    // Stepping out at the spinner and mistimed is a charge too: he walks at it
    // and is beaten by the turn (`steppedOut`), so the rig takes him down the
    // pitch whatever came of it.
    const stepping = steppedOut(this.delivery!, this.attempt, this.charged);
    const charging = advanceShot(this.delivery!, this.attempt, this.charged) || stepping;
    const lofted = !charging && loftedDrive(this.delivery!, this.attempt);
    const sweeping = !charging && slogSweep(this.delivery!, this.attempt, this.charged);
    // The orthodox sweep is what the same swipe at the same ball becomes when
    // the meter is empty or the timing is not good enough for the slog. It
    // costs nothing, so unlike the two special strokes it needs no meter read.
    const levelled = !charging && !sweeping
      && sweeps(this.delivery!, this.attempt, gradeOf(this.delivery!, this.attempt, this.windows));
    // The pull off the spinner: his ball dropped short, or the arm ball timed
    // well enough to be in position for it, on the grade the mode will pay.
    const spinPulling = !charging && !sweeping && !levelled
      && spinPull(this.delivery!, this.attempt, this.gradeFor(this.delivery!, this.attempt));
    // The helicopter: the straight or on swipe at a pace yorker, or at the fuller ball on middle or leg some of
    // the time, off a roll of the seed and the ball of its own (`helicopterBall`). Never in a Test, whose resolver
    // has no ladder for it, nor in the tutorial.
    const helicopter = this.lesson < 0 && !this.test && !charging
      && helicopterBall(this.delivery!, shotType, coverRoll(this.seed ^ 0x4e1c0f7, this.score.balls));
    if (helicopter) this.attempt = { ...this.attempt, helicopter: true };
    const loftedNow = lofted && !helicopter;
    this.primed = null;
    // The flick: the leg-side input at a ball below pull height, neither swept
    // nor pulled off the spinner. Its version is its own (`flickVersion`).
    const flicking = shotType === 'LEG' && !charging && !sweeping && !levelled && !spinPulling
      && ballPosition(this.delivery!, 1).y <= PULL_HEIGHT;
    // The lofted straight drive's version is its own; every other stroke's is the cover strokes'.
    // The pull's version is its own, as the lofted straight drive's is, and so is the flick's.
    // The straight drive along the ground's is its own too, asked of the swing as 3 for Tendulkar's (`straightSwing`).
    const version = shotType === 'STRAIGHT' && lofted ? this.loftVersion() : shotType === 'STRAIGHT' ? straightSwing(this.straightVersion()) : flicking ? this.flickVersion(ballPosition(this.delivery!, 1).y)
      : sweeping ? slogSwing(this.slogVersion()) : shotType === 'LEG' ? pullSwing(this.pullVersion())
      : shotType === 'SQUARE_CUT' ? cutSwing(this.cutVersion()) : this.coverVersion();
    // Version three of the cover drive meets the ball beside the front pad, a
    // little before the crease, so the ball is struck there. The swipe is
    // judged as for the other two: the version is drawn after it, so nobody
    // can time for it. The square drive's wide ball is met late, a
    // little behind it (`SQUARE_MEETS_AT`), but for the lofted one's (below).
    // The same swipe at a ball short of a length is the back-foot punch, met
    // late beside the back hip and kept along the ground (PUNCH).
    const punching = !charging && punch(this.delivery!, this.attempt);
    const driven = shotType === 'COVER_LONG_OFF' && !charging && !punching && !squareDrivable(this.delivery!);
    // The on drive, lofted or along the ground, meets it beside the front pad
    // too, at the end of its stride, and is judged the same.
    // The hook meets it out in front of him, arms long, so it climbs away over
    // him to fine leg rather than through him. The slog sweep meets it out in
    // front of the front pad, at the end of its lunge down the pitch.
    // Version two of the pull meets it out in front of him too, the arms
    // straight: when the ball is up at pull height there, which is what makes
    // the stroke a pull. Version one meets it beside him.
    const pulled = shotType === 'LEG' && !charging && !sweeping && !spinPulling && !flicking && version === 2
      && ballPosition(this.delivery!, 1 - PULL_MEETS_AT / (GAME.releaseZ - GAME.contactZ)).y > PULL_HEIGHT;
    // Version three further out still, and version two of the slog sweep than its first (`pull.ts`, `slog.ts`).
    const pulledV3 = shotType === 'LEG' && !charging && !sweeping && !levelled && !spinPulling && !flicking && version === 4;
    // The block meets it at the end of the forward defence's stride, beside
    // the front pad, or late under his eyes off the back foot: back if the
    // ball is up above `DEFENCE_BACK_HEIGHT` when it reaches him, which every
    // ball short of a length is and none pitched up is.
    const blocked = shotType === 'DEFEND'
      ? ballPosition(this.delivery!, 1).y > DEFENCE_BACK_HEIGHT ? DEFENCE_BACK_MEETS_AT : DEFENCE_FRONT_MEETS_AT : 0;
    // Version two of the straight drive along the ground meets it beside the front pad too (`STRAIGHT_V2_MEETS_AT`), judged the same.
    const ahead = helicopter ? HELICOPTER_MEETS_AT : shotType === 'STRAIGHT' && !charging && !loftedNow && version === 3 ? STRAIGHT_V2_MEETS_AT : driven ? COVER_DRIVE_MEETS_AT[version] : shotType === 'COVER_LONG_OFF' && !charging && !punching ? SQUARE_MEETS_AT : shotType === 'LONG_ON' && !charging ? ON_DRIVE_MEETS_AT
      : shotType === 'HOOK' ? HOOK_MEETS_AT : shotType === 'SCOOP' ? SCOOP_MEETS_AT : shotType === 'REVERSE_SCOOP' ? REVERSE_MEETS_AT : pulled ? PULL_MEETS_AT : pulledV3 ? PULL_V3_MEETS_AT : flicking && version === 2 ? FLICK_MEETS_AT : flicking && version === 3 ? FLICK_V3_MEETS_AT : flicking && version === 4 ? WRIST_MEETS_AT : spinPulling ? SPIN_PULL_MEETS_AT : shotType === 'LATE_CUT' ? LATE_CUT_MEETS_AT : sweeping ? (version === 4 ? SLOG_V2_MEETS_AT : SLOG_MEETS_AT) : punching ? PUNCH_MEETS_AT : blocked;
    this.meetsAt = 1 - ahead / (GAME.releaseZ - GAME.contactZ);
    // Every version but the first keeps it down: four, never six (`grounded`).
    if ((driven && version >= 2) || punching) this.attempt = { ...this.attempt, grounded: true };
    // Versions two and three of the flick and the back-foot one, worked off the pads with the wrists: four at the most (`FLICK`).
    if (flicking && version >= 2) this.attempt = { ...this.attempt, flicked: true };
    // Version one hit for six is the Supla shot or the pick-up (`flickSix`), read off the score's own rule before it is made; for four or less it is the flick it always was.
    // Middled off the spinner it is always the pick-up, and four.
    const asked = this.lesson < 0 && flicking && version === 1 ? this.gradeFor(this.delivery!, this.attempt) : null;
    const six = !asked ? 0 : pickupFour(this.delivery!, this.attempt, asked) ? 2
      : suplaShot(this.delivery!, this.attempt, asked, !this.test || inTheSlot(this.delivery!, fitOf(this.delivery!, 'LEG'))) ? this.flickSix() : 0;
    if (six) this.meetsAt = 1 - (six === 1 ? SUPLA_MEETS_AT : PICKUP_MEETS_AT) / (GAME.releaseZ - GAME.contactZ);
    // The square drive hit for six is the lofted one half the time, read off the score's rule the same way (`squareSix`).
    const squareLofted = this.lesson < 0 && !charging
      && squareSix(this.delivery!, this.attempt, this.gradeFor(this.delivery!, this.attempt), !this.test || inTheSlot(this.delivery!, fitOf(this.delivery!, 'COVER_LONG_OFF')))
      && this.squareSixVersion() === 2;
    if (squareLofted) this.meetsAt = 1 - LOFT_SQUARE_MEETS_AT / (GAME.releaseZ - GAME.contactZ);
    this.flickPlayed = flicking;
    // At the spinner the cut is played making room for it: see `spinCut.ts`.
    const cutting = !charging && spinCut(this.delivery!, this.attempt);
    // Its second version is asked of the swing as version 1 (2, the default, is the first).
    // The helicopter's version is its own, off a roll of its own: see `HelicopterVersion`.
    const heliVersion = this.heliAsked === 1 || this.heliAsked === 2 ? this.heliAsked : helicopterVersionOf(coverRoll(this.seed ^ 0x6a17c35, this.score.balls));
    const swung = helicopter ? heliVersion : cutting ? ((this.spinCutAsked === 1 || this.spinCutAsked === 2 ? this.spinCutAsked : spinCutVersionOf(this.seed, this.score.balls)) === 2 ? 1 : 2) : six || version;
    // The cut off pace is met late, beside him, whichever way he plays it; a yorker he cuts the old way (`cut.ts`).
    if (shotType === 'SQUARE_CUT' && !cutting && !charging) {
      const ball = ballPosition(this.delivery!, CUT_MET), form = cutForm(version, ball.x, ball.y);
      if (form) this.meetsAt = CUT_MET;
      if (form === 'high') this.attempt = { ...this.attempt, highCut: true };
    }
    // Both let the ball come and meet it late, beside him.
    if (cutting) this.meetsAt = 1 - (swung === 1 ? SPIN_CUT_V2_MEETS_AT : SPIN_CUT_MEETS_AT) / (GAME.releaseZ - GAME.contactZ);
    this.scene.swing(shotType, this.elapsed, this.delivery!, charging, loftedNow || !!six || squareLofted, sweeping, levelled, swung, this.meetsAt, cutting, spinPulling, helicopter);
    // Kept, for a replay of it: everything the scene was told, and when.
    // Which of the strokes a replay shows it is (`REPLAY_STROKES`), if any:
    // the pull is the leg-side input neither swept nor flicked, the hook and
    // the pull off the spinner with it; the punch is the cover swipe at a ball
    // short of a length; the flick is versions two and three (off the back
    // foot), and version one for six is the Supla shot or the pick-up; the straight drive
    // along the ground is its version two; the helicopter is its own. Any other stroke a shade mistimed for four or six is `mistimed`
    // (`keepForReplay`).
    const stroke: ReplayStroke | null = charging ? 'charge' : sweeping ? 'slog' : levelled ? 'sweep'
      : shotType === 'COVER_LONG_OFF' ? (punching ? 'punch' : 'cover')
      : helicopter ? 'heli' : shotType === 'STRAIGHT' ? (lofted ? 'straight' : version === 3 ? 'drive' : null) : shotType === 'LONG_ON' ? (lofted ? 'on' : null)
      : six ? (six === 1 ? 'supla' : 'pickup') : flicking ? (version === 1 ? null : 'flick')
      : shotType === 'HOOK' || spinPulling || shotType === 'LEG' ? 'pull'
      : shotType === 'SQUARE_CUT' ? (cutting ? 'spincut' : 'cut') : shotType === 'LATE_CUT' ? 'latecut'
      : shotType === 'SCOOP' ? 'scoop' : shotType === 'REVERSE_SCOOP' ? 'reverse' : null;
    this.keptSwing = { shot: shotType, at: this.elapsed, charging, lofted: loftedNow || !!six || squareLofted, sweeping, levelled, version: swung, meets: this.meetsAt, cutting, spinPulling, helicopter, stroke };
    this.hud.select(shotType, charging);
    // The charge is judged now rather than when the ball arrives, because the
    // ball is not going to arrive: he is going down the pitch to meet it, and
    // the scene needs to know that from the first frame of his run so the ball
    // can be drawn to where he meets it rather than carrying on to the crease
    // and turning round.
    // Beaten, there is nothing to meet: the ball goes on past him to the
    // keeper's gloves, resolved when it gets there as any ball is.
    if (charging && !stepping) this.resolve();
  };
  /**
   * Confidence is only a shot outside the tutorial, where nothing is scored —
   * and it does not exist at all in Survive. A tailender walking down the pitch
   * at a man bowling at 170 is not a shot, it is a decision to be hit.
   */
  private get charged() {
    if (this.lesson >= 0) return false;
    // Full, it would be the slog sweep: the drill is for the flick.
    if (this.pickupSpin && this.sixDrill) return false;
    if (this.slogDrill || this.scoopDrill) return true;
    // The Marathon's batter earns his by settling and then playing himself in.
    if (this.marathon) return this.marathon.confident;
    return !this.hurts && this.confidence.full;
  }
  /**
   * This ball is one of the two special strokes, and the meter is full to play
   * it. Which one matters to the player and not to the meter: the charge is a
   * swipe up and the sweep is a swipe to leg, so the cue has to name it.
   */
  private set primed(value: Primed) {
    if (value === 'CHARGE') this.chargeBall = true;
    if (value === this.isPrimed) return;
    this.isPrimed = value; this.showConfidence();
    this.hud.phase(this.phase, value, this.specials);
  }
  private get primed() { return this.isPrimed; }
  private isPrimed: Primed = null;
  /**
   * Every special stroke this ball is for, in the order the cue prefers them.
   * The cue names the first; the swipe guide lights all of them, because a
   * ball on the stumps at pace can be charged or scooped and the player may
   * want the scoop.
   */
  private specials: NonNullable<Primed>[] = [];
  /** This ball was a charge and the meter was full, whatever came of it. */
  private chargeBall = false;
  /**
   * A charge that was on and did not happen is worth saying out loud. Missing it
   * silently — the same four as any other ball — leaves the player with no way
   * to tell whether the shot exists.
   */
  private get chargeMiss() {
    if (!this.chargeBall || !this.attempt || this.outcome?.advance || this.outcome?.steppedOut) return null;
    return ADVANCE.shots.includes(this.attempt.shotType) ? 'CHARGE MISTIMED' : 'THE CHARGE WANTED A DRIVE';
  }
  private showConfidence() {
    if (this.marathon) {
      const man = this.marathon.current;
      this.hud.settling(man.confidence === null
        ? { settled: false, fraction: man.settle / SETTLE.balls, balls: Math.floor(man.settle), of: SETTLE.balls, primed: null }
        : { settled: true, fraction: man.confidence / MARATHON_CONFIDENCE.full, balls: SETTLE.balls, of: SETTLE.balls, primed: this.isPrimed });
    }
    if (this.hurts) return this.hud.injury(this.health.injury, this.health.critical);
    this.hud.confidence(this.confidence.fraction, this.isPrimed);
  }
  private toggleSound = () => { this.audio.step(); this.audio.unlock(); this.hud.sound(this.audio.setting, true); this.soundSwitches(); };
  private soundSwitches() { this.hud.crowdSwitches(this.audio.crowdOn, this.audio.ambienceOn, this.audio.setting === 'off'); }
  /** What the pause sheet calls the game it pauses, and the colour it wears for it. */
  private get pauseGame(): { name: string; tone: PauseTone } {
    if (this.challenge.playing) return { name: 'Rival Match', tone: 'rivals' };
    return { name: PAUSE_NAMES[this.mode], tone: this.test ? 'test' : 'blast' };
  }
  /** What the coachmarks call the game they come before, and the colour of its dot: the mode's own, a Rival Match's orange. */
  private get coachGame(): IntroGame {
    if (this.challenge.playing) return { name: 'Rival Match', tone: 'rivals' };
    return { name: PAUSE_NAMES[this.mode], tone: this.mode === 'CLASSIC' ? 'blast' : this.mode === 'SURVIVE' ? 'survival' : this.mode === 'SUPER10' ? 'super10' : 'marathon' };
  }
  private togglePause = () => {
    if (this.phase === 'START' || this.phase === 'INNINGS_END' || this.hud.helpOpen) return;
    if (this.phase === 'PAUSED') { this.audio.unlock(); this.audio.holdCrowd(false); this.phase = this.previousPhase; this.hud.pause(false); (document.activeElement as HTMLElement | null)?.blur(); }
    else {
      // A replay is cut short, not paused: the sheet would be hidden under it.
      // So is the catch camera.
      this.stopReplay(); this.endCatchCam();
      this.input.cancel(); this.audio.stop(); this.audio.holdCrowd(true); this.previousPhase = this.phase; this.phase = 'PAUSED'; this.hud.pause(true, this.pauseGame);
      this.soundSwitches(); this.hud.cameraSwitch(this.scene.cameraId); this.hud.replaySwitch(this.replaysOn); this.hud.hapticsSwitch(hapticsWanted());
      // The arena is played at night whatever the switch says, so it has none.
      this.hud.lightsSwitch(this.test || this.super10 || this.knockout || this.scene.arenaGround ? null : this.scene.lit);
      // Twenty overs in, the Marathon can be declared — from here, and from
      // nowhere else, so it is never pressed by accident mid-ball. Before
      // that the key is there but shut, saying when it opens.
      this.hud.declareKey(!this.marathon ? 'hidden' : this.marathon.canDeclare ? 'open' : 'locked');
      // What finishing banks for the week against walking out (Figma R9).
      const weekMode = this.raceMode();
      this.hud.pauseWeek(weekMode && this.weekHeld && !this.practising ? pauseWeekView(this.weekHeld, weekMode, this.score.runs, Date.now()) : null);
      // A paused innings is the one moment in the game where nothing is waiting
      // on the player, which is the only kind of moment worth asking in.
      this.hud.offerFeedback({ pause: true });
    }
  };
  /**
   * The board, with the innings just played measured against it when there is
   * one. An innings in progress is not offered up: half an over is not a score,
   * and the board is opened between innings anyway.
   */
  /**
   * The board, in the background. Nothing waits on it: if it never answers, the
   * cover simply goes on showing whatever it was showing.
   */
  private async loadBoard() {
    const epoch = this.boardEpoch;
    const payload = await fetchBoard();
    if (this.disposed || !payload) return;
    // The cover's figure is the top row of whichever board answered, so it is
    // written either way. The held rows are not: a later fetch, or the rows a
    // claim answered with, are the newer truth and this one must not land on
    // top of them.
    void this.quoteOnCover(payload.rows);
    if (epoch !== this.boardEpoch) return;
    this.boardSeen = true;
    this.board = payload.rows;
  }

  /**
   * The cover's board widget: the player's best and where it stands — read off
   * the fifty when they are on it, and asked of the store when they are below
   * it — or, with no best yet, the board's leader and their score to chase.
   */
  /** A Blast best taken in the last two days and neither won back nor gone after, from the player's activity, for the cover. */
  private async takenLately(): Promise<CoverBoard | null> {
    if (!this.player || !readPlayer()?.name) return null;
    try {
      const activity = await fetchActivity(this.player);
      const now = Date.now();
      const answered = readAnswered();
      const beat = activity.events.find(one => one.kind === 'beat' && one.dropped !== false && one.mode === 'classic' && !one.wonBack
        && now - one.at < HEADLINE_MS && !answeredBy(one, answered));
      return beat ? { kind: 'beaten', name: beat.name, target: beat.target, place: beat.place, ago: now - beat.at } : null;
    } catch {
      return null;
    }
  }

  /** The week's line for the cover, or null: none from a build with no board, and none when the store does not answer. */
  private async coverWeek(now: number) {
    if (NO_BOARD) return null;
    const [answer, standing] = await Promise.all([fetchWeek(0), readPlayer() ? fetchMyWeek(this.player) : Promise.resolve(null)]);
    return coverWeekLine(answer, standing, now);
  }

  private async quoteOnCover(rows: readonly BoardRow[]) {
    const top = rows[0];
    const lines: CoverBoard[] = [];
    // Somebody who took the player's best in the last day leads: it is the
    // one line on the cover that is about them, and it has a way to answer.
    const taken = await this.takenLately();
    if (this.disposed) return;
    if (taken) lines.push(taken);
    if (this.best > 0) {
      const at = rows.findIndex(row => ownsHandle(row.handle, this.player));
      let rank: number | null = at >= 0 ? at + 1 : null;
      if (rank === null && readPlayer()) rank = (await fetchStanding(this.player, 'classic'))?.rank ?? null;
      if (this.disposed) return;
      lines.push({ kind: 'best', runs: this.best, rank });
    }
    if (top && !ownsHandle(top.handle, this.player)) lines.push({ kind: 'top', runs: top.runs, name: top.name });
    // The latest score on the board made in the last day, by somebody else:
    // the line that says the board is alive.
    const now = Date.now();
    const recent = rows.filter(row => row.at && now - row.at < RECENT_MS && !ownsHandle(row.handle, this.player))
      .sort((a, b) => (b.at ?? 0) - (a.at ?? 0))[0];
    if (recent) lines.push({ kind: 'recent', runs: recent.runs, name: recent.name, ago: now - (recent.at ?? now) });
    // The Weekly Slogger's line (Figma R3): one more line the widget turns
    // over, first in the week's final hours and on the morning a Slogger is crowned.
    const week = await this.coverWeek(now);
    if (this.disposed) return;
    if (week) {
      if (week.first) lines.unshift({ kind: 'week', week });
      else lines.splice(Math.min(lines.length, taken ? 2 : 1), 0, { kind: 'week', week });
    }
    if (lines.length && !this.coverChallenge) this.hud.coverBoard(lines);
  }

  /** The Test fifty, the same way. The cover quotes the other one, not this. */
  private async loadSurviveBoard() {
    const epoch = this.surviveEpoch;
    const payload = await fetchSurviveBoard();
    if (this.disposed || !payload || epoch !== this.surviveEpoch) return;
    this.surviveSeen = true;
    this.surviveRows = payload.rows;
  }

  /**
   * The board, opened. The sheet goes up straight away saying it is fetching,
   * rather than the button doing nothing for a second and then a screen
   * appearing — and if the fetch fails it says so instead of showing an empty
   * fifty or, worse, fifty invented names.
   */
  /**
   * The play key.
   *
   * What it does is start the game, except when the stories are due
   * (`whatsNewDue`: the first two visits after the update), where it stops for them. The stories are counted here rather
   * than when they are closed, because a player who skips on the first card has
   * still been shown them — counting on the way out would show the same cards
   * to the same person for ever.
   *
   * The board's own What's New key does not count against it: somebody who went
   * looking has not used up one of the two they are given.
   */
  private play = () => {
    const go = () => (this.locked ? this.walkOut() : this.modes());
    // A build with nothing but one mode in it has no update to tell.
    if (NO_BOARD || !whatsNewDue()) return go();
    // The recap's story waits for the player's year: one under the line is not
    // told their recap is here, and is not counted as told.
    if (STORIES.some(one => one.sunset) && !this.recapReady()) return go();
    if (STORIES.some(one => one.sunset)) this.warmRecap();
    markWhatsNewShown();
    // Put away, or moved on from by themselves, the Super10 film's stories land on its poster.
    const told = STORIES.some(one => one.opens === 'super10') && SUPER10_OPEN && !SUPER10_ONLY;
    // And Super Knockout's on its poster, the same way.
    const knockout = STORIES.some(one => one.opens === 'knockout') && KNOCKOUT_OPEN;
    this.showStories('intro', () => (this.locked ? this.walkOut() : this.modes(told ? 'SUPER10' : knockout ? 'KNOCKOUT' : lastMode())));
  };

  /**
   * PLAY SUPER KNOCKOUT under the last card of its story: the stories put away
   * and the Knockout home opened over Choose a mode, its poster in front, so
   * its back key lands where the card on Choose a mode would have. From the
   * board in the middle of an innings, or where the mode is not played, it
   * only puts them away.
   */
  private knockoutFromStory(shown: () => void) {
    const between = (this.phase === 'START' || this.phase === 'INNINGS_END') && KNOCKOUT_OPEN && !this.matchPlay && !this.lobbyScreen?.open;
    if (between) this.hud.onStoriesDone = null;
    shown();
    if (!between) return;
    this.modes('KNOCKOUT');
    this.openKnockout();
  }

  /**
   * SEE THIS WEEK under the last card of the Weekly Slogger's story: the
   * stories put away and the weekly board opened over Choose a mode, where its
   * back key lands. From the board in the middle of an innings it only puts
   * them away.
   */
  private weekFromStory(shown: () => void) {
    const between = this.phase === 'START' || this.phase === 'INNINGS_END';
    if (between) this.hud.onStoriesDone = null;
    shown();
    if (!between) return;
    this.modes();
    void this.openWeek(0, 'story');
  }

  /**
   * OPEN MY RECAP under the year recap's story: the stories put away, and the
   * recap opened over whatever they were going on to (Choose a mode, from the
   * cover's PLAY), which is where closing it lands. From the board in the
   * middle of an innings it only puts them away.
   */
  private recapFromStory(shown: () => void) {
    const between = this.phase === 'START' || this.phase === 'INNINGS_END';
    shown();
    if (between) void this.openRecapDoor('story');
  }

  private recapOpen = false;
  private recapWarm = false;
  /**
   * The recap's code, faces, renderer and song fetched while a door to it is
   * on screen, not on the tap: opened cold it took seconds to come up, the
   * owner found on a phone (1 December 2026).
   */
  private warmRecap() {
    if (!RECAP_DOOR || NO_BOARD || this.recapWarm || !this.recapHere()) return;
    this.recapWarm = true;
    this.audio.warm('recap');
    void import('./ui/Recap').then(m => m.warmRecap()).catch(() => undefined);
    if (hasYear(this.ownYear)) void import('./ui/RecapSeason').catch(() => undefined);
    else void import('./ui/RecapPreview').catch(() => undefined);
  }
  /** The player's own year, once the store has answered with one (`askYear`). */
  private ownYear: OwnYear | null = null;
  private yearAsk: Promise<OwnYear | null> | null = null;
  /**
   * Asks the store for the player's own year as the page loads, in December
   * (`RECAP_DOOR`). Once it has answered, the recap's card goes up on Choose
   * a mode and its story is told at PLAY, the same for every player: one past
   * the line (`RECAP_LINE`) opens their recap, and one under it, a new player
   * included, finds there is not much to show yet (`openRecapEarly`), never a
   * recap of zeros.
   * Never from a private window, whose id is gone with the tab, or a build
   * with no board.
   */
  private async askYear(): Promise<OwnYear | null> {
    if (!RECAP_DOOR || NO_BOARD || !this.canRegister || !this.player) return null;
    const year = await fetchOwnYear(this.player, RECAP_YEAR);
    // Not answered, the card stays away: an outage never tells anybody they have no recap.
    if (this.disposed || !year) return null;
    this.ownYear = year;
    this.hud.showRecapCard(true);
    if (this.phase === 'START' && document.getElementById('modes')?.classList.contains('hidden') === false) this.warmRecap();
    return year;
  }
  private recapEarly: (() => void) | null = null;
  /**
   * The not-much-yet screen behind the story and the card (`recapEarlyMarkup`):
   * for a player the store answered with a year under the line, a few innings
   * in or none at all. One key to play, which walks out to a Blast, and LATER.
   */
  private openRecapEarly(kind: 'few' | 'new') {
    if (this.recapEarly) return;
    track(`recap-early-open-${kind}`, 'Opened the not-this-year recap screen');
    this.recapEarly = this.hud.openRecapEarly(kind, {
      play: () => { this.recapEarly = null; this.playFromRecap(); },
      close: () => { this.recapEarly = null; track('recap-early-later', 'Put the not-this-year recap screen away'); },
    });
  }
  /** PLAY on the not-much-yet screen: Choose a mode put away and out to a Blast. */
  private playFromRecap() {
    track('recap-early-play', 'Played from the not-much-yet recap screen');
    this.recapEarly?.(); this.recapEarly = null;
    if (this.phase !== 'START' && this.phase !== 'INNINGS_END') return;
    this.hud.closeModes();
    this.choose('CLASSIC');
  }
  /** Whether the recap itself is to be had: the player's year past the line, or `?recapdoor=1`'s sample. */
  private recapHere(): boolean {
    return !RECAP_EARLY_ASKED && (hasYear(this.ownYear) || RECAP_ASKED);
  }
  private recapReady(): boolean {
    return !!this.ownYear || RECAP_ASKED || !!RECAP_EARLY_ASKED;
  }
  /**
   * The player's own season, as posters: their year, where their best stands,
   * the year's totals, their name and face, what they have on in the Dressing
   * Room and the next kit and bat they can earn there.
   */
  private async ownSeason(year: OwnYear & { record: NonNullable<OwnYear['record']> }) {
    const { seasonPosters, seedOf } = await import('./ui/RecapSeason');
    const me = readPlayer(), look = this.myLook(), record = this.dressingRecord();
    // Super Knockout keeps its own record, all of it this year's: the one the Knockout home reads, or asked for once.
    const ko = (this.knockoutStanding ?? (this.player ? await readKnockoutStanding(this.player).catch(() => null) : null))?.career ?? null;
    const posters = seasonPosters({
      knockout: ko ? { played: ko.played, wins: ko.wins, points: ko.points } : null,
      year: year.year, name: me?.name ?? null, record: year.record,
      kitNow: look.outfit.id, batNow: look.bat.id, guardNow: look.guard.id,
      standings: year.standings, totals: year.totals,
      nextKit: nextUp(OUTFITS.map(one => one.id), id => outfitSteps(id, record)),
      nextBat: nextUp(BATS.map(one => one.id), id => batSteps(id, record)),
      seed: seedOf(this.player ?? ''), now: Date.now(),
    });
    return { posters, avatar: avatarSrc(me?.avatar ?? 0), name: me?.name ?? '' };
  }
  /**
   * The year recap, opened from one of its doors with its song under it, and
   * the screen's own music back when it is closed: the player's own year, or,
   * behind `?recapdoor=1` for a player with none, the preview's big season.
   */
  private async openRecapDoor(from: 'story' | 'card') {
    if (this.recapOpen) return;
    this.recapOpen = true;
    try {
      // Under the line, either door opens the not-much-yet screen and never a recap.
      if (RECAP_EARLY_ASKED) { this.recapOpen = false; this.openRecapEarly(RECAP_EARLY_ASKED); return; }
      const year = this.ownYear ?? await this.yearAsk;
      if (!hasYear(year) && !RECAP_ASKED) {
        this.recapOpen = false;
        if (year) this.openRecapEarly((year.record?.innings ?? 0) > 0 ? 'few' : 'new');
        return;
      }
      const real = hasYear(year);
      track(`recap-${from}-open`, 'Opened the year recap');
      const [{ openRecap }, season] = await Promise.all([
        import('./ui/Recap'),
        hasYear(year) ? this.ownSeason(year) : import('./ui/RecapPreview').then(m => m.sampleSeason()),
      ]);
      const { posters, avatar, name } = season;
      await openRecap(this.appRoot, posters, {
        // Crossed over, the cover's music fading out under the recap's and back.
        avatar, name, music: on => this.audio.music(on ? 'recap' : 'cover', 700),
        // Where the set loses people: the furthest poster reached, `recap-furthest-season` for all eleven.
        // Kabir's sample season behind `?recapdoor=1` is somebody looking, not a player's year, and counts none of it.
        onClose: furthest => { this.recapOpen = false; if (real) track(`recap-furthest-${furthest}`, 'How far into the year recap'); },
        // SHARE on a poster, or SHARE MY SEASON (`season`), and what came of it.
        onShare: (poster, how) => { if (real) track(`recap-share-${poster.id}-${how}`, 'Shared from the year recap'); },
      });
    } catch (error) {
      this.recapOpen = false;
      console.error('The year recap could not be opened.', error);
    }
  }


  /**
   * PLAY SUPER10 under the Super10 film: the stories put away and straight out
   * to a Super10 innings, Choose a mode passed by. Opened from the board in
   * the middle of an innings, it only puts them away: no innings is walked
   * out on for it.
   */
  private playFromStory(shown: () => void) {
    const between = (this.phase === 'START' || this.phase === 'INNINGS_END') && SUPER10_OPEN;
    if (between) this.hud.onStoriesDone = null;
    shown();
    if (between) this.choose('SUPER10');
  }

  /**
   * SEE WHO'S ONLINE under the Rivals film: the stories put away and Rival
   * Matches opened over Choose a mode, Around now at its head, so its back key
   * lands where every other way into it does. From the board in the middle of
   * an innings it only puts them away.
   */
  private rivalsFromStory(shown: () => void) {
    const between = this.phase === 'START' || this.phase === 'INNINGS_END';
    if (between) this.hud.onStoriesDone = null;
    shown();
    if (!between) return;
    this.modes();
    void this.showChallenges();
  }

  /** The update's stories, and whatever happens when they are done with. */
  private showStories(where: StoriesWhere, then: (() => void) | null = null) {
    this.mark(`whatsnew-${where}`, 'What\'s new opened');
    this.hud.onStoriesDone = then;
    this.hud.stories(where, where === 'intro' && this.locked);
  }

  /** The Weekly Slogger Leaderboard as last answered, by weeks back, and the player's own week on each. */
  private weekAnswers: Partial<Record<WeekAgo, WeekAnswer>> = {};
  private weekMine: Partial<Record<WeekAgo, PlayerWeek>> = {};
  private weekResults: Partial<Record<WeekAgo, WeekResult | null>> = {};
  /** The week on the board's screen. */
  private weekAgo: WeekAgo = 0;

  /** The handle the week's rows are matched against: a named player's alone. */
  private weekHandle(): string | null {
    return readPlayer() && this.player ? handleOf(this.player) : null;
  }

  /** The reigning Slogger of the Week's handle, whose face carries the gold badge; `?crown=1` puts it on the player. */
  private get slogger(): string | null { return CROWN_ASKED ? this.weekHandle() : reigningSlogger(); }
  private get reigning(): boolean { const you = this.weekHandle(); return !!you && you === this.slogger; }

  /** The weekly race on My profile (AB1): from what is held, then from the store; nothing for a player with no name. */
  private async askProfileWeek() {
    const player = this.player;
    const draw = () => {
      const view = profileWeekView(this.weekMine[0] ?? null, Date.now());
      this.hud.statsWeek(view && CROWN_ASKED ? { ...view, ...CROWN_COUNT } : view);
    };
    this.weekTurned();
    if (NO_BOARD || !this.weekHandle()) { this.hud.statsWeek(null); return; }
    draw();
    // The board with it: whose week it is, for the badge.
    const [mine] = await Promise.all([fetchMyWeek(player, 0), fetchWeek(0)]);
    if (this.disposed || !mine || !this.statsPage || this.player !== player) return;
    this.weekMine[0] = mine;
    draw();
  }

  /** A week's answer as held, the player's own row brought up to their standing (`withStanding`). */
  private weekHeldAnswer(ago: WeekAgo): WeekAnswer | null {
    const handle = this.weekHandle(), named = readPlayer(), worn = this.myLook();
    return withStanding(this.weekAnswers[ago] ?? null, this.weekMine[ago] ?? null, handle && named
      ? { handle, name: named.name, avatar: named.avatar, look: { kit: worn.outfit.id, bat: worn.bat.id } } : null);
  }

  /** The week held is over and settled: everything held is a week out, and is let go for the store to say again. */
  private weekTurned() {
    const held = this.weekAnswers[0];
    if (!held || Date.now() < held.board.endsAt + GRACE_MS) return;
    this.weekAnswers = {}; this.weekMine = {}; this.weekResults = {};
    forgetWeek();
  }

  private weekTurnTimer = 0;
  /**
   * The board left open over Sunday midnight: drawn again as the week closes,
   * and again once its Slogger is named, the edge's copy of the old week let
   * run out a few times over.
   */
  private watchWeek(tries = 6) {
    window.clearTimeout(this.weekTurnTimer);
    const held = this.weekAnswers[0], now = Date.now();
    if (!held || this.weekAgo !== 0 || !this.hud.weekOpen) return;
    const ends = held.board.endsAt, turn = now < ends ? ends : ends + GRACE_MS;
    const late = now >= turn;
    if (turn - now > 3_600_000 || (late && tries <= 0)) return;
    this.weekTurnTimer = window.setTimeout(() => {
      if (this.disposed || this.weekAgo !== 0 || !this.hud.weekOpen) return;
      void this.openWeek(0, 'turn').then(() => this.watchWeek(late ? tries - 1 : tries));
    }, late ? 15_000 : turn - now + 1500);
  }

  /** What the race's results say about the tabs: a week's own result, and the one before it. */
  private noteWeek(ago: WeekAgo, answer: WeekAnswer) {
    this.weekAnswers[ago] = answer;
    if (ago > 0) this.weekResults[ago] = answer.result;
    if (ago < 2) this.weekResults[(ago + 1) as WeekAgo] = answer.last;
  }

  /** The mode PLAY on the week's board walks out to: the race mode played last, the Blast otherwise. */
  private weekMode(): GameMode {
    const last = lastMode();
    return last === 'MARATHON' ? 'MARATHON' : last === 'SUPER10' ? 'SUPER10' : 'CLASSIC';
  }

  // ── The week in the game (Figma "Weekly Leaderboard", section R) ──────────

  /** The player's week as the store said it when this innings began: what the chip and the pause card measure against. */
  private weekHeld: PlayerWeek | null = null;
  /** What the innings was worth at the last ball, and the pop a band crossed owes the dead ball. */
  private weekPoints = 0;
  private weekPopDue: string | null = null;
  /** The innings the end card's widget is waiting on, and its patience. */
  private weekPostFor: number | null = null;
  /** Where the widget stands: the end card, or a Rival Match's room. */
  private weekWhere: 'card' | 'room' = 'card';
  private weekWaitTimer = 0;
  /** When this innings began and ended by this device's clock: one across Sunday midnight opens the new week, and one that ended in the week still counts for it. */
  private weekBegan: number | null = null;
  private weekEnded: number | null = null;

  /**
   * The mode in the Weekly Slogger race this innings is batted in, or null:
   * the Blast, the Test Marathon and Super10, a Rival Match in either of the
   * two it is played in too (its innings count toward the career, so the week
   * takes them), never the tutorial, a demo or a Super Knockout room.
   */
  private raceMode(): WeekMode | null {
    const mode = this.careerMode;
    if (NO_BOARD || !isWeekMode(mode) || this.lesson >= 0 || this.demoing || this.knockout || this.matchPlay) return null;
    return mode;
  }

  /**
   * An innings starting: the chip under the scoreboard (R4), for a named
   * player in a mode in the race, drawn once the store has said where their
   * week stands. Practice says it earns nothing; a guest sees none.
   */
  private startWeek() {
    this.weekPoints = 0; this.weekPopDue = null;
    this.weekBegan = Date.now(); this.weekEnded = null;
    const mode = this.raceMode();
    // The store sees it start, named or not, or the week takes nothing from it (`server/week-guard.ts`).
    if (mode && this.player && this.canRegister && !this.practising) this.inningsStart.begin(this.player, mode); else this.inningsStart.stop();
    if (!mode || !readPlayer() || !this.canRegister) { this.weekHeld = null; this.hud.weekChip(null); return; }
    if (this.practising) { this.weekHeld = null; this.hud.weekChip(weekChip({ standing: null, mode, runs: 0, now: Date.now(), practice: true })); return; }
    this.hud.weekChip(null);
    const innings = this.innings;
    void fetchMyWeek(this.player, 0, true).then(standing => {
      if (this.disposed || this.innings !== innings || this.phase === 'INNINGS_END' || this.phase === 'START') return;
      this.weekHeld = standing;
      const chip = weekChip({ standing, mode, runs: this.score.runs, now: Date.now() });
      this.weekPoints = chip?.points ?? 0;
      this.hud.weekChip(chip);
    });
  }

  /** Told once a visit for a mode and a week, so a restart is not asked again. */
  private readonly weekLateTold = new Set<string>();
  /** A Blast picked in place of an innings not yet begun: no restart, no innings walked out on. */
  private weekSwapping = false;
  /**
   * Sunday night, before the first ball of a Test Marathon or a Super10 that
   * will likely end after the week does (AD7): the bowler held while a card
   * says it counts for next week and offers a Blast. It never stops anybody.
   * A named player's alone, and not in a Rival Match, whose other player is
   * waiting, nor under `?debug=1`, whose checks run at any hour, unless
   * `?sunday=` asks. Says whether it is up; `then` goes on with the innings.
   */
  private weekLate(then: () => void): boolean {
    const mode = this.raceMode();
    if (!mode || !readPlayer() || !this.canRegister || this.practising || this.challenge.playing || (this.debug && !SUNDAY_ASKED)) return false;
    const now = Date.now(), view = weekLateView(mode, now), told = `${weekEnd(weekOf(now))}:${mode}`;
    if (!view || this.weekLateTold.has(told)) return false;
    this.weekLateTold.add(told);
    this.mark('week-late', 'Told an innings will likely count for next week');
    this.bannerUntil = Number.POSITIVE_INFINITY;
    this.hud.weekLate(view, blast => {
      this.bannerUntil = this.elapsed;
      this.mark(blast ? 'week-late-blast' : 'week-late-bat', blast ? 'Played a Blast before the week closed' : 'Batted on for next week');
      if (!blast) { then(); return; }
      this.weekSwapping = true;
      try { this.choose('CLASSIC'); } finally { this.weekSwapping = false; }
    });
    return true;
  }

  /** `?sunday=1`'s keys: the week's last night, each piece by itself over a made-up week. Nothing is sent or remembered. */
  private previewSunday(at: number) {
    const week = '2026-12-21', ends = weekEnd(week), minutes = (n: number) => ends + n * 60_000;
    const named = readPlayer(), handle = this.weekHandle() ?? 'you';
    const row = (place: number, name: string, avatar: number, points: number, days: number): WeekAnswer['board']['rows'][number] =>
      ({ place, handle: place === 3 ? handle : `sunday-${place}`, name, avatar, points, days, hundreds: 0, crownable: days > 2, crowns: 0 });
    const standing: PlayerWeek = {
      week, endsAt: ends, points: 269, innings: 257, finish: 12, best: 0, finished: 6, counted: [], today: [], days: 3, place: 3, of: 9, behind: 9,
      crown: { named: true, days: 3, career: true, can: true }, crowns: 0, top3: 0,
    };
    if (at < 2) { this.hud.weekLate(weekLateView(at ? 'super10' : 'marathon', minutes(at ? -14 : -40))!, () => undefined); return; }
    if (at === 2) { this.hud.sundayPiece({ chip: weekChip({ standing, mode: 'classic', runs: 86, now: minutes(-20) })! }); return; }
    if (at === 3) {
      const rows = [row(1, 'Riya', 1, 414, 5), row(2, 'Kabir', 2, 278, 4), row(3, named?.name ?? 'You', named?.avatar ?? 0, 269, 3),
        row(4, 'Ishan', 3, 230, 2), row(5, 'Meera', 4, 198, 2), row(6, 'Shreyas', 5, 160, 2), row(7, 'Arjun', 1, 125, 1), row(8, 'Dev', 2, 92, 1), row(9, 'Sana', 3, 70, 1)];
      this.weekAgo = 0;
      this.hud.weekBoard(weekScreenView({
        ago: 0, answer: { board: { week, endsAt: ends, closed: true, rows, of: rows.length }, result: null, last: null }, state: 'ready', standing,
        you: { handle, avatar: named?.avatar ?? 0 }, results: {}, play: 'PLAY THE BLAST', now: minutes(1),
      }));
      return;
    }
    const next = weekOf(minutes(5)), gain = gainOf(cleanWeek(null, next), { mode: 'marathon', total: 194, at: minutes(4), newBest: false }).gain;
    const post: WeekPost = {
      week: next, endsAt: weekEnd(next), mode: 'marathon', runs: 194, points: gain.points, kept: true, newBest: false, total: gain.gained, gained: gain.gained,
      days: 1, place: 1, of: 1, was: null, gain, crown: { named: true, days: 1, career: true, can: false },
    };
    this.hud.sundayPiece({ end: endWeekView({ post, sending: false, guest: false, now: minutes(4), began: minutes(-35), ended: minutes(4) })! });
  }

  /** After each ball: the chip moved on, and a band crossed that adds to the week owed its pop at the dead ball (R5). */
  private weekBall() {
    const mode = this.raceMode();
    if (!mode || !this.weekHeld || this.practising) return;
    const chip = weekChip({ standing: this.weekHeld, mode, runs: this.score.runs, now: Date.now() });
    if (chip && chip.counts && chip.points > this.weekPoints) this.weekPopDue = chipPop(this.weekPoints, chip.points);
    this.weekPoints = chip?.points ?? 0;
    this.hud.weekChip(chip);
  }

  /** The pop, once the ball is dead and any fifty or hundred has had the screen: gold once, one tick in the hand. */
  private weekPopNow() {
    const pop = this.weekPopDue;
    this.weekPopDue = null;
    if (!pop || this.phase === 'INNINGS_END') return;
    this.hud.weekPop(pop);
    buzz(12);
  }

  /** The store's answer for the innings on the end card: the widget drawn from it (R7, R8), or put away when there is none. */
  private weekPosted(post: WeekPost | WeekHeld | null) {
    if (this.phase !== 'INNINGS_END') return;
    this.hud.weekEnd(post && isWeekMode(post.mode) ? endWeekView({ post, sending: false, guest: !readPlayer(), now: Date.now(), began: this.weekBegan, ended: this.weekEnded }) : null, this.weekWhere);
    // Its patience is let go only once the answer is on the card.
    this.weekPostFor = this.innings;
    window.clearTimeout(this.weekWaitTimer);
    if (post) forgetWeek();
  }

  /** What the store says of the weekly rewards, taken up: what they own, and the room and its card if either is on screen. */
  private takeRewards(news: RewardNews | undefined) {
    if (!news || !noteRewards(this.player, news) || this.dressingPreview) return;
    this.dressing?.update({ record: this.dressingRecord() });
    if (this.hud.modesOpen) this.hud.modesFill(this.modeSelectView());
  }

  /** The Champion's Locker opening, `kept` of its six won for good: the last one kept on him or in his hands, with the rest of the set. */
  private lockerMoment(kept: number): UnlockItem {
    const last = rewardsBy('crowns')[Math.min(kept, 6) - 1], look = this.myLook();
    const kit = outfitOf(last?.shelf === 'kit' ? last.id : 'prism'), bat = batOf(last?.shelf === 'bat' ? last.id : 'supernova');
    return { moment: { kind: 'kit', from: { ...look.outfit, glow: '#FFC24B' }, to: { ...kit, glow: '#FFC24B' }, bat, guard: look.guard }, locker: { kept, bat: bat.id } };
  }

  /**
   * What a week just closed brought, on Choose a mode once its end screen is
   * put away: the Champion's Locker for its Slogger, once a week, and after
   * it whatever a top three finish has earned (`celebrateUnlocks`).
   */
  private weekRewardsDue() {
    if (!this.hud.modesOpen || this.hud.noticesOpen || this.weekOverUp || this.unlock || this.dressing || this.practising || this.demoing) return;
    const counts = heldRewards(this.player), week = this.weekAnswers[0]?.last?.week;
    if (counts.champion && week && readStored(CHAMPION_KEY) !== week) {
      this.playUnlocks([this.lockerMoment(counts.crowns)], false, () => {
        writeStored(CHAMPION_KEY, week);
        const kept = rewardsBy('crowns').filter(one => rewardKept(one, counts)).map(one => seenKey(one.shelf, one.id)), held = readDressing();
        // The pieces kept have their moment here, with the rest.
        writeDressing({ ...held, seen: [...new Set([...held.seen, ...kept])], shown: [...new Set([...held.shown, ...kept])] });
        this.dressingMark('champion-locker', 'The Champion’s Locker opened for the week’s Slogger');
      });
      return;
    }
    this.celebrateUnlocks();
  }

  /** The week's card on Choose a mode: drawn as fetching, then from the store's answers. */
  private async askWeek() {
    if (NO_BOARD || !document.getElementById('modes-week')) return;
    this.weekTurned();
    const you = this.weekHandle();
    const draw = (state: 'ready' | 'loading' | 'offline') => this.hud.modesWeek(weekCardView({
      answer: this.weekHeldAnswer(0), standing: you ? this.weekMine[0] ?? null : null, you, state, now: Date.now(),
    }));
    draw('loading');
    const [answer, mine] = await Promise.all([fetchWeek(0), you ? fetchMyWeek(this.player, 0) : Promise.resolve(null)]);
    if (this.disposed) return;
    if (answer) this.noteWeek(0, answer);
    if (mine) { this.weekMine[0] = mine; this.takeRewards(mine.rewards); }
    draw(answer ? 'ready' : 'offline');
    this.refreshBell();
    if (!answer?.last || !you) return;
    // Their own line for the week just closed, once a visit: its end screen, and its row on Notifications.
    if (this.weekMine[1]?.week !== answer.last.week) {
      const last = await fetchMyWeek(this.player, 1);
      if (this.disposed || !last) return;
      this.weekMine[1] = last;
      // Asked after the week was settled, so its crown and its top three are in it, whichever answer came first above.
      if (last.rewards) this.takeRewards({ ...last.rewards, days: this.weekMine[0]?.rewards?.days ?? 0, week: answer.board.week });
      // And what is held from before it was settled is let go, or it would be read back as news.
      forgetWeek();
      this.refreshBell();
    }
    this.weekOverDue(answer.last);
    this.weekRewardsDue();
  }

  /**
   * The week's end (P2 to P6): the first visit of a new week, once the week
   * before has been settled, shows one screen by where the player finished
   * it, and never again for that week. Nothing for a player with no name or
   * no points that week: they have only the strip.
   */
  private weekOverDue(result: WeekResult) {
    if (readStored(WEEK_OVER_KEY) === result.week || this.weekOverUp || !this.hud.modesOpen || this.hud.noticesOpen) return;
    const view = this.weekOverView(result);
    if (!view) return;
    writeStored(WEEK_OVER_KEY, result.week);
    this.mark(`week-over-${view.kind}`, 'The week’s end screen shown');
    this.showWeekOver(view);
  }

  /** How the week just closed ended for this player, or null: no name, no points in it, or their line not in yet. */
  private weekOverView(result: WeekResult | null | undefined): WeekEndView | null {
    const handle = this.weekHandle(), named = readPlayer(), worn = this.myLook();
    if (!result || !handle || !named) return null;
    return weekEndView({ result, mine: this.weekMine[1] ?? null, you: { handle, name: named.name, avatar: named.avatar, look: { kit: worn.outfit.id, bat: worn.bat.id } } });
  }

  /** `?weekend=1`'s keys: the week's end over a made-up week, the player's kit on them. */
  private previewWeekOver(at: number) {
    const ask = WEEK_OVER_KEYS[at];
    if (!ask) return;
    const named = readPlayer(), worn = this.myLook();
    const result: WeekResult = {
      week: '2026-12-14', winner: ask.place === 1 ? 'you' : 'riya', name: ask.place === 1 ? named?.name ?? 'You' : 'Riya', avatar: ask.place === 1 ? named?.avatar ?? 0 : 1,
      points: ask.place === 1 ? 454 : 454, days: 3, look: { kit: 'crimson', bat: 'boom' }, reason: null, ranked: ask.of, crownable: 5, at: 0,
      podium: [
        { handle: ask.place === 1 ? 'you' : 'riya', name: ask.place === 1 ? named?.name ?? 'You' : 'Riya', avatar: 1, points: 454, days: 3, look: ask.place === 1 ? null : { kit: 'crimson', bat: 'boom' } },
        { handle: ask.place === 2 ? 'you' : 'kabir', name: 'Kabir', avatar: 2, points: 423, days: 3, look: { kit: 'gold', bat: 'plain' } },
        { handle: ask.place === 3 ? 'you' : 'meera', name: 'Meera', avatar: 3, points: 269, days: 2, look: { kit: 'lagoon', bat: 'venom' } },
      ],
    };
    const mine = {
      week: result.week, endsAt: weekEnd(result.week), points: ask.points, innings: ask.points, finish: 0, best: 0, finished: 6, counted: [], today: [],
      days: 3, place: ask.place, of: ask.of, behind: null, crown: { named: true, days: 3, career: true, can: true }, crowns: ask.place === 1 ? 2 : 0, top3: 2,
    };
    const view = weekEndView({ result, mine, you: { handle: 'you', name: named?.name ?? 'You', avatar: named?.avatar ?? 0, look: { kit: worn.outfit.id, bat: worn.bat.id } } });
    if (view) this.showWeekOver(view, true);
  }

  private weekOverUp: (() => void) | null = null;
  private showWeekOver(view: WeekEndView, preview = false) {
    this.weekOverUp?.();
    const done = () => { this.weekOverUp = null; };
    // Put away, what the week brought follows; not over another screen it opened.
    const after = () => { done(); if (!preview) this.weekRewardsDue(); };
    this.weekOverUp = this.hud.weekOver(view, {
      play: () => { done(); if (preview) return; this.mark('week-over-play', 'Played on from the week’s end'); this.hud.closeNotices(); this.hud.closeStats(); this.hud.closeModes(); this.choose(this.weekMode()); },
      close: after,
      see: () => { done(); this.hud.closeNotices(); void this.openWeek(1, 'over'); },
      share: (card, picture) => {
        if (!preview) this.mark(card.kind === 'winner' ? 'week-over-share' : 'week-over-share-podium', card.kind === 'winner' ? 'Shared Slogger of the Week' : 'Shared a top three finish in the week');
        return this.hud.shareWeek(card, picture);
      },
    });
  }


  /** The Weekly Slogger Leaderboard, on the week `ago` weeks back: drawn at once from what is held, then from the store. */
  private async openWeek(ago: WeekAgo, from: 'modes' | 'tab' | 'cover' | 'card' | 'over' | 'story' | 'turn' | 'profile' | 'notices') {
    const turning = from === 'turn';
    if (turning) { from = 'tab'; forgetWeek(); }
    else if (from === 'tab') this.mark(`week-tab-${ago}`, 'A week’s tab on the weekly board');
    else this.mark(from === 'modes' ? 'week-open' : `week-open-${from}`, `The weekly board opened from ${from === 'modes' ? 'Choose a mode' : from === 'cover' ? 'the cover' : from === 'over' ? 'the week’s end' : from === 'story' ? 'the What’s new story' : from === 'profile' ? 'My profile' : from === 'notices' ? 'Notifications' : 'the end card'}`);
    this.weekTurned();
    this.weekAgo = ago;
    const handle = this.weekHandle();
    const you = handle ? { handle, avatar: readPlayer()?.avatar ?? 0 } : null;
    const idle = ['START', 'INNINGS_END'].includes(this.phase);
    const play = idle ? { CLASSIC: 'PLAY THE BLAST', MARATHON: 'PLAY TEST MARATHON', SUPER10: 'PLAY SUPER10' }[this.weekMode() as 'CLASSIC' | 'MARATHON' | 'SUPER10'] : null;
    const draw = (state: 'ready' | 'loading' | 'offline') => {
      if (this.disposed || this.weekAgo !== ago) return;
      if (from === 'tab' && !this.hud.weekOpen) return;
      this.hud.weekBoard(weekScreenView({
        ago, answer: this.weekHeldAnswer(ago), state, standing: you ? this.weekMine[ago] ?? null : null, you,
        results: this.weekResults, play, now: Date.now(),
      }));
    };
    draw(this.weekAnswers[ago] ? 'ready' : 'loading');
    from = 'tab';
    const [answer, mine] = await Promise.all([fetchWeek(ago), you ? fetchMyWeek(this.player, ago) : Promise.resolve(null)]);
    if (answer) this.noteWeek(ago, answer);
    if (mine) this.weekMine[ago] = mine;
    draw(answer ? 'ready' : this.weekAnswers[ago] ? 'ready' : 'offline');
    if (!turning) this.watchWeek();
    // The tabs' lines want the weeks behind this one: one ask, after the board is up.
    if (ago === 0 && this.weekResults[2] === undefined) {
      const behind = await fetchWeek(1);
      if (behind) { this.noteWeek(1, behind); draw('ready'); }
    }
  }

  private showBoard = () => {
    this.mark('board-open', 'Board opened');
    // Mid-innings the board is a distraction with a ball on its way, so it
    // pauses first, the way the instructions do. The pause card is still behind
    // it when the sheet is put away, which is the point.
    if (!['START', 'PAUSED', 'INNINGS_END'].includes(this.phase)) this.togglePause();
    // The board a player asks for is the board for the innings they are in. The
    // other one is a tab away, and never the one they land on.
    this.boardActions = false;
    if (this.marathoning) return this.openMarathon(this.marathonLadder);
    this.openBoard(this.surviving ? 'survive' : this.super10 ? 'super10' : 'classic', 'best');
  };

  /**
   * The questionnaire, opened.
   *
   * Mid-innings it pauses first, the same way the board and the instructions do:
   * a ball is on its way, and a screen that goes up in front of one is a wicket
   * nobody played a shot at. The pause card is still behind it when the form is
   * put away, which is the point.
   *
   * What the answers carry with them is assembled here rather than in the form,
   * because this is the object that knows it: which innings was played, what it
   * came to, what the best is, and how many days this browser has been coming
   * back. None of it is asked as a question — a question whose answer is already
   * on the machine is a screen somebody has to tap through for nothing.
   */
  private openFeedback = (from: 'cover' | 'card' | 'pause') => {
    this.mark(`feedback-${from}`, `Feedback opened from the ${from}`);
    if (!['START', 'PAUSED', 'INNINGS_END'].includes(this.phase)) this.togglePause();
    openFeedback({
      root: this.hud.viewport,
      playerId: this.player,
      context: this.feedbackContext(),
      onDone: () => {
        // Answered, and the links go; waved away, and they stay where they were.
        if (feedbackGiven()) this.hud.offerFeedback({ cover: false, card: false, pause: false });
      },
    });
  };

  /** The star prompt, while it is up. */
  private ratingPrompt: RatingPrompt | null = null;
  /** Whether the stars have been put up this visit. Once a visit is the most they ask. */
  private ratingAsked = false;

  /**
   * The innings, counted toward when to ask for stars, and the stars asked for
   * if this is the moment (`nextAsk` decides; see `game/rating.ts`).
   *
   * Counted here rather than at the start for the career's reason: an innings
   * walked out on is not one anybody has an opinion of yet. Practice is left out
   * of the count as it is left out of the career, and a demo room is nobody's.
   */
  private rateThisInnings() {
    if (this.practising || this.demoing) return;
    const mode: RatedMode = this.challenge.playing ? 'rivals' : this.careerMode;
    const memory = counted(readMemory(), mode);
    writeMemory(memory);
    const ask = nextAsk(memory, {
      mode, practice: false, askedThisVisit: this.ratingAsked, formGiven: feedbackGiven(), now: Date.now(),
    });
    if (!ask) return;
    const innings = this.innings;
    window.setTimeout(() => {
      // Still on this innings' card. Played again, or gone to the picker, and
      // the moment has passed; it is asked at the next one instead.
      if (this.disposed || this.innings !== innings || this.phase !== 'INNINGS_END') return;
      // An unlock is this innings' moment; the stars wait for another, and for the password sheet.
      if (this.unlock || this.hud.passwordOpen) return;
      this.showRating(ask.thing, ask.moment);
    }, RATING_DELAY_MS);
  }

  /** The stars, up. Also the debug hook's way in, for `rating-check.mjs`. */
  private showRating(thing: RatedThing, moment: RatingMoment) {
    this.putRatingAway();
    this.ratingAsked = true;
    const ref = mintRef();
    track(`rating-ask-${thing}`, `Stars asked for: ${thing}`);
    this.ratingPrompt = askRating({
      root: this.hud.viewport,
      thing,
      onRate: (stars, changed) => {
        // Remembered as rated before it is sent, and whatever the send says: a
        // rating lost to a dead connection is a pity, but asking again somebody
        // who has already given one is the thing that makes people stop.
        writeMemory(rated(readMemory(), thing, Date.now()));
        // A mark changed after it was sent is counted as a change rather than as
        // a second rating, which the counts of each mark could not take back.
        if (changed) track('rating-changed', `Rating of ${thing} changed`);
        else track(`rating-${thing}-${stars}`, `Rated ${thing}: ${stars} stars`);
        void sendFeedback({
          playerId: this.player, answers: {}, suggestion: '', context: this.feedbackContext(),
          rating: { stars, thing, moment, ref },
        });
      },
      onMore: stars => {
        this.ratingPrompt = null;
        openFeedback({
          root: this.hud.viewport,
          playerId: this.player,
          context: this.feedbackContext(),
          followUp: { stars, thing, moment, ref },
        });
      },
      onDismiss: () => {
        writeMemory(dismissed(readMemory(), Date.now()));
        track('rating-dismissed', 'Stars waved away');
      },
    });
  }

  /**
   * The stars as `?rate=1` puts them up: the real sticker and the real
   * follow-up, sending nothing and remembering nothing, so they can be asked
   * for again and again and nobody's answers or counts are touched.
   */
  private previewRating(thing: RatedThing) {
    this.putRatingAway();
    this.ratingPrompt = askRating({
      root: this.hud.viewport,
      thing,
      onRate: () => {},
      onMore: stars => {
        this.ratingPrompt = null;
        openFeedback({
          root: this.hud.viewport,
          playerId: this.player,
          context: this.feedbackContext(),
          followUp: { stars, thing, moment: thing === 'game' ? 'innings' : 'mode', ref: mintRef() },
          preview: true,
        });
      },
      onDismiss: () => {},
    });
  }

  private putRatingAway() {
    this.ratingPrompt?.close();
    this.ratingPrompt = null;
  }

  /** What rides along with the answers, none of it asked. */
  private feedbackContext(): FeedbackContext {
    const { held } = readVisits();
    return {
      mode: this.surviving ? 'survive' : this.marathoning ? 'marathon' : 'classic',
      // The innings just played, where one has been. Nought off nought balls
      // before the first ball is a fact about nobody, so it is left out.
      runs: this.score.balls ? this.score.runs : undefined,
      balls: this.score.balls || undefined,
      best: this.best,
      innings: this.innings,
      days: held?.days,
      device: document.documentElement.classList.contains('touch-device') ? 'touch' : 'keyboard',
    };
  }

  /** Another tab over the sheet: the other game, or the player's own card. */
  private tabBoard = (tab: SheetTab) => {
    if (tab === this.sheetTab) return;
    this.mark(`board-tab-${tab}`, 'Another tab opened over the sheet');
    if (tab === 'mine') return this.openMine();
    if (tab === 'marathon') return this.openMarathon(this.marathonLadder);
    this.openBoard(tab, 'best');
  };

  /** The Rivals ranking as last fetched, so a second look at Rival Matches is instant. */
  private rivalsRows: RivalsRow[] | null = null;

  /** The Rivals ranking for Rival Matches, as it stands: held, demo, or still coming. */
  private rivalsRanking(state?: 'ready' | 'loading' | 'offline') {
    if (this.demo) return { rows: demoRivals(this.player), youId: this.player, state: 'ready' as const };
    const rows = this.rivalsRows ?? [];
    return { rows: PREVIEW_FILL && this.rivalsRows ? fillRivals(rows) : rows, youId: this.player, state: state ?? (this.rivalsRows ? 'ready' as const : 'loading' as const) };
  }
  /** Both Marathon ladders as they are shown: the real rows, with the preview's filler among them off production. */
  private get marathonShown(): { team: TeamRow[]; solo: SoloRow[] } | null {
    if (!this.marathonRows) return null;
    const real = { team: this.marathonRows.team.rows, solo: this.marathonRows.solo.rows };
    return PREVIEW_FILL ? fillMarathon(real) : { team: [...real.team], solo: [...real.solo] };
  }

  /** Both Marathon ladders as last fetched, and which of the two is up. */
  private marathonRows: MarathonPayload | null = null;
  private marathonLadder: MarathonLadder = 'team';

  /**
   * The Test Marathon's board, on one of its two ladders. What was held from
   * the last fetch goes up at once and the fetch corrects it; both ladders come
   * in one answer, so the toggle between them is instant after the first look.
   * After an innings, that innings sits under the list on its ladder's terms.
   */
  private openMarathon(ladder: MarathonLadder) {
    this.boardRestoreOffer();
    this.sheetTab = 'marathon';
    this.marathonLadder = ladder;
    this.boardLadder = ladder;
    const mine = this.phase === 'INNINGS_END' && this.marathoning && this.marathon?.ended;
    const played = mine ? marathonFigures(this.marathon!) : null;
    const yours = played ? { team: teamOf(played), solo: soloOf(played) } : null;
    const actions = this.boardActions && !!mine;
    if (ladder === 'runs') return this.showMarathonRuns(actions);
    const draw = (rows: MarathonPayload | { team: { rows: TeamRow[] }; solo: { rows: SoloRow[] } } | null, state: 'ready' | 'loading' | 'offline') => {
      if (this.disposed || !this.hud.boardOpen || this.sheetTab !== 'marathon' || this.marathonLadder !== ladder) return;
      const shown = rows ? this.marathonShown : null;
      this.hud.marathonBoard({ ladder, team: shown?.team ?? [], solo: shown?.solo ?? [], youId: this.player, yours, state, actions });
    };
    // The sheet has to be up before `draw` will draw on it.
    if (this.demo) { const demo = demoMarathon(this.player); this.hud.marathonBoard({ ladder, team: demo.team, solo: demo.solo, youId: this.player, yours, state: 'ready', actions }); return; }
    this.hud.marathonBoard({
      ladder, team: this.marathonShown?.team ?? [], solo: this.marathonShown?.solo ?? [], youId: this.player, yours,
      state: this.marathonRows ? 'ready' : 'loading', actions,
    });
    void fetchMarathonBoard().then(payload => {
      if (payload) this.marathonRows = payload;
      draw(this.marathonRows, payload || this.marathonRows ? 'ready' : 'offline');
    });
  }

  /**
   * The Marathon's career runs, under its own tab beside the two innings
   * ladders: the career boards' screen, the way the Blast's Runs ladder is
   * drawn, with the Marathon's strip of three over it. What was held goes up
   * at once and the fetch corrects it.
   */
  private showMarathonRuns(actions: boolean) {
    const board = careerBoardOf('marathon', 'runs');
    if (!board) return;
    const draw = (payload: CareerBoards<AnyCareer> | undefined, state: 'ready' | 'loading' | 'offline') => {
      if (this.disposed || !this.hud.boardOpen || this.sheetTab !== 'marathon' || this.marathonLadder !== 'runs') return;
      this.hud.careerBoard({
        mode: 'marathon', board, youId: this.player, state, actions,
        rows: (payload?.boards?.runs ?? []) as readonly CareerRow<AnyCareer>[],
        size: payload?.size ?? 50,
      });
    };
    // The sheet has to be up before `draw` will draw on it.
    const first = (payload: CareerBoards<AnyCareer> | undefined, state: 'ready' | 'loading' | 'offline') => this.hud.careerBoard({
      mode: 'marathon', board, youId: this.player, state, actions,
      rows: (payload?.boards?.runs ?? []) as readonly CareerRow<AnyCareer>[], size: payload?.size ?? 50,
    });
    if (this.demo) return first(demoCareers('marathon', this.player) as CareerBoards<AnyCareer>, 'ready');
    const held = this.careerBoards.marathon;
    first(held, held ? 'ready' : 'loading');
    void fetchCareerBoards<AnyCareer>('marathon').then(payload => {
      if (this.disposed || !this.hud.boardOpen) return;
      if (payload) this.careerBoards.marathon = payload;
      draw(this.careerBoards.marathon, this.careerBoards.marathon ? 'ready' : 'offline');
    });
  }

  /**
   * The card, under its own tab on the sheet.
   *
   * It shows the career for the game the player was last looking at, which is
   * why the mode is remembered apart from the tab: a player who came to the
   * board from a Test innings and tapped My Stats wants their Test figures,
   * not the Blast's because the Blast is first in the row.
   */
  /** The cards on the tab's rail, by mode, as each of them is painted. */
  private mineSlides: Partial<Record<CareerMode, StatsSlide>> = {};

  /**
   * Both cards, painted as they arrive, handed to whoever is drawing them.
   *
   * The Blast first and the Test match behind it, which is the order of the
   * tabs above and the order somebody swipes. A build that plays one game has
   * one card, and one card is not a rail.
   *
   * There is one of these rather than one per screen because there are two
   * ways to the card — the tab on the board, and the end card's career widget,
   * which is a page of its own — and a player who swipes on one of them and
   * not the other has found a bug rather than a second design.
   *
   * `open` is the card the rail opens on: the game whose figures the player
   * asked for. Landing on the Blast after a Test innings is landing on
   * somebody else's card.
   */
  private railStats(open: CareerMode, draw: (view: StatsSheetView) => void) {
    // Each card's Best rank reads the innings boards' places too.
    this.refreshRanks();
    // The Blast, Super10, the Test Marathon and Test Survival, each where it
    // can be played; Super10's never in the tester build, which keeps nothing.
    const marathon: CareerMode[] = MARATHON_OPEN ? ['marathon'] : [];
    const super10: CareerMode[] = SUPER10_OPEN && !SUPER10_ONLY ? ['super10'] : [];
    const modes: CareerMode[] = SHOW_SURVIVE && !SURVIVE_ONLY
      ? ['classic', ...super10, ...marathon, 'survive']
      : [this.boardTab, ...marathon, ...super10];
    const at = Math.max(0, modes.indexOf(open));
    this.mineSlides = {};
    for (const mode of modes) {
      this.loadStats(mode, (facts, picture, failed) => {
        if (this.disposed) return;
        this.mineSlides[mode] = { facts, picture, failed };
        // The whole rail is redrawn whenever either card finishes painting.
        // Anything short of that would mean two ways of putting a card on the
        // screen, and the second one only ever runs a beat after the first.
        // The card still being painted stands in as the one beside it so the
        // rail is its full length from the first draw, which is what keeps the
        // player's place when the second one lands.
        draw({
          cards: modes.map(one => ({
            ...(this.mineSlides[one] ?? { facts, picture: null, failed: false }), rank: this.bestRank(one), place: this.modeRanks[one] ?? null,
          })),
          at,
          rivals: this.rooms?.record ?? null,
        });
      });
    }
    // The Rivals record rides on the same answer as the list. A screen opened
    // before that answer has arrived is drawn again when it does, with every
    // card already painted standing where it was.
    if (!this.rooms && this.player && !NO_BOARD) {
      void ChallengeRun.mine(this.player).then(list => {
        if (this.disposed || !list) return;
        this.rooms = list;
        const cards = modes.map(one => this.mineSlides[one]).filter((one): one is StatsSlide => !!one);
        if (cards.length === modes.length) draw({ cards, at, rivals: list.record });
      });
    }
  }

  /**
   * The best place this player holds on any of a mode's ladders: its innings
   * board, as the store last said, and each career ladder from the rows held.
   */
  private bestRank(mode: CareerMode): number | null {
    const places = Object.values(placesOf(this.careerBoards[mode]?.boards ?? {}, this.player));
    const innings = this.modeRanks[mode];
    const all = [...places, ...(innings ? [innings] : [])].filter(place => place > 0);
    return all.length ? Math.min(...all) : null;
  }

  private openMine() {
    // The game they were last looking at, which is why the mode is remembered
    // apart from the tab — and the Marathon's card from the Marathon's tab.
    const open: CareerMode = this.sheetTab === 'marathon' ? 'marathon' : this.boardTab;
    this.sheetTab = 'mine';
    this.railStats(open, view => {
      if (this.disposed || !this.hud.boardOpen || this.sheetTab !== 'mine') return;
      this.hud.statsTab(view);
    });
  }

  /** The board on screen, asked for again: TRY AGAIN, after it could not be reached. */
  private reopenBoard() {
    if (this.sheetTab === 'marathon') return this.openMarathon(this.marathonLadder);
    this.openBoard(this.boardTab, this.boardLadder);
  }

  // ── The chase (section 14, lane B) ────────────────────────────────────────

  /** The intro is due: set by CHASE on a profile and by CHASE AGAIN, spent by the innings it stands before. */
  private chaseFresh = false;
  /** The target passed this innings, and whether its moment is waiting on a dead ball or has had it. */
  private chasePassDue = false;
  private chasePassed = false;

  /** Whether the innings on now is the chase's: its mode, and no Rival Match. */
  private get chaseLive(): Chase | null {
    return this.chase && this.chase.mode === this.careerMode && !this.challenge.playing && this.lesson < 0 ? this.chase : null;
  }

  /** The runs a chase is judged on: the innings's, the side's in a Marathon. */
  private get chaseRuns() {
    // Chasing their best batter, it is the best of this side's three that counts.
    if (this.chase?.ladder === 'solo' && this.marathon) return Math.max(0, ...marathonFigures(this.marathon).batters.map(one => one.runs));
    return this.score.runs;
  }

  /** Balls left, where the innings is counted in them. */
  private get chaseBallsLeft() {
    return this.careerMode === 'classic' ? GAME.totalBalls - this.score.balls
      : this.careerMode === 'super10' ? SUPER10.totalBalls - this.score.balls : null;
  }

  /** What the player brings to it: their best and place in the mode, as far as this browser knows. */
  private chaseMine(): Mine {
    const place = this.modeRanks[this.careerMode] ?? null;
    const best = this.careerMode === 'classic' ? this.best : this.careerMode === 'super10' ? this.super10Best : 0;
    return { best: best > 0 ? best : null, place };
  }

  /** The chase let go: by BACK, by another mode, or once it is won and the card has said so. */
  private clearChase() {
    this.chase = null;
    this.chaseFresh = false;
    chaseFor(null);
    this.hud.chaseChip(null);
  }

  /**
   * An innings starting: the chase kept only for its own mode, the chip put up
   * under the scoreboard, and — the first time — the intro held in front of
   * the first ball. A browser in its coachmarks gets those first and the chip
   * alone: two cards in a row before a ball is one too many.
   */
  private startChase() {
    this.hud.chaseStrip(null);
    this.hud.againLabel(null);
    this.chasePassDue = false;
    this.chasePassed = false;
    this.chaseBest = this.chaseMine().best;
    if (this.chase && (this.chase.mode !== this.careerMode || this.challenge.playing)) this.clearChase();
    const chase = this.chaseLive;
    if (!chase) { this.hud.chaseChip(null); return; }
    chaseFor(chase.handle, chase.mode, chase.ladder);
    this.hud.chaseChip(chase, 0, this.chaseBallsLeft);
    if (!this.chaseFresh) return;
    this.chaseFresh = false;
    if (this.bannerUntil === Number.POSITIVE_INFINITY) return;
    this.bannerUntil = Number.POSITIVE_INFINITY;
    this.hud.chaseIntro(chase, this.chaseMine(), { avatar: readPlayer()?.avatar ?? null }, bat => {
      this.bannerUntil = this.elapsed;
      if (bat) { this.mark('chase-bat', 'Chase: let’s bat'); return; }
      this.mark('chase-back', 'Chase: back');
      this.clearChase();
      this.togglePause();
      this.modes();
    });
  }

  /** After each ball: the chip moved on, and the target, once passed, waiting on the dead ball for its moment. */
  private chaseBall(outcome: ShotOutcome) {
    const chase = this.chaseLive;
    if (!chase) return;
    // Passed and celebrated, the chase has nothing left to say in play.
    if (this.chasePassed && !this.chasePassDue) { this.hud.chaseChip(null); return; }
    const runs = this.chaseRuns;
    const passed = chase.result ? surviveSurely(chase.result, this.score.balls) : beaten(chase, runs);
    const place = this.chasePassed || passed ? placeOnPassing(chase, this.chaseMine()) : null;
    const beat = outcome.runs >= 4 ? 'boundary' : outcome.runs > 0 || (!chase.result && close(chase, runs)) ? 'scored' : 'none';
    this.hud.chaseChip(chase, runs, this.chaseBallsLeft, place, beat, this.score.balls);
    if (!this.chasePassed && passed) { this.chasePassed = true; this.chasePassDue = true; }
  }

  /**
   * The target passed, between balls, as a milestone is (B3): held on the
   * game's own celebration clock, one hard knock in the hand, and the crowd.
   */
  private celebrateChase() {
    const chase = this.chaseLive;
    this.chasePassDue = false;
    if (!chase) return;
    const lasts = 1700;
    this.celebrating = Math.max(this.celebrating, lasts);
    const place = placeOnPassing(chase, this.chaseMine());
    this.hud.chasePassed(chase, chase.result ? this.score.balls : this.chaseRuns, { avatar: readPlayer()?.avatar ?? null }, place, CHASE_MODE_NAMES[chase.mode], lasts);
    // The moment says it; the chip under the scoreboard goes with it.
    this.hud.chaseChip(null);
    buzz([0, 40, 30, 90]);
    this.audio.cheer(boundaryCheer(6, 1, this.test));
    this.mark('chase-passed', 'Chase: passed the target');
  }

  /**
   * The end card's strip (B4, B5) and its key, drawn when the card goes up and
   * again when the store has said where the innings landed. A chase won is
   * over once its card has said so; one fallen short stays, and the key says
   * CHASE 187 AGAIN.
   */
  private chaseCard(result: SubmitResult<unknown> | null = null) {
    const chase = this.chaseLive;
    if (!chase) { this.hud.chaseStrip(null); this.hud.againLabel(null); return; }
    const runs = this.chaseRuns;
    const now = this.placeNow() ?? null;
    const held = this.standing?.innings === this.innings ? this.standing.standing : null;
    const was = held ? ('team' in held ? held.team.was?.rank : held.was?.rank) ?? null : null;
    const said = chase.result
      ? surviveVerdict(chase.name, chase.result, surviveResultOf(this.survived()), { now, was })
      : verdict(chase, runs, { now, was });
    const next = result?.around?.next ?? this.chaseNext;
    if (result?.around) this.chaseNext = result.around.next;
    this.hud.chaseStrip(chaseStripMarkup({
      chase, runs, verdict: said, place: now, modeName: CHASE_MODE_NAMES[chase.mode],
      you: { avatar: readPlayer()?.avatar ?? null }, best: this.chaseBest, next,
    }), !!readPlayer()?.name);
    this.hud.againLabel(said.beat ? null : chase.result ? surviveGoal(chase.name, chase.result).again : againLabel(chase));
    if (!result) this.mark(said.beat ? 'chase-beat' : 'chase-short', said.beat ? 'Chase: beaten' : 'Chase: fell short');
    // The same again for WIN IT BACK alone, which `chase-` counts among the rest.
    if (!result && chase.answers) this.mark(said.beat ? 'winback-beat' : 'winback-short', said.beat ? 'Win it back: won' : 'Win it back: fell short');
    // Gone after from the Rank down card and played to the end: the card comes down, won or not.
    if (!result && chase.answers) noteAnswered(chase.handle, chase.mode);
    const board = () => { if (this.careerMode === 'marathon') this.openMarathon('team'); else this.openBoard(this.careerMode, 'best'); };
    document.getElementById('chase-board')?.addEventListener('click', board);
    document.getElementById('chase-next')?.addEventListener('click', board);
    document.getElementById('chase-profile')?.addEventListener('click', () => this.showStats());
    if (said.beat) this.chaseWon = true;
    this.drawHero();
  }
  /** The player's best as the innings began, for the bar on a chase fallen short. */
  private chaseBest: number | null = null;
  /** Who stands next above, from the store's answer to the post. */
  private chaseNext: { name: string; avatar: number; runs: number; place: number } | null = null;
  /** Won: let go at the next start, after its card has said so. */
  private chaseWon = false;

  /** Where the store has this player on each mode's whole board, as last asked. */
  private modeRanks: Partial<Record<CareerMode, number | null>> = {};
  private ranksAsked = 0;

  /** Asked once a minute at most, and the board redrawn if it is still up. */
  private refreshRanks() {
    if (!readPlayer() || !this.player || Date.now() - this.ranksAsked < 60_000) return;
    this.ranksAsked = Date.now();
    void Promise.all([
      fetchStanding(this.player, 'classic'), fetchStanding(this.player, 'survive'), fetchStanding(this.player, 'marathon'),
    ]).then(([blast, survive, marathon]) => {
      if (this.disposed) return;
      this.modeRanks = { classic: blast?.rank ?? null, survive: survive?.rank ?? null, marathon: marathon?.team?.rank ?? null };
    });
  }

  /**
   * What the board needs from the game at every draw: who is looking, where
   * the store has them, the innings just posted on this board, and which key
   * the foot carries — PLAY AGAIN for the innings just played, the mode's own
   * PLAY from anywhere else, and none mid-innings, where it is a look and the
   * innings is waiting underneath.
   */
  private boardFrame(mode: CareerMode, ladder: string): BoardFrame {
    this.refreshRanks();
    const me = readPlayer();
    const ended = this.phase === 'INNINGS_END' && this.careerMode === mode && !this.challenge.playing;
    const innings = ladder === 'best' || ladder === 'team' || ladder === 'solo';
    const held = ended && innings && !this.practising && this.standing?.innings === this.innings && this.standing.mode === mode
      ? this.standing : null;
    let posted: BoardContext['posted'] = null;
    if (held) {
      const raw = held.standing;
      // Super10's Batters ride beside its team standing rather than inside it,
      // and an innings whose batters were not taken has no place there.
      const beside = mode === 'super10' && ladder === 'solo';
      const one = beside ? held.solo?.standing : 'team' in raw ? (ladder === 'solo' ? raw.solo : raw.team) : raw;
      const improved = beside ? !!held.solo?.improved : held.by ? (ladder === 'solo' ? held.by.solo : held.by.team) : held.improved;
      if (one?.rank) {
        posted = {
          rank: one.rank, total: one.total, was: one.was ?? null, improved, first: heldCareer(mode).innings <= 1,
        };
      }
    }
    const midInnings = !['START', 'INNINGS_END'].includes(this.phase) && !(this.phase === 'PAUSED' && ['START', 'INNINGS_END'].includes(this.previousPhase));
    return {
      ctx: {
        you: me ? { name: me.name, avatar: me.avatar } : null,
        kit: me?.avatar ?? null,
        rank: innings && ladder !== 'solo' ? this.modeRanks[mode] ?? null : null,
        posted,
        played: heldCareer(mode).innings > 0,
        restore: false,
        modeName: BOARD_MODES[mode].name.replace(/^The /, ''),
      },
      ranks: this.modeRanks,
      play: ended ? 'again' : midInnings ? null : 'mode',
    };
  }

  /** Another ladder of the same mode, from the row of tabs under the first. */
  private tabLadder = (ladder: LadderTab) => {
    if (ladder === this.boardLadder) return;
    // The Marathon's three under a name of their own: its Runs and the Blast's
    // are two different ladders with the same key.
    if (this.sheetTab === 'marathon') {
      this.mark(`board-ladder-marathon-${ladder}`, 'A Test Marathon ladder opened from a tab');
      return this.openMarathon(ladder as MarathonLadder);
    }
    this.mark(`board-ladder-${ladder}`, 'A career ladder opened from a tab');
    this.openBoard(this.boardTab, ladder);
  };

  private openBoard(mode: BoardTab, ladder: LadderTab): void {
    // Every view of the board comes through here, so the offer is decided once
    // rather than at each of the four places that draw one.
    this.boardRestoreOffer();
    this.boardTab = mode;
    this.sheetTab = mode;
    this.boardLadder = ladder;
    if (mode === 'super10' && ladder === 'solo') return this.showSuper10Board('solo');
    if (ladder !== 'best') return this.showCareerBoard(mode, ladder);
    if (mode === 'survive') this.showSurviveBoard();
    else if (mode === 'super10') this.showSuper10Board();
    else this.showClassicBoard();
  }

  /**
   * A career board. Whatever was held from the last fetch goes up straight
   * away, and the fetch corrects it — which matters more here than on the
   * innings board, because every career board of a mode arrives in one call, so
   * moving between three tabs after the first is instant rather than three
   * round trips.
   */
  private showCareerBoard(mode: BoardTab, key: string): void {
    const board = careerBoardOf(mode, key);
    if (!board) return this.openBoard(mode, 'best');
    const held = this.careerBoards[mode];
    const draw = (payload: CareerBoards<AnyCareer> | undefined, state: 'ready' | 'loading' | 'offline') => {
      if (this.sheetTab !== mode || this.boardTab !== mode || this.boardLadder !== key) return;
      this.hud.careerBoard({
        mode, board, youId: this.player, state,
        rows: (payload?.boards?.[key] ?? []) as readonly CareerRow<AnyCareer>[],
        size: payload?.size ?? 50,
        actions: this.boardActions && this.atEndOf(mode),
      });
    };
    if (this.demo) return draw(demoCareers(mode, this.player) as CareerBoards<AnyCareer>, 'ready');
    draw(held, held ? 'ready' : 'loading');
    void fetchCareerBoards<AnyCareer>(mode).then(payload => {
      if (this.disposed || !this.hud.boardOpen) return;
      if (payload) this.careerBoards[mode] = payload;
      draw(this.careerBoards[mode], payload ? 'ready' : 'offline');
    });
  }

  /**
   * The card, over everything else.
   *
   * Three things happen at once, in the order they can be done. The mirror in
   * this browser answers immediately, so the sheet is up with the player's own
   * figures rather than a spinner. The card is painted from those figures. And
   * the store is asked for the truth — which is what carries a career across
   * from another browser once the ids agree — and where it differs, the card is
   * painted again.
   *
   * Painting twice is deliberate. The alternative is waiting on the network
   * before drawing anything, and the figures almost never change between the
   * two: the mirror was written by the last innings this browser played.
   */
  /**
   * The card, as a page of its own — where the innings-end card's Career Stats
   * widget leads. A place the player travelled to rather than a tab they
   * switched to, so it carries a way back and the board is not underneath it.
   */
  /**
   * What the player's profile has collected, asked for each time My profile
   * opens: who looked, who chased and passed them, their bio. Only a named
   * player has a profile, and a private window keeps nothing to show.
   */
  private async askActivity() {
    const player = this.player;
    if (!player || !readPlayer()?.name) { this.hud.statsActivity(null); return; }
    try {
      const activity = await fetchActivity(player);
      this.bioKnown = activity.bio;
      if (this.disposed || this.player !== player) return;
      // My profile led with Rank down: against `activity-open` and `activity-win-back`, how often being passed brings a player back.
      if (headline(activity)) track('activity-headline', 'My profile led with Rank down');
      this.hud.statsActivity(activity);
      this.ownActivity = activity;
      this.activityAt = Date.now();
      this.refreshBell();
    } catch { /* My profile without its activity is still My profile. */ }
  }

  /** On Choose a mode, a challenge waiting that the banner has not told of this visit gets it (C8). */
  private bannerChallenge() {
    if (!this.player || !this.hud.modesOpen || this.hud.noticesOpen) return;
    const waiting = this.waitingOnMe();
    const fresh = waiting.find(room => !this.alerted.has(room.code));
    if (!fresh) return;
    for (const room of waiting) this.alerted.add(room.code);
    const host = fresh.players.find(one => one.host)!;
    track('modes-alert', 'Challenge banner on Choose a mode');
    this.hud.modesAlert({
      code: fresh.code, name: host.name, avatar: host.avatar,
      line: `Chase ${host.runs} · ${MODE_WORD[fresh.mode ?? 'classic']} · ${timeLeft((fresh.invite!.answerBy ?? Date.now()) - Date.now())} left`,
    });
  }

  /**
   * A match with friends waiting on this player (1K): a banner over Choose a
   * mode with JOIN, once a match a visit, as a challenge's is.
   */
  /**
   * Somebody asked this player into a match (2B). Asked for every few seconds
   * wherever the player is that is not an innings or a room of their own — the
   * cover, Choose a mode, the Knockout home, Play with friends, an end card, a
   * match they are out of — and told once a match by a banner over that screen
   * with JOIN; every one still open is listed at the head of Play with friends,
   * so one missed as a banner is still there. It was asked for only as Choose a
   * mode opened, so a phone sat on any other screen never heard of it.
   */
  private bannerMatchInvite = async () => {
    const idle = () => !!this.player && this.friendsOpen && !!readPlayer()?.name && !document.hidden && !this.lobbyScreen?.open && !this.walkOutAt
      && (['START', 'INNINGS_END'].includes(this.phase) || (!!this.matchPlay && this.matchDone));
    if (!idle() || this.inviteAsking) return;
    this.inviteAsking = true;
    const invites = await readMatchInvites(this.player!).finally(() => { this.inviteAsking = false; });
    if (!idle()) return;
    // The bell counts them, and Notifications lists them under NEEDS YOU.
    const changed = invites.map(one => one.code).join() !== this.matchInvites.map(one => one.code).join();
    this.matchInvites = invites;
    if (changed) this.refreshBell();
    this.friendsScreen?.invites(invites);
    const fresh = invites.find(invite => !this.alerted.has(`k:${invite.code}`));
    if (!fresh || this.hud.noticesOpen) return;
    for (const invite of invites) this.alerted.add(`k:${invite.code}`);
    track('knockout-invite-banner', 'A match invite shown');
    this.hud.matchInvite({ by: fresh.by, avatar: fresh.byAvatar, size: fresh.size }, () => this.joinInvite(fresh.code));
  };
  private inviteAsking = false;
  /** JOIN on an invite, from wherever it was shown: whatever is up is put away, and Play with friends joins the match. */
  private joinInvite(code: string) {
    track('knockout-invite-joined', 'Joined a match from its invite');
    this.hud.matchInvite(null);
    if (this.matchPlay) { this.endMatch(!this.matchDone); this.leaveMatchScreens(); }
    else { this.modes(); this.openKnockout(); }
    this.openFriends(code);
  }
  /** The challenges the banner on Choose a mode has already told of this visit. */
  private alerted = new Set<string>();

  /** The player's own activity, as last asked: the board's half of Notifications. */
  private ownActivity: OwnActivity | null = null;
  private activityAt = 0;

  /** Whether this player is told anything: a name, a board and a window that keeps them. */
  private get noticed() { return !!this.player && !!readPlayer()?.name && !NO_BOARD && this.canRegister; }

  /** Everything Notifications holds now, from the rooms and the activity already asked for. */
  private noticesNow(): Notice[] {
    if (!this.player) return [];
    // Super Knockout's rows, where matches with friends are played: the invites the banner asks for, and the player's last matches.
    const who = readPlayer();
    const knockout = this.friendsOpen && who?.name
      ? { invites: this.matchInvites, recent: this.knockoutStanding?.career?.recent ?? [], you: { name: who.name, avatar: who.avatar ?? 0 } } : null;
    return noticesOf(this.allRooms(), this.ownActivity, this.player, Date.now(), knockout, this.weekNews());
  }
  /** What the weekly race has to say on Notifications, off the answers Choose a mode's card asked for. */
  private weekNews(): WeekNews | null {
    const handle = this.weekHandle(), named = readPlayer();
    if (!handle || !named) return null;
    return { answer: this.weekAnswers[0] ?? null, standing: this.weekMine[0] ?? null, last: this.weekMine[1] ?? null, you: { handle, name: named.name, avatar: named.avatar } };
  }
  /** `?weekbell=1`: the made-up week up on Notifications, by its key; null for the player's own. */
  private bellPreview: number | null = null;
  /** `?weekbell=1`'s keys: the week's rows on Notifications over a made-up week, counting and remembering nothing. */
  private previewWeekBell(at: number) {
    const week = '2026-12-21', ends = weekEnd(week), before = weekBefore(week);
    // And what the player going past somebody sees: the end card's widget, naming them.
    if (at === 4) {
      const now = weekStart(week) + 3 * 86_400_000, gain = gainOf(cleanWeek(null, week), { mode: 'classic', total: 128, at: now, newBest: false }).gain;
      const rivals = [{ handle: 'kabir', name: 'Kabir', avatar: 2 }, { handle: 'riya', name: 'Riya', avatar: 1 }, { handle: 'meera', name: 'Meera', avatar: 3 }];
      this.hud.sundayPiece({ end: endWeekView({ now, sending: false, guest: false, post: {
        week, endsAt: ends, mode: 'classic', runs: 128, points: gain.points, kept: true, newBest: false, total: 269, gained: gain.gained, days: 2,
        place: 3, of: 9, was: 6, gain, crown: { named: true, days: 2, career: true, can: false }, passed: { count: 3, players: rivals },
      } })! });
      return;
    }
    const named = readPlayer(), you = { handle: 'you', name: named?.name ?? 'You', avatar: named?.avatar ?? 0 };
    const standing: PlayerWeek = {
      week, endsAt: ends, points: 269, innings: 257, finish: 12, best: 0, finished: 6, counted: [], today: [], days: 3, place: 3, of: 9, behind: 9,
      crown: { named: true, days: 3, career: true, can: true }, crowns: 0, top3: 0,
      passed: { handle: 'kabir', name: 'Kabir', avatar: 2, at: ends - 7 * 3_600_000 },
    };
    const finish = [4, 4, 1, 2][at], won = finish === 1;
    const last: WeekResult = {
      week: before, winner: won ? 'you' : 'riya', name: won ? you.name : 'Riya', avatar: won ? you.avatar : 1, points: 454, days: 3, look: null, reason: null, ranked: 12, crownable: 5, at: 0, podium: [],
    };
    const now = at ? weekStart(week) + 62 * 60_000 : ends - 5 * 3_600_000;
    const notices = weekNotices({
      answer: { board: { week, endsAt: ends, closed: false, rows: [], of: 9 }, result: null, last: at ? last : null },
      standing: at ? null : standing, you,
      last: at ? { ...standing, week: before, points: won ? 454 : finish === 2 ? 423 : 248, place: finish, of: 12, crowns: won ? 2 : 0, top3: 2, passed: null } : null,
    }, now).sort((a, b) => b.at - a.at);
    this.bellPreview = at;
    this.hud.closeNotices();
    this.hud.notices({ notices, filter: 'board', seenAt: 0, you: { avatar: you.avatar }, now });
  }
  /** The matches this player has been asked into and not joined, as the store last said (`bannerMatchInvite`). */
  private matchInvites: MatchInviteView[] = [];
  private standingAt = 0;

  /** The bell's count, and the screen drawn again where it is up. */
  private refreshBell() {
    if (!this.noticed) { this.hud.bell(null); return; }
    const notices = this.noticesNow();
    this.hud.bell(unseenCount(notices, readSeen()));
    if (this.hud.noticesOpen && this.bellPreview === null) this.hud.notices({ notices, filter: 'all', seenAt: 0, you: { avatar: readPlayer()?.avatar ?? null } });
  }

  /** The activity asked again once it is a minute old, for the bell on Choose a mode. */
  private askNotices() {
    if (!this.noticed) { this.hud.bell(null); return; }
    this.refreshBell();
    if (Date.now() - this.activityAt > 60_000) void this.askActivity();
    // The player's Knockout matches, for their results on the list: asked again once a minute old.
    if (this.friendsOpen && this.player && Date.now() - this.standingAt > 60_000) {
      this.standingAt = Date.now();
      void readKnockoutStanding(this.player).then(standing => { if (standing) { this.knockoutStanding = standing; this.refreshBell(); } });
    }
  }

  /** Notifications (Figma 23, E2): opened on a filter; what is there now counts as seen. */
  private openNotices = (filter: NoticeFilter = 'all') => {
    if (!this.noticed) return;
    track(`notices-open${filter === 'all' ? '' : `-${filter}`}`, 'Notifications opened');
    const seenAt = readSeen();
    this.bellPreview = null;
    this.hud.notices({ notices: this.noticesNow(), filter, seenAt, you: { avatar: readPlayer()?.avatar ?? null } });
    writeSeen(Date.now());
    this.refreshBell();
    void this.askActivity();
    void this.syncChallenges();
    void this.askWeek();
  };

  /** A row's key on Notifications. */
  private noticeKey(notice: Notice) {
    const key = notice.key;
    if (!key) return;
    track(`notices-${key.kind}`, 'A key on Notifications');
    if (key.kind === 'answer') { this.answerInvite(key.code); return; }
    if (key.kind === 'join') { this.hud.closeNotices(); this.joinInvite(key.code); return; }
    if (key.kind === 'again') { this.challengeFrom({ handle: key.handle, name: notice.face.name, avatar: notice.face.avatar, profile: null }); return; }
    // The weekly race's: PLAY is Choose a mode, SHARE last week's own screen again, with its picture, and SEE WEEK its board.
    if (key.kind === 'play') { this.hud.closeNotices(); this.hud.closeStats(); if (!this.hud.modesOpen) this.modes(); return; }
    if (key.kind === 'share') {
      if (this.bellPreview !== null) { this.previewWeekOver(this.bellPreview === 2 ? 0 : 1); return; }
      const view = this.weekOverView(this.weekAnswers[0]?.last);
      if (view) this.showWeekOver(view);
      return;
    }
    if (key.kind === 'week') { this.weekFromNotices(key.ago); return; }
    const event = this.ownActivity?.events[key.event];
    if (!event) return;
    this.hud.closeNotices(); this.hud.closeModes();
    this.hud.onWinBack?.(event);
  }

  /** The weekly board off a notification: back is Notifications, on the filter it stood on, or My profile where that was under it. */
  private weekFromNotices(ago: WeekAgo) {
    const filter = this.hud.noticesFilter, stats = this.hud.statsOpen;
    this.hud.closeNotices();
    if (stats) this.hud.closeStats();
    void this.openWeek(ago, 'notices');
    this.hud.onBoardBack = stats ? this.showStats : () => this.openNotices(filter);
  }

  /** A row itself: a challenge waiting opens its invite, a match its room, anything else the player's profile. */
  private noticeRow(notice: Notice) {
    if (notice.key?.kind === 'answer') { this.answerInvite(notice.key.code); return; }
    if (notice.mode === 'week') { this.weekFromNotices(notice.week?.ago ?? 0); return; }
    // Super Knockout's rows: an invite joins its match, a match played opens the Knockout leaderboard.
    if (notice.mode === 'knockout') {
      this.hud.closeNotices();
      if (notice.key?.kind === 'join') { this.joinInvite(notice.key.code); return; }
      track('notices-knockout-board', 'The Super Knockout leaderboard opened from Notifications');
      this.modes('KNOCKOUT'); this.openKnockout(); this.openKnockoutBoard('home');
      return;
    }
    if (notice.code && (notice.kind === 'results' || notice.kind === 'challenges')) {
      track('notices-room', 'A match opened from Notifications');
      this.hud.closeNotices(); this.hud.closeModes();
      void this.listAct('open', notice.code);
      return;
    }
    this.hud.openNoticePlayer(notice.face, notice.mode);
  }

  private showStats = () => {
    this.mark('stats-open', 'Career card opened');
    const mode = this.careerMode;
    // Wanted, rather than open. The first draw is the one that opens the page,
    // so it cannot be the one that checks whether the page is open — guarding
    // on that left the widget doing nothing at all.
    this.statsPage = true;
    // The same rail the tab draws, opened on the game just played. This page
    // used to be handed a single card, so the swipe the tab offers was missing
    // from the one screen most players reach first.
    this.railStats(mode, view => {
      if (this.disposed || !this.statsPage) return;
      this.hud.stats(view);
    });
    void this.askActivity();
    void this.askProfileWeek();
    // The week's card opens the weekly board in the page's place, and the board's way back is the page again.
    this.hud.onStatsWeek = () => { this.hud.closeStats(); void this.openWeek(0, 'profile'); this.hud.onBoardBack = this.showStats; };
    // Super Knockout's tab, where matches with friends are played and the player has a name: what the store last said
    // at once, and asked again as the page opens.
    const me = this.friendsOpen ? this.matchMe() : null;
    const slide = (standing: KnockoutStanding | null) => ({ standing, pointsFrom: standing?.pointsFrom ?? LIVE_RULES.pointsFrom });
    this.hud.statsKnockout(me ? slide(this.knockoutStanding) : null);
    if (me) void readKnockoutStanding(me.playerId).then(standing => { if (standing && this.statsPage) { this.knockoutStanding = standing; this.hud.statsKnockout(slide(standing)); } });
    this.hud.onStatsKnockout = () => { track('stats-knockout-play', 'Played Super Knockout from My profile'); this.hud.closeStats(); this.modes('KNOCKOUT'); this.openKnockout(); };
    this.hud.onStatsBack = () => {
      this.statsPage = false;
      this.hud.onStatsBack = null;
      this.hud.dropStats();
    };
  };

  /**
   * One player's card, assembled and then painted, handed to whoever is
   * drawing it.
   *
   * Three things happen at once, in the order they can be done. The mirror in
   * this browser answers immediately, so the screen is up with the player's own
   * figures rather than a spinner. The card is painted from those figures. And
   * the store is asked for the truth — which is what carries a career across
   * from another browser once the ids agree — and where it differs, the card is
   * painted again.
   *
   * Painting twice is deliberate. The alternative is waiting on the network
   * before drawing anything, and the figures almost never change between the
   * two: the mirror was written by the last innings this browser played.
   *
   * The `draw` it is handed is what makes one path serve both the tab on the
   * board and the page off the innings card. Neither of them knows any of the
   * above, and neither of them has a copy of it.
   */
  private loadStats(
    mode: CareerMode,
    draw: (facts: StatsFacts, picture: string | null, failed: boolean) => void,
  ) {
    const batting = readPlayer();
    const held = this.myCareer[mode] ?? {
      career: heldCareer(mode), name: batting?.name ?? '', avatar: batting?.avatar ?? 0, granted: null,
    };
    this.paintStats(mode, held, draw);
    if (this.player) {
      void fetchMyCareer<AnyCareer>(this.player, mode).then(mine => {
        if (this.disposed || !mine?.career) return;
        const fresh = {
          career: mine.career, name: mine.name, avatar: mine.avatar, granted: mine.granted ?? null,
        };
        this.myCareer[mode] = fresh;
        // Only redrawn where the store actually disagreed, or every open would
        // repaint the card a beat after the player started looking at it.
        if (JSON.stringify(fresh) !== JSON.stringify(held)) this.paintStats(mode, fresh, draw);
      });
    }
    // The card names a place, which only the boards know. One call, and it is
    // the same one the career ladders would have made.
    if (!this.careerBoards[mode]) {
      void fetchCareerBoards<AnyCareer>(mode).then(payload => {
        if (this.disposed || !payload) return;
        this.careerBoards[mode] = payload;
        this.paintStats(mode, this.myCareer[mode] ?? held, draw);
      });
    }
  }

  /**
   * The figures, then the picture for them.
   *
   * The screen goes up first with the keys already on it, because painting
   * takes a moment on a cold font cache and a screen that appears only once the
   * picture is ready is a key that does nothing for half a second. A card that
   * cannot be painted at all falls back to the figures as text, which is the
   * thing the player came for either way.
   */
  private paintStats(
    mode: CareerMode,
    mine: { career: AnyCareer; name: string; avatar: number; granted?: Granted | null },
    draw: (facts: StatsFacts, picture: string | null, failed: boolean) => void,
  ) {
    const standing = bestStanding(mode, placesOf(this.careerBoards[mode]?.boards ?? {}, this.player));
    const facts = statsFacts(
      mode, mine.career, { name: mine.name, avatar: mine.avatar, granted: mine.granted ?? null }, standing,
    );
    this.statsDrawn[mode] = facts;
    // The page draws the card itself now (UI v1), so nothing is painted behind
    // it: SHARE MY CARD paints its own picture when it is pressed. Painting one
    // here only redrew the rail when it landed, which could snap a swipe back.
    draw(facts, null, false);
  }

  /** Whether the innings just played was this mode's, which is what the keys are for. */
  private atEndOf(mode: BoardTab) {
    // A Marathon has no board yet, so the keys at its end are nobody's.
    return this.phase === 'INNINGS_END' && !this.marathoning && this.surviving === (mode === 'survive');
  }

  /**
   * The Blast board. The sheet goes up straight away saying it is fetching,
   * rather than the tab doing nothing for a second and then a screen appearing.
   *
   * The innings just played peeks on its own board and on no other: a Test
   * innings has no place on this ladder, so switching to it from a Test card
   * shows the fifty and nothing of yours.
   */
  private showClassicBoard() {
    this.boardTab = 'classic';
    this.boardLadder = 'best';
    const mine = this.phase === 'INNINGS_END' && this.mode === 'CLASSIC';
    const view = { youId: this.player, yours: mine ? asInnings(this.score) : null, actions: this.boardActions && mine };
    if (this.demo) return this.hud.board({ ...view, rows: demoBoard(this.player), state: 'ready' });
    if (this.board.length) this.hud.board({ ...view, rows: this.board, state: 'ready' as const });
    else this.hud.board({ ...view, rows: [], state: 'loading' as const });
    const epoch = this.boardEpoch;
    void fetchBoard().then(payload => {
      if (this.disposed || epoch !== this.boardEpoch) return;
      // Kept first and drawn second. What came back is the board whether or not
      // anybody is still looking at it, and the innings-end strip reads these
      // rows to decide whether there is a place worth claiming — so throwing
      // the payload away because the player had moved on left them with no way
      // to register at all.
      if (payload) { this.boardSeen = true; this.board = payload.rows; }
      // Drawn only onto the sheet it belongs to — the tab and the ladder,
      // rather than the mode. A fetch in flight lands a moment after the
      // player has moved and the mode is still exactly what it was, so
      // guarding on the mode alone let fifty innings rows draw straight over
      // the top of a career ladder or of the player's own card.
      if (!this.hud.boardOpen || this.sheetTab !== 'classic' || this.boardLadder !== 'best') return;
      this.hud.board({ ...view, rows: this.board, state: payload ? 'ready' : 'offline' });
    });
  }

  /** The same opening, over the Test ladder. */
  private showSurviveBoard() {
    this.boardTab = 'survive';
    this.boardLadder = 'best';
    const mine = this.phase === 'INNINGS_END' && this.surviving;
    const view = { youId: this.player, yours: mine ? this.survived() : null, actions: this.boardActions && mine };
    if (this.demo) return this.hud.surviveBoard({ ...view, rows: demoSurvive(this.player), state: 'ready' });
    this.hud.surviveBoard({
      ...view,
      rows: this.surviveRows,
      state: this.surviveRows.length ? 'ready' as const : 'loading' as const,
    });
    const epoch = this.surviveEpoch;
    void fetchSurviveBoard().then(payload => {
      if (this.disposed || epoch !== this.surviveEpoch) return;
      if (payload) { this.surviveSeen = true; this.surviveRows = payload.rows; }
      // A fetch that lands after the player has tabbed away belongs to a sheet
      // that is no longer on screen, and drawing it would put the other ladder
      // back under the tab they just chose.
      if (!this.hud.boardOpen || this.sheetTab !== 'survive' || this.boardLadder !== 'best') return;
      this.hud.surviveBoard({ ...view, rows: this.surviveRows, state: payload ? 'ready' : 'offline' });
    });
  }

  /**
   * Super10's board, on its Top score or its Batters: both come in one answer,
   * so what was held goes up at once on either and the fetch corrects it.
   */
  private showSuper10Board(ladder: 'best' | 'solo' = 'best') {
    this.boardTab = 'super10';
    this.boardLadder = ladder;
    const mine = this.phase === 'INNINGS_END' && this.super10;
    const actions = this.boardActions && mine;
    const draw = (state: BoardState) => (ladder === 'solo'
      ? this.hud.super10SoloBoard({
        youId: this.player, yours: mine ? super10SoloOf(battersOf(this.score.history)) : null, actions, rows: this.super10Solo, state,
      })
      : this.hud.super10Board({ youId: this.player, yours: mine ? super10From(this.score) : null, actions, rows: this.super10Rows, state }));
    draw(this.super10Seen ? 'ready' : 'loading');
    void fetchSuper10Board().then(payload => {
      if (this.disposed) return;
      if (payload) this.takeSuper10(payload);
      if (!this.hud.boardOpen || this.sheetTab !== 'super10' || this.boardLadder !== ladder) return;
      draw(payload ? 'ready' : 'offline');
    });
  }

  /** The Test innings just played, as its board ranks it. */
  private survived() { return asSurvive(this.score, this.health.blows.length, this.health.value); }
  private visibility = () => { this.audio.background(document.hidden); if (document.hidden) this.foldBatting(); if (document.hidden && !['START', 'INNINGS_END', 'PAUSED'].includes(this.phase)) this.togglePause(); };
  private blur = () => { if (!['START', 'INNINGS_END', 'PAUSED'].includes(this.phase)) this.togglePause(); };
  /**
   * Leaving a long Marathon asks first. Nothing of an innings is kept until it
   * ends, so a tab closed or reloaded three hundred balls in is three hundred
   * balls gone; past `MARATHON.warnFrom` the browser's own "leave this page?"
   * goes up. A phone that closes a backgrounded tab without asking is beyond
   * reach of this, which is why it is a question and not a save.
   */
  private leaving = (event: BeforeUnloadEvent) => {
    this.foldBatting();
    if (!this.marathoning || !this.marathon || this.marathon.ended || this.phase === 'INNINGS_END') return;
    if (this.marathon.balls < MARATHON.warnFrom) return;
    event.preventDefault();
    event.returnValue = '';
  };
  private shortcuts = (event: KeyboardEvent) => {
    if (event.repeat || this.hud.helpOpen) return;
    // A player typing their name into the claim field is not pressing shortcuts.
    // Without this, "Rohit" restarts the innings on the R and Escape abandons
    // the form by pausing whatever is behind it.
    const typing = event.target instanceof HTMLElement
      && (event.target.tagName === 'INPUT' || event.target.tagName === 'TEXTAREA' || event.target.isContentEditable);
    if (typing && event.key !== 'Escape') return;
    // The stars and the questionnaire take their own keys. Enter on a star
    // gives it, and Enter on an answer picks it — and on the end card Enter is
    // also Play Again, so without this a keyboard rating started an innings
    // behind the prompt. Escape on the questionnaire is its own, too. Only the
    // stars' own keys, though: R from a star still walks out to bat, which it
    // did not while every key pressed on one was swallowed.
    if (document.querySelector('.feedback-screen')) return;
    // Level Up takes its own keys: Escape is its way to the scorecard, and
    // Enter is whichever of its keys has the focus, not PLAY AGAIN under it.
    if (this.levelUp) return;
    // The walk-on takes every key: Space, Enter or Escape skip it, and nothing
    // else may restart or pause an innings that has not had a ball yet.
    if (this.walking) {
      if ([' ', 'Enter', 'Escape'].includes(event.key)) { event.preventDefault(); this.walkedOn(true); }
      return;
    }
    // So does a replay: the same three skip it, and nothing else is pressed under it.
    if (this.replay) {
      if ([' ', 'Enter', 'Escape'].includes(event.key)) { event.preventDefault(); this.skipReplay(); }
      return;
    }
    if (event.target instanceof Element && event.target.closest('.rate-pop') && STAR_KEYS.has(event.key)) return;
    const key = event.key.toUpperCase();
    // The stories sit over everything, including the board that may have opened
    // them, so they answer first. Without this Enter started an innings behind
    // them — and then started it again on the way out — 'B' opened the board
    // underneath, and Esc closed the board the player had come from.
    if (this.hud.storiesOpen) {
      if (key === 'ESCAPE') { event.preventDefault(); this.hud.closeStories(); }
      return;
    }
    // The card sits over the board, so it answers before the board does. Esc
    // puts it away and hands the board back, rather than closing both or
    // pausing whatever is under the two of them.
    if (this.hud.statsOpen) {
      if (key === 'ESCAPE') { event.preventDefault(); this.hud.closeStats(); }
      return;
    }
    // The board is the thing on top while it is open, so it answers first: Esc
    // puts it away rather than pausing whatever is behind it, and the keys that
    // start an innings would otherwise start one under a sheet nobody closed.
    if (this.hud.boardOpen) {
      if (key === 'ESCAPE' || key === 'B') { event.preventDefault(); this.hud.leaveBoard(); }
      return;
    }
    if (this.hud.claimOpen) {
      if (key === 'ESCAPE') { event.preventDefault(); this.hud.closeClaim(); }
      return;
    }
    // The picker is the thing on top while it is open, so it answers first —
    // otherwise Enter starts an innings underneath a sheet nobody closed.
    if (this.hud.modesOpen) {
      if (key === 'ESCAPE') { event.preventDefault(); this.closePicker(); }
      // On a desktop the arrow keys move between the modes, as a swipe does.
      else if (key === 'ARROWLEFT' || key === 'ARROWRIGHT') { event.preventDefault(); this.hud.stepMode(key === 'ARROWRIGHT' ? 1 : -1); }
      return;
    }
    // The card opened from a match result goes back to it, rather than
    // starting a Blast innings on a key meant for the card at an innings' end.
    if (this.hud.matchScorecardOpen && (key === 'ENTER' || key === 'R' || key === 'ESCAPE')) {
      event.preventDefault();
      this.backToResult();
      return;
    }
    if (key === 'ENTER' && (this.phase === 'START' || this.phase === 'INNINGS_END')) {
      event.preventDefault();
      if (this.phase === 'INNINGS_END') this.start(); else if (this.locked) this.walkOut(); else this.modes();
    }
    else if (key === 'B' && !NO_BOARD) { event.preventDefault(); this.showBoard(); }
    else if (key === 'R' && this.phase !== 'START') { event.preventDefault(); this.start(); }
    else if (key === 'ESCAPE') { event.preventDefault(); this.togglePause(); }
    else if (key === 'M') { event.preventDefault(); this.toggleSound(); }
    else if (key === 'P' && this.super10) { event.preventDefault(); this.armSurge(); }
    else if (key === 'F' && this.super10) { event.preventDefault(); this.lookAtField(); }
  };
  /**
   * The innings clock at the moment an input actually happened.
   *
   * `elapsed` only moves once per frame, so reading it directly rounded every
   * shot to the nearest frame — sixteen milliseconds at sixty hertz and
   * thirty-three on a phone that is working hard. Against Survive's windows,
   * where a perfect shot is twenty-six milliseconds either side, that rounding
   * is most of the window: two players who pressed at genuinely different
   * moments got the same grade, and the mode would have felt like chance.
   *
   * A keyboard or pointer event carries the time it was generated, in the same
   * clock `requestAnimationFrame` is handed. So the honest answer is the
   * innings clock as of the last frame, plus however long after that frame the
   * press landed. The gap is clamped to one slow frame's worth: an event that
   * has been sitting in a queue through a stall should be treated as having
   * just happened, not as having happened in the future.
   */
  private clockAt = (at?: number) => {
    if (!this.frameClock) return this.elapsed;
    const stamp = typeof at === 'number' && at > 0 ? at : performance.now();
    return this.elapsed + Math.min(Math.max(stamp - this.frameClock, 0), 60) * this.timeScale;
  };
  /** `?matchlog=1`: each of the last frames, how long since the one before and how long its own work took. */
  private readonly frameStats: [number, number][] = [];
  /** The last error a frame threw, for `?matchlog=1`. */
  private frameError: string | null = null;
  private frameFailed(error: unknown) {
    const message = error instanceof Error ? `${error.message} ${error.stack?.split('\n')[1]?.trim() ?? ''}` : String(error);
    if (this.frameError !== message) { console.error(error); trackOnce('frame-error', `A frame threw: ${message.slice(0, 120)}`); }
    this.frameError = message;
  }
  private frame = (time: number) => {
    if (this.disposed) return;
    const since = this.previousFrame ? time - this.previousFrame : 0, began = MATCH_LOG ? performance.now() : 0;
    const dt = Math.min(since, 60); this.previousFrame = time;
    this.frameClock = time;
    if (LIVE.includes(this.phase) && !document.hidden && !this.walking) {
      // Wall-clock rather than the game's own clock, which the charge stretches
      // into slow motion: a second of slow motion is still a second of playing.
      // The walk-on is watched, not played, so it is not counted.
      this.playedMs += dt;
      marksPassed(this.playedMs).forEach(mark => trackOnce(mark, `Played ${mark.slice(7)}`));
      this.batted += dt;
      if (this.batted >= BATTED_FOLD_MS) this.foldBatting();
    }
    if (this.phase !== 'PAUSED' && !document.hidden) {
      // A stroke's film held on one frame for its swipe, on the page's clock.
      if (this.reel && this.reel.hold > 0) this.reel.hold -= dt;
      this.elapsed += dt * this.timeScale;
      // An error anywhere in a frame stopped the loop for good, the pause sheet still answering over a game that
      // never bowled again: it is caught, counted once, and the next frame comes as ever.
      try {
        this.input.flush(this.elapsed);
        if (this.catchCam) this.catchCamFrame();
        this.update();
        if (this.reel) this.reelFrame();
      } catch (error) { this.frameFailed(error); }
      try { if (this.matchPlay) this.matchFrame(); } catch (error) { this.frameFailed(error); }
      try {
        if (this.room) this.roomFrame();
        if (this.show) this.showFrame();
        if (this.replay) this.replayFrame();
        if (this.walking) this.walkOnFrame();
      } catch (error) { this.frameFailed(error); }
    }
    // Level Up covers the whole screen, so the ground under it is not drawn:
    // a phone has one GPU, and the confetti wants it.
    if (!document.hidden && !this.levelUp) { this.scene.scoreboard(this.scoreboard()); this.scene.render(this.elapsed); }
    // The sound first: on a phone the overlay is taller than the screen is.
    if (this.debug) this.hud.debug({ ...this.audio.describe(), ...this.snapshot() });
    if (MATCH_LOG) { this.frameStats.push([since, performance.now() - began]); if (this.frameStats.length > 120) this.frameStats.shift(); }
    this.frameId = requestAnimationFrame(this.frame);
  };
  /**
   * The charge, and only the charge, gets slow motion: from the swipe that
   * played it, through the run down the pitch and the hit, to a beat off the
   * bat. The ball is already resolved at the swipe, so nothing the player can
   * still affect is running slowly — the clock only stretches the replay of a
   * shot he has won.
   */
  /**
   * Super Knockout's hit-stop (Figma section 37's first beat, the owner's word on
   * 18 November 2026): the player's wicket holds the game's clock still for
   * `HIT_STOP_MS`, on the stumps flying when bowled and on the call for any other
   * way out, with the screen kicked, a white frame and a heavy knock in the hand
   * (`HUD.hitStop`). Once a ball; a free hit's wicket, not out, has none.
   */
  private hitStopUntil = 0;
  private hitStopFor: unknown = null;
  private hitStops = 0;
  private knockoutHit() {
    if (!this.knockout || !this.delivery || this.hitStopFor === this.delivery) return;
    this.hitStopFor = this.delivery;
    this.hitStopUntil = performance.now() + HIT_STOP_MS; this.hitStops++;
    this.hud.hitStop(HIT_STOP_MS);
    buzz(60);
  }
  private get timeScale() {
    if (this.hitStopUntil > performance.now()) return 0;
    // A stroke's film slows through the bat meeting the ball (`reelPace`).
    // Stopped dead while the swipe is drawn over it.
    if (this.reel) return this.reel.hold > 0 ? 0 : reelPace(this.elapsed - this.reel.start - this.reel.times.contact);
    // The batting cams' story runs at full speed: the speed is the point.
    if (this.show) return 1;
    // A replay slows through the bat meeting the ball (`replayPace`).
    // Full speed under the wipes, which are timed on the page's clock.
    if (this.replay) return this.replay.start === null || this.replay.ending !== null ? 1 : replayPace(this.elapsed - this.replay.start - this.replay.times.contact);
    // The catch camera slows through the take (`catchPace`).
    if (this.catchCam?.on) return catchPace(this.elapsed - this.catchCam.take);
    if (this.phase !== 'SHOT_RESOLVE' || !this.outcome?.advance) return 1;
    const since = this.elapsed - this.contactAt;
    // Two thirds speed, chosen from three playtest builds side by side. It
    // ran at a third, and with the run down the pitch now inside the window
    // as well as the hit, a third of that read as a replay rather than a
    // beat: over a second and a half of him walking at the ball. Half was
    // still slow; two thirds keeps the run readable and the hit still lands.
    return since < 340 ? this.chargeSlowmo : 1;
  }
  /**
   * Held between balls (H1): everyone still in drops down under the
   * scoreboard and the bowler waits at his mark, up to `HOLD_MS` a ball, the
   * ring draining. With a ball live, or the room done, a touch does nothing (H3).
   */
  private holdBoard() {
    const room = this.knockout;
    if (!room || room.finished || this.phase !== 'READY' || this.held !== null) return;
    if (this.heldBall !== this.score.balls) { this.heldBall = this.score.balls; this.heldSpent = 0; }
    const left = HOLD_MS - this.heldSpent;
    if (left <= 0) return;
    this.held = this.elapsed; this.heldWas = this.bannerUntil;
    this.bannerUntil = Math.max(this.bannerUntil, this.elapsed + left + READY_MS);
    this.hud.knockoutHeld(heldOf(room), left);
    trackOnce('knockout-held', 'The knockout scoreboard held');
  }
  /** Let go, or the ring ran out (H2): the list goes, a tick, and the bowler runs in `READY_MS` later. */
  private letGoBoard() {
    if (this.held === null) return;
    this.heldSpent += this.elapsed - this.held;
    this.held = null;
    this.hud.knockoutHeld(null, 0, this.phase === 'READY');
    if (this.phase === 'READY') { this.bannerUntil = Math.max(this.heldWas, this.elapsed + READY_MS); buzz(12); }
  }
  private update() {
    const age = this.elapsed - this.phaseStart;
    if (this.held !== null && (this.phase !== 'READY' || this.elapsed - this.held + this.heldSpent >= HOLD_MS)) this.letGoBoard();
    // The bowler waits for the field to be back on its marks — a catcher
    // jogging back from deep midwicket, the man who chased one to the rope —
    // and no longer than a few seconds past the usual wait, whatever happens.
    if (this.phase === 'READY' && age >= this.readyMs && this.elapsed >= this.bannerUntil && (this.scene.fieldSettled || age >= this.readyMs + FIELD_WAIT_MS)
      && (!this.scene.batterTapping || age >= this.readyMs + TAP_WAIT_MS)) {
      // `?yorkers=1`: every ball a yorker, on off, middle or leg as it falls, for the stumps it uproots. Practice.
      if (this.yorkerDrill && !this.challenge.playing && !this.matchPlay) this.generator.drill('YORKER', (['OFF', 'MIDDLE', 'LEG'] as const)[Math.floor(Math.random() * 3)]);
      const fuller = this.heliDrill && !this.challenge.playing && !this.matchPlay && this.lesson < 0 && this.heliBalls++ % 2 === 1;
      if (this.heliDrill && !this.challenge.playing && !this.matchPlay) this.generator.drill(fuller ? 'FAST' : 'YORKER', (['OFF', 'MIDDLE', 'LEG'] as const)[Math.floor(Math.random() * 3)]);
      this.delivery = this.lesson >= 0 ? tutorialDelivery(TUTORIAL[this.lesson], this.elapsed + GAME.runupMs)
        : this.matchPlay ? this.matchBowled(this.elapsed + GAME.runupMs)
        : this.chargeable(this.generator.next(this.elapsed + GAME.runupMs));
      // The fuller ball: a quick one pitched up to a half-volley at the shin (`FULLER`).
      if (fuller) this.delivery = { ...this.delivery, bounceZ: FULLER.bounce, rise: FULLER.rise, full: true };
      this.lightDay();
      this.attempt = null; this.outcome = null; this.bounced = false; this.specials = []; this.primed = null; this.chargeBall = false; this.meetsAt = 1;
      this.kept = null; this.keptSwing = null;
      // The ball is settled before the bowler moves, so the call goes out with
      // him. Held to the flight it gave the player under a second to see the
      // cue, change the shot he had in mind and time it — and that was most of
      // why a full meter kept going unspent.
      // The cue names one stroke. A ball on the stumps at a bowler's pace is
      // the charge's first and the scoop's second, so it is called as the
      // charge; the scoops are named for the balls only they answer — the
      // yorker, the slower ball, the quick one, the wide one.
      this.specials = !this.charged ? [] : ([
        // At the spinner his ball is the sweep's first, so it is called as the sweep.
        sweepable(this.delivery) && 'SWEEP', chargeable(this.delivery) && 'CHARGE',
        scoopable(this.delivery) && scoopLine(this.delivery, 'SCOOP') && 'SCOOP',
        scoopable(this.delivery) && scoopLine(this.delivery, 'REVERSE_SCOOP') && 'REVERSE',
      ] as const).filter((special): special is NonNullable<Primed> => !!special);
      this.primed = this.specials[0] ?? null;
      // He may still be finishing what he did after the last ball: the bowler
      // runs in while he does (see `presentResult`).
      this.scene.reset(true); this.input.reset();
      // After the reset, which hands the ball back to the quick bowler.
      this.scene.spinner(spun(this.delivery));
      // The fast bowler's second action, in half his overs: only the picture (`LEFT_ARM_ACTION`).
      { const over = Math.floor(this.score.balls / 6), spin = spun(this.delivery), asked = spin ? this.spinAsked : this.paceAsked;
        this.paceSecond = (asked === 1 || asked === 2 ? asked : spin ? spinVersionOf(this.seed, over) : paceVersionOf(this.seed, over)) === 2;
        this.slingSecond = !!this.delivery.express && this.slingSecondIn(over); }
      this.scene.express(!!this.delivery.express, this.drawnDeath(this.delivery), this.paceSecond, this.slingSecond);
      this.scene.round(!!this.delivery.round);
      this.runLead = this.scene.bowlerLead;
      this.delivery.releaseTimeMs += this.runLead; this.delivery.idealContactTimeMs += this.runLead;
      this.showConfidence(); this.setPhase('BOWLER_RUNUP');
      // The first time a spinner comes on in this browser: the keeper is up
      // at the stumps, and the card says so before the ball (`KEEPER_STEP`).
      if (spun(this.delivery)) this.teachKeeper();
      // The stands lift as he runs in, and settle once the ball has gone.
      this.audio.swellCrowd(1 + RUNUP.swell, (this.runLead + GAME.runupMs) / 1000, RUNUP.settle, 0, GAME.runupMs / 3000);
    } else if (this.phase === 'BOWLER_RUNUP' && this.elapsed < this.keeperHeld) {
      // At his mark while the keeper's card is up, and from the top of his run when it is put away:
      // his action held at its start too, or it ran on through a ball nobody saw and the real one
      // came out of him stood still at the end of it.
      this.phaseStart = this.elapsed; this.scene.holdAtMark();
    } else if (this.phase === 'BOWLER_RUNUP') {
      this.scene.runup(Math.min(1, (age - this.runLead) / GAME.runupMs));
      if (age >= this.runLead + GAME.runupMs) {
        this.delivery!.releaseTimeMs = this.elapsed; this.delivery!.idealContactTimeMs = this.elapsed + this.delivery!.durationMs; this.setPhase('BALL_IN_FLIGHT');
        // Out of the hand, onto the gun: the Marathon's, and Super10's, whose
        // five bowlers are told apart by their pace as much as their actions.
        // See `speed-gun.ts`.
        if (this.marathon || this.super10) this.hud.speed(shownKph(this.delivery!.speedKph));
      }
    } else if (this.phase === 'BALL_IN_FLIGHT' && this.delivery) {
      const since = this.elapsed - this.delivery.releaseTimeMs;
      const progress = flightProgress(this.delivery, since);
      this.scene.delivery(this.delivery, progress, since);
      const bounce = (GAME.releaseZ - this.delivery.bounceZ) / (GAME.releaseZ - GAME.contactZ);
      if (!this.bounced && progress >= bounce) { this.audio.play('bounce'); this.bounced = true; }
      if ((progress >= this.meetsAt && this.attempt) || this.elapsed >= this.delivery.idealContactTimeMs + this.swingWindow + GAME.comboMs) this.resolve();
    } else if (this.phase === 'SHOT_RESOLVE') {
      this.scene.result(this.elapsed);
      // A skied ball cracks off the bat now and is judged when it comes down.
      if (!this.contactPlayed && this.elapsed >= this.contactAt) {
        this.contactPlayed = true;
        if (this.lesson < 0 && landedSpecial(this.outcome!)) this.powerUp();
        else if (this.lesson < 0 && pulledBouncer(this.delivery!, this.attempt?.shotType, this.outcome!)) this.pullUp();
        if (this.outcome!.aerial && this.outcome!.madeBatContact) this.audio.play('hit', this.contact ?? undefined);
        this.strike();
      }
      if (!this.resultPresented && this.elapsed >= this.presentationAt) this.presentResult();
      if (this.elapsed >= this.resolveEndsAt) {
        this.setPhase('RESULT');
        if (this.milestoneDue) { this.celebrate(this.milestoneDue); this.milestoneDue = null; }
        else if (this.momentAsked) { this.celebrate(this.momentAsked, true); this.momentAsked = null; }
        else if (this.chasePassDue) this.celebrateChase();
        // After the call, not over it: the sledge is what comes back from the
        // field once the ball is dead.
        if (this.sledgeDue) { this.sledgeDue = false; this.audio.play('sledge'); }
      }
    } else if (this.phase === 'RESULT' && age >= this.resultMs) {
      // The ball is dead: a stroke worth seeing again is replayed now, and
      // the next ball waits for it (`replay.ts`).
      if (this.replay) return;
      // A Rival Match's other innings flashes up after each ball: a replay
      // waits for it to go, or the bars would hide it.
      if (this.replayQueued && performance.now() < this.ghostDownAt) return;
      if (this.replayQueued) {
        const queued = this.replayQueued; this.replayQueued = null;
        const over = !!this.changed || (this.marathon ? this.marathon.ended : this.surviving ? this.ending : this.blastOver);
        if (!this.chasePassDue && !this.noticeDue && (!over || queued.kept.bowled)) {
          this.beginReplay(queued); return;
        }
      }
      this.celebrating = 0; this.afterBallUntil = -Infinity;
      this.weekPopNow();
      if (this.lesson >= 0) {
        this.lesson++;
        if (this.lesson >= TUTORIAL.length) { this.lesson = -1; noteHowTo(false); track('tutorial-complete', 'Tutorial completed'); this.setPhase('START'); this.hud.tutorialComplete(); }
        else { this.setPhase('READY'); this.hud.coach(TUTORIAL[this.lesson], this.lesson + 1, TUTORIAL.length); }
      } else if (this.matchHolding) {
        // A match with friends: the bowler waits at his mark until the room has batted the over too (4A).
        // Out, there is nothing to wait at the crease for: the end screen comes now, and the cut settles the place on it.
        if (this.matchPlay!.out) this.end(); else this.matchWaitLine();
      } else if (this.marathon ? this.marathon.ended : this.surviving ? this.ending : this.blastOver) this.end();
      else {
        // Out, or carried off, with the innings going on: the next man walks in (`arrival.ts`).
        const out = !!this.changed || !!this.outcome?.isWicket;
        if (this.changed) this.nextBatter();
        // The Blast's wicket brings a teammate in, called and dressed as he walks out.
        else if (out && this.blastMate()) this.hand();
        if (this.noticeDue) { this.noticeDue = false; this.showHurtNote(); }
        else {
          this.setPhase('READY');
          if (arrivalDue({ out, over: false, lesson: this.lesson >= 0, demo: this.demoing, asked: this.arriveAsked, debug: this.debug,
            still: matchMedia('(prefers-reduced-motion: reduce)').matches })) this.arrive();
        }
      }
    }
  }
  private resolve() {
    const step = this.lesson >= 0 ? TUTORIAL[this.lesson] : null;
    this.outcome = step ? tutorialOutcome(step, this.delivery!, this.attempt)
      : this.marathon ? this.marathonBall()
      : this.surviving ? resolveSurvive(this.delivery!, this.attempt, this.rng, easedSkill(TAILENDER, this.ease))
      : resolveShot(this.delivery!, this.attempt, this.rng, this.charged, this.windows);
    // Super10: the swipe steers the stroke inside its arc, and the field has
    // its say on the line it went — stopped, cut off, saved, caught on the
    // rope — and a boundary is remembered for the bowlers to read.
    if (!step && this.super10 && this.s10.field) {
      const shot = this.attempt?.shotType;
      const lane = steerOf(shot, this.outcome, this.flickPlayed);
      const steered = lane ? steer(lane, this.attempt?.swipe) : null;
      if (steered) this.outcome = { ...this.outcome, angle: steered.angle };
      const line = sectorOf(this.outcome, shot), struck = this.outcome.runs;
      this.outcome = fieldRules(this.outcome, line, this.s10.field, this.rng, steered?.stretch ?? 0);
      if (this.outcome.fielder) this.mark(`fielded-${this.outcome.fielder.how}`, 'A ball fielded');
      if (lane && struck >= 4 && this.outcome.runs >= 4) this.s10.boundaries.push(line);
    }
    // Super Knockout's free hit: a wicket on it does not count (`freeHitOf`).
    if (!step && this.knockout?.freeHitOn(this.score.balls)) this.outcome = freeHitOf(this.outcome);
    if (step) this.hud.coachPlayed(step.praise, this.outcome.madeBatContact);
    else {
      this.score.record(this.outcome); this.generator.record(this.outcome);
      const delivery = this.delivery!, attempt = this.attempt;
      const ball = { armBall: delivery.style === 'ARM_BALL', swung: !!attempt,
        runs: this.outcome.runs, out: this.outcome.isWicket, missed: !this.outcome.madeBatContact };
      this.spinPulls = countStroke(this.spinPulls, { ...ball, its: !!delivery.dragged,
        played: !!attempt && spinPull(delivery, attempt, this.gradeFor(delivery, attempt)) });
      this.hooks = countStroke(this.hooks, { ...ball, its: hookable(delivery), played: attempt?.shotType === 'HOOK' });
      // His own fifty, not the side's: a Marathon's history is three innings
      // end to end, and the No. 3 has not made the opener's runs.
      this.milestoneDue = milestoneOf(this.batterHistory);
      // The other innings, one ball behind the player's own. It goes up after
      // their own result has had the screen to itself, and it is down again
      // before the next ball is bowled — see `flashGhost`.
      if (this.challenge.playing) {
        const me = this.me;
        if (me && !this.demoing) void this.challenge.ballPlayed(me, this.score.history);
        this.flashGhost(this.score.balls - 1);
      }
      if (this.surviving) {
        this.health.record(this.outcome);
        // Read in the order cricket reads it: the target first, then the last
        // ball of the tenth over, then the two ways of failing. That order is
        // what makes a blow landing on the sixtieth ball a draw rather than a
        // retirement — he had no more batting left to be unable to do.
        this.ending = endingOf(this.score.runs, this.score.balls, this.score.wickets, this.health.spent);
        this.felled = this.ending === 'RETIRED';
        this.hud.target(this.chasing, this.score.runs, this.score.balls, this.score.wickets);
      } else if (this.marathon) {
        // The meter on screen is his, and `record` marks it: `this.health` is
        // the same object, so it is not recorded twice. If he is gone the next
        // man is already padded up, and walks out once this ball is dead.
        this.changed = this.marathon.record(this.outcome);
        this.felled = this.changed === 'RETIRED';
        if (this.marathon.justSettled && !this.changed) {
          this.hud.callOut(`${this.marathon.current.batter.title} SETTLED · CONFIDENCE BUILDING`);
          this.mark('batter-settled', 'A batter settled');
        }
      } else {
        this.confidence.record(this.outcome);
        // Super10's next man walks out once this ball is dead, as the
        // Marathon's does: the score says who, by the wickets down.
        if (this.super10 && this.outcome.isWicket && !this.score.ended) this.changed = 'OUT';
        if (this.knockout) this.knockoutBall(this.delivery!, this.outcome);
      }
      this.showConfidence();
      // Not about a Marathon batter this ball has already taken out of the
      // innings: the notice would pause over the next man, with a full meter.
      if (this.hurts && this.health.critical && !this.wasCritical && !this.changed) this.turnedCritical();
      // The Test match needles a batter who is stuck rather than one who has
      // simply played a few balls — see `sledgeDue`.
      if (this.hurts) {
        this.sledgeDue = sledgeDue(this.score.history, this.lastSledge);
        if (this.sledgeDue) this.lastSledge = this.score.balls;
      } else {
        this.sledgeDue = this.sledger.record(this.outcome);
      }
    }
    this.input.reset();
    // Before the ball is struck, so the catch is planned on the camera's field.
    const catching = step ? null : this.catchShot();
    const flight = this.scene.hit(this.outcome, this.attempt?.shotType, this.delivery!, this.elapsed);
    this.contactAt = flight.contactAt; this.presentationAt = flight.presentAt; this.resolveEndsAt = flight.endAt;
    // A ball that brings a celebration keeps the camera on him: turned after the ball, it came back halfway through.
    if (this.milestoneDue || this.momentAsked) this.scene.letBallGo();
    if (!step) {
      // A six is let go once it is over the rope (`overRope`): the camera is looking up after it.
      const away = this.scene.struckTo(), six = this.outcome.runs === 6 && !!away;
      this.keepForReplay(flight.contactAt, !away ? 0 : six ? overRope(away.from, away.to, away.arrives) : away.arrives, six ? OVER_MS : undefined);
    }
    if (catching) this.beginCatchCam(catching, flight);
    this.resultPresented = false; this.contactPlayed = false;
    this.contact = this.contactOn && !step ? contactOf(this.outcome) : null;
    this.setPhase('SHOT_RESOLVE');
    if (this.outcome.aerial) this.hud.airborne();
  }
  /**
   * The wait, moved on by the ball just played. With the score, not after
   * it: the dial winding on is the same news as the number going up.
   */
  private showNearing(history: readonly ShotOutcome[]) {
    const end = nearingEnd(this.nearing, history);
    this.nearing = nearingOf(history);
    this.hud.nearing(this.nearing, end);
  }
  /** The Blast's version of `writeMarathon`: the balls written straight into the score, and the card if it ends. */
  private writeBlast(balls: (number | 'W')[]) {
    if (this.marathon || this.surviving || this.phase !== 'READY') return false;
    for (const ball of balls) {
      if (this.blastOver) break;
      this.delivery = this.generator.next(0);
      const outcome = {
        runs: typeof ball === 'number' ? ball : 0, isWicket: ball === 'W', quality: 0, feedback: '',
        timingGrade: 'MISS', timingDeltaMs: null, compatibility: 0, madeBatContact: false, aerial: false,
      } as ShotOutcome;
      const free = !!this.knockout?.freeHitOn(this.score.balls), played = free ? freeHitOf(outcome) : outcome;
      // Written, not bowled, the ball had no run-up to say it at: its slot is marked as a bowled one's is.
      if (free) this.hud.knockoutFreeHit(this.score.balls, false, true);
      this.score.record(played); this.generator.record(played);
      if (this.knockout) this.knockoutBall(this.delivery, played);
      this.chaseBall(played);
      this.weekBall();
      // Super10's next man walks out, as he would off a real ball.
      if (this.super10 && outcome.isWicket && !this.score.ended) { this.changed = 'OUT'; this.nextBatter(); }
    }
    this.hud.score(this.score);
    if (this.chasePassDue && !this.score.ended) this.celebrateChase();
    if (this.blastOver) this.end(); else this.setPhase('READY');
    return true;
  }
  private writeMarathon(balls: (number | 'W' | 'H')[]) {
    const marathon = this.marathon;
    if (!marathon || this.phase !== 'READY') return false;
    for (const ball of balls) {
      if (marathon.ended) break;
      const delivery = this.generator.next(0);
      const outcome = {
        runs: typeof ball === 'number' ? ball : 0, isWicket: ball === 'W', quality: 0, feedback: '',
        timingGrade: 'MISS', timingDeltaMs: null, compatibility: 0, madeBatContact: false, aerial: false,
        ...(ball === 'H' ? { hit: { where: 'HELMET', damage: HEALTH.full } } : {}),
      } as ShotOutcome;
      this.delivery = delivery;
      this.score.record(outcome); this.generator.record(outcome);
      this.changed = marathon.record(outcome);
      if (marathon.justSettled && !this.changed) this.hud.callOut(`${marathon.current.batter.title} SETTLED · CONFIDENCE BUILDING`);
      if (this.changed && !marathon.ended) this.nextBatter();
    }
    this.changed = null; this.felled = false;
    this.hud.score(this.score); this.showConfidence();
    if (marathon.ended) this.end(); else this.setPhase('READY');
    return this.marathonState();
  }
  /**
   * A Marathon ball. Survival's ladder resolves it with the skill of whoever
   * is in — unless he has a full meter and has played one of the special
   * strokes, and played it well enough to come off, when it is the Blast's
   * stroke and the Blast's reward. A special swipe mistimed is just the stroke
   * it was, and a Test stroke at that.
   */
  private marathonBall(): ShotOutcome {
    const delivery = this.delivery!, attempt = this.attempt;
    const special = this.charged && (advanceShot(delivery, attempt, true) || steppedOut(delivery, attempt, true)
      || slogSweep(delivery, attempt, true) || !!scoopShot(delivery, attempt, true));
    return special ? resolveShot(delivery, attempt, this.rng, true, this.windows)
      : resolveSurvive(delivery, attempt, this.rng, easedSkill(this.marathon!.current.batter, this.ease));
  }
  /** The balls the batter who played the last one has faced. The whole innings, but in a Marathon. */
  private get batterHistory() { return this.score.history.slice(this.playedFrom); }
  /**
   * The next man in, once the ball that took the last one is dead. His meter
   * is full, his nineties are his own, and he walks out standing up: the man
   * carried off was put on the ground, and nothing but a reset lifts him.
   */
  private nextBatter() {
    const marathon = this.marathon;
    this.mark(this.changed === 'OUT' ? 'batter-out' : 'batter-retired',
      this.changed === 'OUT' ? 'A batter dismissed' : 'A batter retired hurt');
    this.changed = null; this.felled = false;
    this.playedFrom = this.score.balls;
    if (marathon) this.health = marathon.current.health;
    this.wasCritical = false;
    this.nearing = null; this.hud.nearing(null, null);
    this.scene.newBatter();
    this.showConfidence();
    this.hand();
  }
  /**
   * Which way round the man in bats. A left-hander gets the ground mirrored,
   * the swipes mirrored with it and the side labels swapped, and nothing said
   * about it: a batter on the other side of the stumps says it himself.
   */
  /**
   * The Camera row on the pause sheet: the picture turned at once, the side
   * labels and Super10's map with it, and kept for the next visit. Nothing
   * about the ball moves (`camera.ts`).
   */
  private useCamera(id: CameraId) {
    if (id === this.scene.cameraId) return;
    // Tried and given up on (`camera-quit-pro`): switched away within a few balls of the same innings it was picked in.
    const was = this.cameraPicked;
    if (was && was.id === this.scene.cameraId && was.innings === this.inningsFrom && this.score.balls - was.balls < CAMERA_QUIT_BALLS) {
      this.mark(`camera-quit-${was.id}`, `Camera given up on within ${CAMERA_QUIT_BALLS} balls: ${was.id}`);
    }
    this.cameraPicked = { id, balls: this.score.balls, innings: this.inningsFrom };
    this.scene.useCamera(id); saveCamera(id);
    this.hud.cameraSwitch(id);
    this.hud.sides(this.scene.mirrored !== this.scene.facing);
    this.fieldUi.turn(this.scene.facing);
    this.mark(`camera-${id}`, `Camera: ${id}`);
  }
  /** The camera last picked on the pause menu, how many balls into which innings: for `camera-quit-…`. */
  private cameraPicked: { id: CameraId; balls: number; innings: number } | null = null;
  private hand() {
    const man = this.marathon?.current ?? null;
    // The Marathon's three are each their own; the one batter of the Blast and
    // the Test match bats the way the player said they do.
    const left = man ? man.left : readHand() === 'left';
    this.scene.leftHanded(left);
    // The labels the way round the screen shows them: turned with a camera facing him.
    this.hud.sides(left !== this.scene.facing);
    // Super10's five are named: the player opens, the kit's squad follows.
    const mate = this.blastMate();
    if (this.super10) this.hud.callOut(this.lineup()[Math.min(this.score.wickets, 4)].walkOut);
    else if (mate && !man) this.hud.callOut(mate.walkOut);
    else this.hud.walkingOut(man?.batter.title ?? null);
    // The Blast's No. 2 and No. 3 are teammates, in the player's kit with their own gear.
    if (mate) this.scene.teammate(mate);
    // Each of Super10's five has his own number on his back.
    if (this.super10) this.scene.shirtNumber(super10Number(this.score.wickets));
  }
  /**
   * The player has had enough, from the pause card. Refused before twenty
   * overs; after them it is an innings finished like any other, and counts
   * like one when the Marathon has a career to count it toward.
   */
  private declare = () => {
    if (this.phase !== 'PAUSED' || !this.marathon?.declare()) return;
    this.hud.pause(false);
    this.mark('declared', 'Innings declared');
    this.end();
  };
  /**
   * A special stroke, on the hit: the ground greys round him and the ball for
   * a second and fire streaks out of him, and the doodle goes up behind him,
   * he and the ball cut back out over it. See `powerDoodle`. The burst is
   * dealt from a shuffled bag of its five styles, off `Math.random` and never
   * the innings' seed, so which one comes up leaves the bowling alone. `low`
   * is a scoop, whose bursts move out from under the squat.
   */
  private powerUp(style: PowerStyle = this.powerStyles.next(), low = !!this.outcome?.scooped) {
    this.powerStyle = style;
    this.scene.power(this.elapsed);
    // From his eyes (Pro Cam) there is nobody to draw it round: the picture cuts to Close for it.
    this.scene.moment(POWER_DOODLE_MS);
    const { back, cutout } = this.hud.power(this.scene.batterOnScreen(), POWER_DOODLE_MS, style, low);
    this.scene.cutout(back, cutout, POWER_DOODLE_MS);
    // The Blast's ground lets the fireworks off for one: see `FIREWORKS_MS`.
    if (this.mode === 'CLASSIC') this.scene.fireworks(this.elapsed, FIREWORKS_MS.special);
    track('special-shot', 'Played a special stroke on a full meter');
  }
  /**
   * A bouncer pulled and hit, on the hit: focus lines, a swoosh behind the bat
   * and a streak behind the ball. See `pulledBouncer` and `pullDoodle`.
   */
  /**
   * A new stroke, filmed for its What's new story (`ShotReel.ts`), over and over
   * until the story moves on: the game's ground and its own scene, the bowler
   * bowling the ball the stroke answers and the player's batter playing it in
   * time, the camera the film's. Nothing is scored or counted; the innings's
   * state is never touched, which is why it plays only where no innings is
   * going on — off the cover, or once one is over — and says so.
   */
  private reel: {
    shot: ReelShot; start: number; times: ReelTimes; delivery: Delivery; beat: (beat: ReelBeat) => void;
    swung: boolean; struck: boolean; presentAt: number; cheered: boolean;
    /** How much longer it holds on this frame for the swipe, page milliseconds; and whether it has this go. */
    hold: number; cued: boolean;
  } | null = null;
  private reelCrowd = false;
  private playReel(shot: ReelShot | null, beat: (beat: ReelBeat) => void): boolean {
    if (!shot) {
      if (!this.reel) return false;
      this.reel = null;
      this.scene.cinematic(null); this.scene.reset();
      if (this.reelCrowd) { this.reelCrowd = false; this.audio.crowd(null); }
      return false;
    }
    if (this.phase !== 'START' && this.phase !== 'INNINGS_END') return false;
    if (!this.reel) {
      const look = this.myLook(); this.scene.dressBatter(look.outfit, look.bat, look.guard);
      this.scene.leftHanded(readHand() === 'left');
      this.scene.cinematic((now, ball) => this.reel ? reelCamera(this.reel.shot, now - this.reel.start, ball) : reelCamera(shot, 0, null));
      // The stands murmur under it off the cover, where they are quiet; after an innings they are already there.
      if (this.phase === 'START') { this.reelCrowd = true; this.audio.crowd(MURMUR.blast); }
    }
    this.beginReel(shot, beat);
    return true;
  }
  /** A go of the film, from the bowler at his mark. */
  private beginReel(shot: ReelShot, beat: (beat: ReelBeat) => void) {
    const times = reelTimes(shot), start = this.elapsed;
    this.scene.reset(); this.scene.spinner(false); this.scene.express(false); this.scene.round(false);
    this.reel = { shot, start, times, delivery: reelDelivery(shot, start + times.release), beat, swung: false, struck: false, presentAt: Infinity, cheered: false, hold: 0, cued: false };
    beat('again');
  }
  /** One frame of the film, as `update` plays a ball: run-up, flight, the stroke, the ball away. */
  private reelFrame() {
    const reel = this.reel!, t = this.elapsed - reel.start, { times, shot, delivery } = reel;
    if (t >= reelLength(shot)) { this.beginReel(shot, reel.beat); return; }
    if (t < times.runup) return;
    if (t < times.release) { this.scene.runup(Math.min(1, (t - times.runup) / GAME.runupMs)); return; }
    if (!reel.struck) {
      const since = this.elapsed - delivery.releaseTimeMs;
      const progress = flightProgress(delivery, since);
      this.scene.delivery(delivery, progress, since);
      // The frame before the bat comes down: held, the swipe drawn over it, then on from here.
      if (!reel.cued && t >= times.swing) { reel.cued = true; reel.hold = CUE.ms; reel.beat('cue'); return; }
      if (!reel.swung && reel.cued && reel.hold <= 0) {
        reel.swung = true;
        this.scene.swing(reelStroke(shot), this.elapsed, delivery, false, false, false, false, 2, reelMeets(shot));
      }
      if (progress < reelMeets(shot)) return;
      const outcome = reelOutcome(shot, delivery), flight = this.scene.hit(outcome, reelStroke(shot), delivery, this.elapsed);
      reel.struck = true; reel.presentAt = Math.min(flight.presentAt, this.elapsed + AFTER_MS / 2);
      this.audio.play('hit');
      // The hooked six's flash, as the game gives it (`pulledBouncer`).
      if (outcome.hooked && outcome.runs === 6) this.scene.pull(this.elapsed, PULL_PENS[this.pullPen].swish);
      reel.beat('hit');
    }
    this.scene.result(this.elapsed);
    if (!reel.cheered && this.elapsed >= reel.presentAt) {
      reel.cheered = true;
      const runs = shot === 'hook' ? 6 : 4;
      this.scene.cheer(runs === 6 ? 'hit-six' : 'hit-four', this.elapsed, 0, 1, '');
      this.audio.cheer(boundaryCheer(runs, 1, false));
    }
  }
  /**
   * The batting cams' What's new story (`CameraShow.ts`), filmed through the
   * game's own cameras on one clock: the classic view, the Close cam, his
   * eyes under the PRO CAM band, the sling bowler's three quick ones left
   * alone, then the pause menu, where it holds. As the stroke stories, only
   * off the cover or once an innings is over; the camera the player picked,
   * the kit and the light are put back after it.
   */
  private show: {
    kind: CamShow; start: number; plan: ShowPlan; beat: (beat: ShowBeat) => void;
    told: CamBeat | null; boxed: boolean;
    /** The ball now being bowled, which of the three, and whether it is past him. */
    go: number; delivery: Delivery | null; passed: boolean; read: number;
  } | null = null;
  /** What the show put aside, to put back: the player's camera, and whether it took the crowd's murmur up. */
  private showAside: { camera: CameraId; crowd: boolean } | null = null;
  private playShow(kind: CamShow | null, beat: (beat: ShowBeat) => void): boolean {
    if (!kind) {
      if (!this.show) return false;
      this.show = null;
      const aside = this.showAside!; this.showAside = null;
      this.scene.reset(); this.scene.express(false);
      this.scene.useCamera(aside.camera);
      this.scene.whites(this.test); this.light(this.test ? 'day' : blastLights());
      if (aside.crowd) this.audio.crowd(null);
      return false;
    }
    if (this.phase !== 'START' && this.phase !== 'INNINGS_END') return false;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    if (this.reel) this.playReel(null, () => {});
    if (this.show) this.playShow(null, () => {});
    const look = this.myLook(); this.scene.dressBatter(look.outfit, look.bat, look.guard);
    this.scene.leftHanded(readHand() === 'left');
    this.scene.cinematic(null);
    // A Test match by day: whites, the red ball against them, the Tests' own ground.
    this.scene.whites(true); this.scene.stands(groundFor(ASKED_GROUND, 'test', VENUE_COIN.test)); this.scene.brand(false); this.scene.time('day');
    this.scene.reset(); this.scene.spinner(false); this.scene.round(false); this.scene.express(true);
    // The stands murmur under it off the cover, where they are quiet; after an innings they are already there.
    const crowd = this.phase === 'START';
    if (crowd) this.audio.crowd(MURMUR.blast);
    this.showAside = { camera: this.scene.cameraId, crowd };
    this.scene.useCamera('classic');
    this.show = { kind, start: this.elapsed, plan: showPlan(), beat, told: null, boxed: false, go: -1, delivery: null, passed: false, read: -1 };
    return true;
  }
  /** One frame of the show: the beat, the camera, and the ball in play. */
  private showFrame() {
    const show = this.show!, t = this.elapsed - show.start, { plan } = show;
    const camera = cameraAt(t);
    if (camera !== this.scene.cameraId) this.scene.useCamera(camera);
    const beat = beatAt(t, plan);
    if (beat !== show.told) { show.told = beat; show.beat({ beat }); }
    // The frame round him on the Close cam, once the camera has stood there a frame.
    if (beat === 'close' && !show.boxed && t > BEATS.close + 80) {
      show.boxed = true;
      // Down to his feet or to where the words begin, whichever is higher: on the Close cam his feet are off the foot of the screen.
      const at = this.scene.batterOnScreen(), top = at.head.y - (at.feet.y - at.head.y) * .08;
      const bottom = Math.min(at.feet.y + 8, at.height * .7), w = Math.min(at.width * .5, (at.feet.y - at.head.y) * .6);
      // Centred a little to the off side of his helmet, where his body and bat are on this lens.
      show.beat({ beat, box: { x: at.head.x - w * .38, y: top, w, h: Math.max(40, bottom - top) } });
    }
    const ball = plan.balls.find(one => t >= one.start && t < one.end);
    if (!ball) return;
    if (ball.go !== show.go) {
      show.go = ball.go; show.passed = false;
      this.scene.reset();
      show.delivery = showDelivery(ball.go, show.start + ball.release);
    }
    const delivery = show.delivery!;
    if (t < ball.release) { this.scene.runup(ball.runFrom + (1 - ball.runFrom) * (t - ball.start) / (ball.release - ball.start)); return; }
    if (!show.passed) {
      const since = this.elapsed - delivery.releaseTimeMs;
      // The gauge reads each ball once, as it leaves his hand, however long the frame was.
      if (show.read !== ball.go) { show.read = ball.go; show.beat({ beat: 'speed', kph: delivery.speedKph, go: ball.go }); }
      const progress = flightProgress(delivery, since);
      this.scene.delivery(delivery, progress, since);
      if (progress < 1) return;
      show.passed = true;
      this.scene.hit(showOutcome(delivery), undefined, delivery, this.elapsed);
    }
    this.scene.result(this.elapsed);
  }
  /**
   * The action replay (`replay.ts`). What the scene was told about the ball in
   * play — the swing as it was played, and once it is resolved the ball and
   * its outcome — kept so that it can be told again.
   */
  private keptSwing: Kept['swing'] | null = null;
  private kept: Kept | null = null;
  /** A replay due once this ball is dead, and the ball as `replayDue` read it. */
  private replayQueued: { kept: Kept; ball: ReplayBall } | null = null;
  private replayLog = freshLog();
  /** The camera the last replay was shown from, so the next is another (`pickAngle`). */
  private lastAngle: string | null = null;
  /** `?replayangle=midoff` and the like: every replay from that camera, for looking at it. */
  private readonly angleAsked = new URLSearchParams(location.search).get('replayangle');
  /** The pause sheet's switch: off, nothing is ever replayed. */
  private replaysOn = (() => { try { return localStorage.getItem(REPLAYS_KEY) !== 'off'; } catch { return true; } })();
  /**
   * `?replay=1` replays every ball that qualifies, under `?debug=1` too, for
   * looking at it; `?replay=due` as a player would get them, under `?debug=1`
   * too, for the checks; `?replay=0` none. Otherwise not under `?debug=1`, whose
   * checks time their innings to the ball, nor for a player who asked for less
   * motion.
   */
  private readonly replayAsked: 'every' | 'off' | null = (() => {
    const asked = new URLSearchParams(location.search).get('replay');
    if (asked === '1') return 'every';
    if (asked === 'due') return null;
    if (asked === '0' || this.debug) return 'off';
    return matchMedia('(prefers-reduced-motion: reduce)').matches ? 'off' : null;
  })();
  /** The replay playing: wiping in (`start` null), playing from `start`, or wiping out from `ending`. */
  private replay: {
    kept: Kept; angle: ReplayAngle; begun: number; start: number | null; ending: number | null; times: ReplayTimes; delivery: Delivery;
    swung: boolean; struck: boolean; played: boolean; skipped: boolean;
    /** Where the struck ball is going, once it is struck: the second camera's. */
    to: readonly [number, number, number] | null;
  } | null = null;
  /** The ball just resolved, kept; and replayed once it is dead if it is one to replay. */
  private keepForReplay(contactAt: number, arrives: number, held?: number) {
    const delivery = this.delivery, outcome = this.outcome;
    // Bowled — played on, or beaten, or left alone — is shown from the bowler's end, the ball all the way.
    const bowled = outcome?.wicketType === 'BOWLED';
    // Any other stroke a shade mistimed, or off the edge, that still went for
    // four or six gets the camera too, as a stroke of its own (`mistimed`).
    const mistimed = !!outcome && outcome.runs >= 4 && (!!outcome.edged || (outcome.timingGrade !== 'PERFECT' && outcome.timingGrade !== 'GOOD'));
    const swing = bowled ? { ...(this.keptSwing ?? NO_SWING), stroke: 'bowled' as const }
      : this.keptSwing && !this.keptSwing.stroke && mistimed ? { ...this.keptSwing, stroke: 'mistimed' as const } : this.keptSwing;
    if (!swing || !delivery || !outcome) return;
    const release = delivery.releaseTimeMs;
    this.kept = { delivery: { ...delivery }, swing, outcome, swingAfter: swing.at - release, resolveAfter: this.elapsed - release, contactAfter: contactAt - release, arrives, held, bowled };
    // Super10, the Blast and a Rival Match in either, and the Test Marathon at
    // a pace of its own (`MARATHON_PACE`); not Survival, practice's tutorial or a demo.
    if (!(this.super10 || this.mode === 'CLASSIC' || this.marathon) || this.demoing || this.lesson >= 0) return;
    if (!this.replaysOn || this.replayAsked === 'off') return;
    // Replays are off in Super Knockout: a room bats on while you watch one.
    if (this.knockout) return;
    const ball: ReplayBall = { stroke: swing.stroke, grade: outcome.timingGrade, runs: outcome.runs, wicket: outcome.isWicket, index: this.score.balls - 1 };
    const due = replayDue(ball, this.replayLog, {
      cap: this.super10 ? REPLAYS_PER_INNINGS.super10 : this.marathon ? REPLAYS_PER_INNINGS.marathon : REPLAYS_PER_INNINGS.blast,
      ...(this.marathon ? MARATHON_PACE : {}),
      // The ball brings something of its own to celebrate: that, and no replay over it.
      // A skier put down has had the catch camera on it already. A batter
      // bowled is shown before the next man walks out or the card comes up.
      blocked: !!this.milestoneDue || !!this.momentAsked || (!bowled && (!!this.changed || this.blastOver)) || !!outcome.dropped,
      roll: Math.random(), every: this.replayAsked === 'every',
    });
    if (due) this.replayQueued = { kept: this.kept, ball };
  }
  /** Whose colours the replay's wipe and tag wear: the end card's band for the mode. */
  private get replayLook(): ReplayLook { return this.super10 ? 'super10' : this.marathon ? 'marathon' : 'blast'; }
  /** The wipe in: the cut to the replay is made under it (`stageReplay`). */
  private beginReplay({ kept, ball }: { kept: Kept; ball: ReplayBall }) {
    this.replayLog = shownLog(this.replayLog, ball);
    const times = replayTimes(kept);
    const angle = pickAngle(kept.swing.stroke!, this.lastAngle, Math.random(), this.angleAsked);
    this.lastAngle = angle.id;
    this.replay = { kept, angle, begun: this.elapsed, start: null, ending: null, times, delivery: kept.delivery, swung: false, struck: false, played: false, skipped: false, to: null };
    this.hud.replayWipe(this.replayLook);
    this.mark(`replay-${kept.swing.stroke}`, 'A stroke replayed');
    this.mark(`replay-${kept.swing.stroke}-${angle.id}`, 'A stroke replayed, by its camera');
  }
  /** Under the wipe: the scene set to a moment before he swings, the camera the replay's. */
  private stageReplay() {
    const replay = this.replay!, { kept, times } = replay;
    // Every man there is, so a ball sent behind square has somebody to go for it.
    this.scene.replayField(true, this.super10 ? this.s10.field?.men ?? null : null);
    this.scene.reset(); this.scene.homeField();
    this.scene.spinner(spun(kept.delivery));
    this.scene.express(!!kept.delivery.express, this.drawnDeath(kept.delivery), this.paceSecond, this.slingSecond);
    this.scene.round(!!kept.delivery.round);
    const start = this.elapsed, shift = start + times.release - kept.delivery.releaseTimeMs;
    replay.start = start;
    replay.delivery = { ...kept.delivery, releaseTimeMs: kept.delivery.releaseTimeMs + shift, idealContactTimeMs: kept.delivery.idealContactTimeMs + shift };
    // The ball is already on its way: the bowler's action set running as if
    // his run-up had been watched, so he is in his follow-through.
    this.scene.runup((start - replay.delivery.releaseTimeMs + GAME.runupMs) / GAME.runupMs);
    // The stroke from its camera, then, once his finish is reached, the ball going away.
    const pose = replayCamera(replay.angle), cut = times.contact + CUT_AFTERS[kept.swing.stroke!];
    const follows = !kept.bowled && kept.outcome.madeBatContact;
    this.scene.cinematic((now, ball) => follows && this.replay?.to && now - start >= cut ? fieldCamera(this.replay.to, ball, kept.outcome.runs === 6) : pose);
    this.scene.keeperIn(true);
    this.hud.walkOn(1); this.hud.replayTag(true, this.replayLook);
  }
  /** One frame of it, as `update` plays a ball: the stroke, and the ball only from the bat on. */
  private replayFrame() {
    const replay = this.replay!, { kept, times, delivery } = replay;
    if (replay.start === null) { if (this.elapsed >= replay.begun + WIPE_MS / 2) this.stageReplay(); return; }
    if (replay.ending !== null) { if (this.elapsed >= replay.ending + WIPE_MS / 2) this.endReplay(); return; }
    const t = this.elapsed - replay.start;
    if (t >= times.end) { replay.ending = this.elapsed; this.hud.replayWipe(this.replayLook); return; }
    if (!replay.struck) {
      const since = this.elapsed - delivery.releaseTimeMs;
      // Bowled opens on the bowler's last strides: his action until the ball is out of his hand.
      if (since < 0) { this.scene.runup((since + GAME.runupMs) / GAME.runupMs); return; }
      this.scene.delivery(delivery, flightProgress(delivery, since), since);
      const swing = kept.swing;
      if (!replay.swung && since >= kept.swingAfter) {
        replay.swung = true;
        this.scene.swing(swing.shot, this.elapsed, delivery, swing.charging, swing.lofted, swing.sweeping, swing.levelled, swing.version, swing.meets, swing.cutting, swing.spinPulling, swing.helicopter);
      }
      if (since >= kept.resolveAfter) { this.scene.hit(kept.outcome, swing.shot, delivery, this.elapsed); replay.struck = true; replay.to = this.scene.struckTo()?.to ?? null; }
    }
    const contact = delivery.releaseTimeMs + kept.contactAfter;
    if (!replay.played && this.elapsed >= contact) { replay.played = true; this.audio.play('hit'); }
    if (replay.struck) this.scene.result(this.elapsed);
    // Nothing of the ball coming in: it is seen from the bat on. Bowled is the ball, all the way.
    if (this.elapsed < contact && !kept.bowled) this.scene.hideBall();
  }
  /** A tap, Space, Enter or Escape: straight to the wipe out. */
  private skipReplay() {
    const replay = this.replay;
    if (!replay || replay.ending !== null || replay.skipped) return;
    replay.skipped = true;
    this.mark(`replay-skipped-${replay.kept.swing.stroke}`, 'A replay skipped');
    this.mark(`replay-skipped-${replay.kept.swing.stroke}-${replay.angle.id}`, 'A replay skipped, by its camera');
    if (replay.start === null) { this.endReplay(); return; }
    replay.ending = this.elapsed; this.hud.replayWipe(this.replayLook);
  }
  /** Over, under the wipe out: the game's camera, the batter in his guard and the field on its marks. */
  private endReplay() {
    const replay = this.replay;
    if (!replay) return;
    this.replay = null;
    this.replayLog = endedLog(this.replayLog, replay.skipped);
    if (replay.start !== null) { this.scene.cinematic(null); this.scene.keeperIn(false); this.scene.replayField(false); this.scene.reset(); this.scene.homeField(); }
    this.hud.walkOn(null); this.hud.replayTag(false);
  }
  /** Cut short with no wipe, by a pause or a new innings. */
  private stopReplay() {
    if (!this.replay) return;
    const started = this.replay.start !== null;
    this.replay = null;
    if (started) { this.scene.cinematic(null); this.scene.keeperIn(false); this.scene.replayField(false); this.scene.reset(); this.scene.homeField(); }
    this.hud.walkOn(null); this.hud.replayTag(false); this.hud.replayWipe(null);
  }
  /**
   * The catch camera going with a skied ball (`catch-cam.ts`): the game's
   * picture until `cut`, then its own, slowed round the take, and the game's
   * again at `until`, when the call goes up.
   */
  private catchCam: { shot: CatchShot; cut: number; take: number; until: number; hands: readonly [number, number, number]; on: boolean } | null = null;
  /**
   * `?catchcam=1` shows every ball it can, under `?debug=1` too and every
   * skier that fell safe for four put down (`spillable`); `?catchcam=0`
   * none. Otherwise not under `?debug=1`, nor for a player who asked for less
   * motion, nor with the pause sheet's Replays switched off.
   */
  private readonly catchAsked: 'every' | 'off' | null = (() => {
    const asked = new URLSearchParams(location.search).get('catchcam');
    if (asked === '1') return 'every';
    if (asked === 'due') return null;
    if (asked === '0' || this.debug) return 'off';
    return matchMedia('(prefers-reduced-motion: reduce)').matches ? 'off' : null;
  })();
  /**
   * Whether this ball goes up to somebody with the camera after it, decided
   * before it is struck. A skier that fell safe for four in the Blast or
   * Super10 is shown put down on the rope half the time (`SPILL_ODDS`): its
   * four is the four it was, and only the call and the picture say otherwise.
   * The field gets the men the game's view never shows, so a skier to fine
   * leg is caught at fine leg.
   */
  private catchShot(): CatchShot | null {
    if (this.lesson >= 0 || this.demoing || !this.replaysOn || this.catchAsked === 'off') return null;
    if ((this.super10 || this.mode === 'CLASSIC') && spillable(this.outcome!) && (this.catchAsked === 'every' || Math.random() < SPILL_ODDS))
      this.outcome = { ...this.outcome!, dropped: true, spilled: true, feedback: 'DROPPED · FOUR' };
    // Super10: a ball a boundary rider got to out of the game's picture — a
    // sweep or a pull cut off or saved in the deep — followed to him too.
    const rider = this.outcome!.fielder;
    const shot = catchShotOf(this.outcome!)
      ?? (this.super10 && rider?.deep && (rider.how === 'cut' || rider.how === 'saved') && offScreen(rider.angle) ? 'field' : null);
    if (!shot) return null;
    // The stumping is the keeper's alone: no field to join.
    if (shot === 'stumped') return shot;
    const field = this.super10 ? this.s10.field : null;
    if (field) { const drawn = drawnOf(field); this.scene.catchField(true, field.men.filter(man => !drawn.includes(man))); }
    else this.scene.catchField(true);
    return shot;
  }
  private beginCatchCam(shot: CatchShot, flight: { contactAt: number; endAt: number }) {
    if (shot === 'stumped') {
      // From just after the ball beats the bat, slowed round the take, the
      // call going up as the bails go.
      const { take, bails } = this.scene.stumpingTimes();
      const until = take + STUMPING.hold;
      this.catchCam = { shot, cut: flight.contactAt + STUMPING.cutIn, take, until, hands: [0, 0, 0], on: false };
      this.resolveEndsAt = Math.max(this.resolveEndsAt, until);
      this.presentationAt = Math.max(this.presentationAt, bails);
      this.mark('catch-cam-stumped', 'A stumping watched');
      return;
    }
    const struck = this.scene.struckTo();
    if (!struck) { this.scene.catchField(false); return; }
    const times = catchTimes(shot, flight.contactAt, flight.contactAt + struck.arrives, flight.endAt);
    this.catchCam = { shot, ...times, hands: struck.to, on: false };
    // The call and the crowd go up the moment he takes it (or puts it down,
    // or gets to it), over the camera's picture; the ball is dead, and the
    // next ball comes, once the game's picture is back.
    this.resolveEndsAt = Math.max(this.resolveEndsAt, times.until);
    this.presentationAt = times.take;
    this.mark(`catch-cam-${shot}`, 'A skier followed');
  }
  /** Before the frame's `update`: the cut to it, and the cut back. */
  private catchCamFrame() {
    const cam = this.catchCam!;
    if (!cam.on && this.elapsed >= cam.cut && this.elapsed < cam.until) {
      cam.on = true;
      this.scene.cinematic((_, ball) => cam.shot === 'stumped' ? STUMPING_CAMERA : catchCamera(cam.hands, ball));
      this.scene.keeperIn(true); this.hud.walkOn(1); this.hud.catching(true);
    }
    if (this.elapsed >= cam.until) this.endCatchCam();
  }
  /** The game's picture back, and the field as it was in play; or cut short by a pause or a new innings. */
  private endCatchCam() {
    const cam = this.catchCam;
    if (!cam) return;
    this.catchCam = null;
    if (cam.on) { this.scene.cinematic(null); this.scene.keeperIn(false); this.hud.walkOn(null); this.hud.catching(false); }
    this.scene.catchField(false);
  }
  private pullUp() {
    this.scene.pull(this.elapsed, PULL_PENS[this.pullPen].swish);
    this.scene.cutout();
    this.scene.moment(PULL_DOODLE_MS);
    this.hud.pull(this.scene.batterOnScreen(), PULL_DOODLE_MS, this.pullPen);
    track('pulled-bouncer', 'Pulled a bouncer');
  }
  /**
   * `?pullpen=ice` and the like: which colours a pulled bouncer's focus lines
   * and swoosh are drawn in, for trying them against each other. White and
   * blue unless a link names another of `PULL_PENS`.
   */
  private readonly pullPen: PullPen = (() => {
    const asked = new URLSearchParams(location.search).get('pullpen') ?? '';
    return asked in PULL_PENS ? asked as PullPen : 'ice';
  })();
  private readonly powerStyles = new ShuffleBag(POWER_STYLES);
  /** The burst the last special stroke was drawn with, for the debug snapshot. */
  private powerStyle: PowerStyle | null = null;
  /**
   * Which of the hundred's four ways he plays it (`HundredStyle`): drawn
   * afresh each hundred, a quarter each, off the page's dice and never the
   * seed, so no ball moves. `?hundred=jump`, `gun`, `sword` or `sky` asks for
   * one every time, and is not practice.
   */
  private readonly hundredAsked = ((): HundredStyle | null => {
    const asked = new URLSearchParams(location.search).get('hundred') as HundredStyle;
    return HUNDRED_STYLES.includes(asked) ? asked : null;
  })();
  /** The way the last hundred was played, for the checks. */
  private hundredPlayed: HundredStyle | null = null;
  /** A moment: see `milestoneDue`. */
  private celebrate(moment: Moment, asked = false) {
    const { kind } = moment;
    // Which celebration the batter plays: the raised bat for every other
    // fifty, one of the hundred's four ways for a hundred, the jump for six
    // sixes, and the three big ones their own.
    if (kind === 'century') this.hundredPlayed = moment.style ?? this.hundredAsked ?? HUNDRED_STYLES[Math.floor(Math.random() * HUNDRED_STYLES.length)];
    const pose: Celebration = kind === 'fifty' || kind === 'raise' ? 'fifty' : kind === 'century' ? hundredPose(this.hundredPlayed!)
      : kind === 'six-sixes' ? 'hundred' : kind;
    this.celebrating = celebrationLength(pose);
    this.scene.celebrate(this.elapsed, pose);
    // And for a milestone, as long as he celebrates it.
    if (this.mode === 'CLASSIC') this.scene.fireworks(this.elapsed, Math.max(FIREWORKS_MS.milestone, this.celebrating));
    this.scene.moment(this.celebrating);
    const { back, cutout } = this.hud.milestone(moment, this.scene.batterOnScreen(), this.celebrating);
    this.scene.cutout(back, cutout, this.celebrating);
    this.scene.cheer(kind, this.elapsed, moment.mark, 1, this.batter.name);
    // The crowd with it, the biggest cheer there is, in a Test too, falling
    // away: the fifty's the sooner, the hundred's on past him into the next
    // ball's run-up, and the big ones the longest.
    this.audio.cheer(milestoneCheer(CHEER[kind]));
    // Named for the mode it was reached in, and the raised bat for its mark:
    // 150, 250 and 350 are one celebration and three different innings.
    if (!asked) this.mark(kind === 'raise' ? `raise-${moment.mark}` : kind, MOMENT_SAID[kind]);
  }
  /**
   * The bat meets the ball: the knock in the hand, the camera in and the
   * chips off the blade (`contact.ts`). The sound goes with the
   * clip, where it is played. A player who has asked for less motion keeps the
   * knock and the sound and loses the rest.
   */
  private strike() {
    const contact = this.contact;
    if (!contact) return;
    buzz(contact.buzz);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    this.scene.struck(contact, this.elapsed);
  }
  private presentResult() {
    this.resultPresented = true;
    const outcome = this.outcome!;
    if (this.lesson < 0) { this.hud.score(this.score); this.showNearing(this.batterHistory); this.chaseBall(outcome); this.inviteBall(); this.weekBall(); }
    this.hud.result(outcome, this.chargeMiss);
    // A boundary rider out of the picture: the side label it went past says who.
    const away = outcome.fielder && offScreen(outcome.fielder.angle);
    if (away && outcome.fielder) this.fieldUi.light({ side: ((away === 'leg') !== this.scene.mirrored) !== this.scene.facing ? 'left' : 'right', name: outcome.fielder.name });
    // And on the map, the line it went.
    if (this.super10 && this.lesson < 0 && outcome.madeBatContact) this.fieldUi.shot(sectorOf(outcome, this.attempt?.shotType), outcome, this.takerOf(outcome));
    if (outcome.hit) {
      // The blow lands with the call rather than before it, so the flash, the
      // kick and the words are one event instead of three.
      this.hud.blow(outcome.feedback);
      this.audio.play('edge');
      // The one that finishes him puts him on the ground. It is the only blow
      // that does, which is what makes it read as the end rather than as
      // another dent in the meter.
      if (this.felled) this.scene.fall(this.elapsed, outcome.hit.where);
    }
    const sound = outcomeSound(outcome);
    // The bat's own sounds are voiced by how it was hit; a skied ball's was at the bat, and what it comes to is plain.
    if (sound && !(outcome.aerial && sound === 'hit')) this.audio.play(sound, !outcome.aerial && sound !== 'wicket' ? this.contact ?? undefined : undefined);
    // What he does once the ball is done with, on some of the balls that call
    // for it (`afterBall`): looking at the bat after a classic drive, and so on.
    // A ball left alone has no stroke, and only a milestone missed off it is
    // taken at all: bowled shouldering arms on 99 is the worst of them.
    {
      const stroke = this.attempt ? this.scene.stroke : null, scored = outcome.madeBatContact && outcome.runs > 0;
      const kind = afterBall(stroke, {
        scored, four: outcome.runs === 4,
        beaten: (!outcome.madeBatContact || !!outcome.edged) && !outcome.hit,
        wicket: outcome.isWicket, milestone: !!this.milestoneDue, stumped: outcome.wicketType === 'STUMPED',
        heartbreak: this.lesson < 0 && !this.felled ? disappointment(this.batterHistory) : null,
        hurt: this.felled ? null : outcome.hit?.where ?? null,
        last: this.lesson < 0 && !!(this.marathon ? this.marathon.ended : this.surviving ? this.ending : this.score.ended),
      }, {
        last: this.lastAfterBall, since: this.afterBallSince, sweeps: this.sweepsScored,
        history: this.batterHistory, pace: PACES[this.mode],
        favourites: this.marathon ? HABITS[(this.marathon.batters.length - 1) % HABITS.length] : undefined,
      }, Math.random());
      if (scored && stroke && !stroke.charging && (stroke.swept || stroke.shot === 'SCOOP' || stroke.shot === 'REVERSE_SCOOP')) this.sweepsScored++;
      this.afterBallSince++;
      // The bowler waits at his mark only as long as he must: he runs in while
      // the batter finishes, and the ball leaves his hand as the batter is back
      // in his guard, not a run-up later. Out, the result is held for him, so
      // that neither the next man nor the end of the innings comes in over it.
      if (kind) {
        const until = this.scene.afterBall(kind, this.elapsed);
        this.bannerUntil = Math.max(this.bannerUntil, until - GAME.runupMs);
        if (outcome.isWicket) this.afterBallUntil = until;
        this.lastAfterBall = kind; this.afterBallSince = 0;
      }
    }
    // The stands for a boundary, once the call is made and not when the ball
    // leaves the bat: a skied one may yet be caught.
    if (!outcome.isWicket && (outcome.runs === 4 || outcome.runs === 6)) {
      // Bigger, and more of the stands up, the more of them have come in a row (`crowd.ts`).
      const streak = boundaryStreak(this.batterHistory);
      this.scene.cheer(outcome.runs === 6 ? 'hit-six' : 'hit-four', this.elapsed, 0, streak, this.batter.name);
      this.audio.cheer(boundaryCheer(outcome.runs, streak, this.test));
    }
    // A wicket goes quiet under a groan; one that cost him a milestone, or a
    // man carried off, is sent off with a softer cheer once it has.
    if (outcome.isWicket) this.knockoutHit();
    if (outcome.isWicket || this.felled) {
      // The screen's word for how he went: bowled, out for nothing, or out.
      const runs = this.batterHistory.reduce((sum, ball) => sum + ball.runs, 0);
      this.scene.arenaCue('wicket', this.elapsed, outcome.wicketType === 'BOWLED' ? 'BOWLED' : runs === 0 ? 'DUCK' : 'OUT');
      this.audio.groan(this.test ? GROAN.outTest : GROAN.out);
      this.audio.hushCrowd(HUSH.depth, HUSH.hold, HUSH.recover, HUSH.after);
      if (this.felled || (this.lesson < 0 && outNearMilestone(this.batterHistory))) this.audio.cheer(SEND_OFF, SEND_OFF.after);
    } else if (nearMiss({ test: this.test, express: !!this.delivery?.express, attempted: !!this.attempt, outcome })) {
      this.audio.groan(GROAN.near);
    }
  }
  /**
   * What the board has to say about the innings just played, answered from the
   * board already on screen so nothing waits on the network at the one moment a
   * wait would be felt. A board that has not loaded is not a reason to say
   * nothing: the store ranks it properly either way, and the worst case is an
   * offer that turns out to be a place in the sixties.
   */
  /**
   * What the rank header says under the place: a first innings in this mode,
   * how far a new best climbed, or how far off the fifty a place below it is —
   * read off where the post left the player, however far down.
   */
  private cardNoteFor(rows: readonly { runs: number }[], runs: number): HUD['cardNote'] {
    const first = (heldCareer(this.careerMode).innings ?? 0) <= 1;
    const held = this.standing?.innings === this.innings ? this.standing.standing : null;
    const standing = held ? ('team' in held ? held.team : held) : null;
    if (!standing?.rank) return { first, sub: null };
    if (standing.rank > rows.length && rows.length >= 50) {
      const short = this.careerMode === 'classic' && rows[49] ? rows[49].runs - runs + 1 : null;
      const best = this.careerMode === 'classic' && this.best > 0 ? ` · best ${this.best}` : '';
      return { first, sub: { tone: 'off', text: short && short > 0 ? `${short} runs off the top 50${best}` : `Outside the top 50${best}` } };
    }
    if (this.standing?.improved && standing.was && standing.rank < standing.was.rank) {
      const up = standing.was.rank - standing.rank;
      return { first, sub: { tone: 'new', text: `New best · up ${up} ${up === 1 ? 'place' : 'places'}` } };
    }
    if (this.standing?.improved && standing.was) return { first, sub: { tone: 'new', text: 'New best' } };
    if (!this.standing?.improved && standing.was && !first) {
      const best = this.careerMode === 'classic' && this.best > 0 ? `  \u00b7  ${this.best}` : '';
      return { first, sub: { tone: 'stands', text: `Best still stands${best}` } };
    }
    return { first, sub: null };
  }

  private offerBoard() {
    if (this.super10) return this.offerSuper10();
    const played = asInnings(this.score);
    this.hud.cardNote = this.cardNoteFor(this.board, played.runs);
    const offer = cardOffer(this.boardSeen, this.board, played, Date.now(), this.player);
    // An innings that had nothing to offer stays quiet in a private window too:
    // the strip is there to say what is being missed, and a two-run innings was
    // missing nothing.
    this.hud.offerClaim(this.postedOffer(offer), readPlayer(), this.board, played, this.player);
    this.drawHero();
  }

  /** The same, asked of Super10's board and answered on Super10's card. */
  private offerSuper10() {
    const played = super10From(this.score);
    this.hud.cardNote = this.cardNoteFor(this.super10Rows, played.runs);
    const offer = super10Offer(this.super10Seen, this.super10Rows, played, Date.now(), this.player);
    this.hud.offerClaim(this.postedOffer(offer), readPlayer(), this.super10Rows.map(super10AsBoardRow), asInnings(this.score), this.player);
    this.drawHero();
  }

  /** The same, asked of both Marathon ladders and answered on the Marathon's card. */
  private offerMarathon() {
    const played = marathonFigures(this.marathon!);
    const rows = this.marathonShown ?? { team: [], solo: [] };
    const offer = marathonOffer(!!this.marathonRows, rows, { team: teamOf(played), solo: soloOf(played) }, Date.now(), this.player);
    this.hud.cardNote = this.cardNoteFor(rows.team, played.runs);
    this.hud.offerMarathonClaim(this.postedOffer(offer), readPlayer(), rows.team, this.player);
    this.drawHero();
  }

  /** The same, asked of the Test ladder and answered on the Test card. */
  private offerSurvive() {
    const played = this.survived();
    const offer = surviveOffer(this.surviveSeen, this.surviveRows, played, Date.now(), this.player);
    this.hud.cardNote = this.cardNoteFor(this.surviveRows, played.runs);
    this.hud.offerSurviveClaim(this.postedOffer(offer), readPlayer(), this.surviveRows, played, this.player);
    this.drawHero();
  }

  /**
   * The strip's key. An innings already beaten by the player's own row has
   * nothing to register, so its key opens the board; anything else opens the
   * form.
   *
   * The form opens for a returning player too, filled in with the name and kit
   * they last batted under. It used to send straight off, which saved them a tap
   * and left them no way to change either — and an innings that beats their own
   * best is exactly the moment somebody wants a different name on it.
   */
  private startClaim = () => {
    // A private window has no place to claim, and nor does practice, so the key is the board's.
    if (['standing', 'private', 'practice', 'placed'].includes(this.hud.offerKind)) return this.showBoard();
    this.mark('claim-open', 'Claim form opened');
    this.hud.openClaim();
  };

  /**
   * The innings, offered. The store ranks it and answers with the board it
   * made, so where the player actually landed comes back rather than being
   * guessed at — and the board on screen is up to date the moment they open it.
   */
  private async sendClaim() {
    const entry = this.hud.claimEntry.name ? this.hud.claimEntry : readPlayer();
    if (!this.canRegister || this.practising) return this.showBoard();
    if (!entry || !this.player) return this.hud.openClaim();
    // A new name is held to the rules here as well as on the board, so a name
    // that cannot be claimed says why at once rather than after a round trip.
    // The name this browser already bats under is the board's to judge: it was
    // claimed under whatever the rules were then, and goes on working.
    const typed = cleanName(entry.name), mine = readPlayer();
    if (!mine || foldName(mine.name) !== foldName(typed)) {
      const problem = nameProblem(typed, foldName(typed));
      if (problem) {
        this.mark('claim-name-refused', 'Name failed the rules');
        return this.hud.claimFailed(problem);
      }
    }
    this.hud.claimSending(true);
    if (this.hud.offerKind === 'name') return this.sendName(entry.name, entry.avatar);
    // Each mode offers its own innings to its own ladder. The store keeps the
    // two under separate keys, so the mode travels with the figures rather than
    // being inferred from their shape at the far end.
    const result = this.marathoning && this.marathon
      ? await submitMarathon(this.player, entry.name, entry.avatar, marathonFigures(this.marathon))
      : this.surviving
      ? await submitSurvive(this.player, entry.name, entry.avatar, this.survived())
      : this.super10
      ? await submitSuper10(this.player, entry.name, entry.avatar, super10FiguresFrom(this.score))
      : await submitInnings(this.player, entry.name, entry.avatar, asInnings(this.score));
    if (this.disposed) return;
    if (!result.ok) {
      this.mark(result.taken ? 'claim-name-taken' : 'claim-failed',
        result.taken ? 'Name already held' : 'Claim rejected');
      return this.hud.claimFailed(result.reason ?? 'That did not go through.', result.taken === true, result.held);
    }
    this.mark('claim-done', 'Innings put on the board');
    writePlayer({ name: entry.name.trim(), avatar: entry.avatar });
    void this.catchUpOnPassword(true);
    // Handed over once and kept nowhere else. If this browser does not write
    // it down now, nothing in the world can show it again — which is exactly
    // what makes it worth asking the player to put it somewhere safe.
    if (result.key) {
      keepKey(result.key);
      track('key-issued', 'Career key issued');
    }
    // The Marathon's two rows, from what the store answered with, and its tab
    // opened on the place just taken. It has no careers to refresh yet.
    if (this.marathoning) {
      if (result.board) this.marathonRows = result.board as MarathonPayload;
      this.hud.claimDone();
      this.boardActions = true;
      this.offerFirstKey();
      return this.openMarathon(this.marathonLadder);
    }
    // Claiming a name is what puts a career already counted onto the career
    // boards, so the copies held from before it are wrong the moment this
    // returns — including the card's, which was drawn with no name on it.
    const claimed = this.careerMode;
    delete this.careerBoards[claimed];
    delete this.myCareer[claimed];
    forgetCareer();
    // The board is where the place the player just took is written, so that is
    // where they are taken — with the keys carried onto it, since it is now the
    // screen they are on.
    this.hud.claimDone();
    // Each call answers with its own ladder's board; which one came back is
    // decided by which one was asked, so the mode is what reads it.
    if (this.super10) {
      if (result.board) this.takeSuper10(result.board as Super10Payload);
      this.boardActions = true;
      this.offerFirstKey();
      return this.openBoard('super10', 'best');
    }
    if (this.surviving) {
      if (result.board) {
        // The rows the claim answered with are newer than anything a fetch
        // started before it can bring back, so that fetch is retired here
        // rather than left to land on top of the place just taken.
        this.surviveEpoch++;
        this.surviveSeen = true;
        this.surviveRows = (result.board as SurvivePayload).rows;
      }
      this.boardActions = true;
      this.offerFirstKey();
      return this.openBoard('survive', 'best');
    }
    if (result.board) {
      this.boardEpoch++;
      this.boardSeen = true;
      this.board = (result.board as BoardPayload).rows;
    }
    // Drawn from what the store just handed back rather than fetched again, so
    // the place the player took is on screen and not a cached fifty from before
    // they took it. The tab is set by hand for the same reason.
    this.boardTab = 'classic';
    // The tab the sheet is showing, as well as the mode it is of. This draws
    // the board by hand rather than through `openBoard`, which is what sets
    // both — and a player who had been looking at My Stats when they
    // registered came back to a sheet whose own tab did nothing, because the
    // row still thought that was where they were.
    this.sheetTab = 'classic';
    this.boardLadder = 'best';
    this.boardActions = true;
    this.offerFirstKey();
    this.hud.board({ rows: this.board, youId: this.player, state: 'ready', actions: true });
  }

  /**
   * A name on its own, for a player whose innings earned no place on a board.
   * Nothing goes on a board, so none is opened: the card stays where it is,
   * the strip goes, and the key comes up over it — the name is what the key
   * opens, and this is the moment there is one.
   */
  private async sendName(name: string, avatar: number) {
    const result = await claimName(this.player!, name, avatar);
    if (this.disposed) return;
    if (!result.ok) {
      this.mark(result.taken ? 'claim-name-taken' : 'claim-failed',
        result.taken ? 'Name already held' : 'Name claim rejected');
      return this.hud.claimFailed(result.reason ?? 'That did not go through.', result.taken === true, result.held);
    }
    this.mark('name-claimed', 'Name claimed without a board place');
    writePlayer({ name: result.name ?? name.trim(), avatar });
    void this.catchUpOnPassword(true);
    if (result.key) {
      keepKey(result.key);
      track('key-issued', 'Career key issued');
    }
    // Every career counted so far is on the career boards under the name now,
    // so the copies held from before it — the card's among them — are stale.
    this.careerBoards = {};
    this.myCareer = {};
    forgetCareer();
    this.hud.claimDone();
    // The card's one slot: it was offering a way back to a player with no
    // name, and holds the key to the name they have now.
    this.hud.offerRestorePanel = this.offerRestoreOnCard();
    this.hud.careerKey(this.careerKeyHeld(), { panel: true, bar: false });
    this.offerFirstKey();
  }

  /**
   * The innings put on the board by itself, for a player with a name: the
   * name was asked for before the first ball and said it goes on the boards,
   * so a place earned is a place taken, with nothing left to press. Not from
   * a private window, nor practice, nor a Rival Match, whose card is the
   * match's — those keep the offers they always had.
   */
  private get autoPosting() {
    return !!readPlayer() && !!this.player && this.canRegister && !this.practising && !this.challenge.playing && !this.demoing;
  }
  /** Which innings has been posted, or is being, and where it landed. */
  private posted: { innings: number; place: number | null; posting: boolean } | null = null;
  /** The innings whose post failed: its card goes back to asking, by hand. */
  private postFailed = 0;
  /** The one post an innings gets, however many ways it is asked for: see `postOnce`. */
  private postFor: { innings: number; result: Promise<SubmitResult<unknown>> } | null = null;
  /**
   * Where the last innings posted left the player on its mode's whole board,
   * and where they stood before it — a place however far below the fifty.
   * Nothing draws it yet; the redrawn end card and board read it (UI v1).
   */
  private standing: {
    innings: number; mode: CareerMode; standing: NonNullable<SubmitResult['standing']>; improved: boolean;
    /** The Marathon's two ladders, each improved or not. */
    by?: { team: boolean; solo: boolean } | null;
    /** Super10's Batters board, beside its team total's standing above. */
    solo?: { standing: PostStanding; improved: boolean } | null;
  } | null = null;

  /**
   * The offer as the card shows it: a place earned is posted and said as
   * taken; everything else is `shownOffer`'s.
   */
  private postedOffer(offer: CardOffer): CardOffer {
    if (!this.autoPosting || this.postFailed === this.innings) return this.shownOffer(offer);
    // Once the store has said where this innings left the player, that is what
    // the card says — on the fifty or below it, a new best or a best still
    // standing — whatever the board on screen would have guessed.
    const placed = this.placeNow();
    if (placed) return { kind: 'placed', place: placed, posting: false };
    if (this.posted?.innings === this.innings) return { kind: 'placed', place: this.posted.place, posting: this.posted.posting };
    if (offer.kind === 'claim') {
      void this.autoPost(offer.place);
      return { kind: 'placed', place: offer.place, posting: true };
    }
    // Every other innings goes up too, and says nothing: the store keeps only
    // a best, so one that does not beat it changes nothing there, and what it
    // answers is where the player stands — off the bottom of the fifty as
    // readily as on it. The card is the one it always was.
    //
    // Posted whether or not the board is in: the card goes by what the store
    // answers, so a board arriving after the post cannot turn this innings into
    // a best already standing. Until it answers, the card says it is going up.
    void this.quietPost();
    return readPlayer() ? { kind: 'placed', place: null, posting: true } : this.shownOffer(offer);
  }

  /**
   * An innings posted once, whichever way it is asked for. The card can be
   * drawn before the board arrives — no place to offer, so it is posted
   * quietly — and drawn again once it does, with a place to claim; the two
   * share the one post, or the second would find the first already standing
   * and report it as the place the player had before.
   */
  private postOnce(): Promise<SubmitResult<unknown>> {
    const innings = this.innings;
    if (this.postFor?.innings === innings) return this.postFor.result;
    const mine = readPlayer()!, player = this.player!;
    const result: Promise<SubmitResult<unknown>> = this.marathoning && this.marathon
      ? submitMarathon(player, mine.name, mine.avatar, marathonFigures(this.marathon))
      : this.surviving
      ? submitSurvive(player, mine.name, mine.avatar, this.survived())
      : this.super10
      ? submitSuper10(player, mine.name, mine.avatar, super10FiguresFrom(this.score))
      : submitInnings(player, mine.name, mine.avatar, asInnings(this.score));
    this.postFor = { innings, result };
    return result;
  }


  /** What every post does with a good answer: the key it may carry, and where it left the player. */
  private tookPost(innings: number, result: SubmitResult<unknown>) {
    if (result.key) {
      keepKey(result.key);
      track('key-issued', 'Career key issued');
    }
    const improved = typeof result.improved === 'object' ? result.improved.team || result.improved.solo : !!result.improved;
    const by = typeof result.improved === 'object' ? { team: !!result.improved.team, solo: !!result.improved.solo } : null;
    const solo = result.solo ? { standing: result.solo.standing, improved: result.solo.improved } : null;
    if (result.standing) this.standing = { innings, mode: this.careerMode, standing: result.standing, improved, by, solo };
    if (result.around) this.aroundOf = { innings, around: result.around };
    if (innings === this.innings && this.phase === 'INNINGS_END') {
      this.chaseCard(result);
      // Who it went past and who is next, where no chase strip says it already.
      this.hud.cardAround(this.chaseLive ? null : result.around ?? null);
      this.drawHero();
      this.topOfTheBoard(result);
    }
  }

  /** Who the last post went past and who stands next, for the rank hero. */
  private aroundOf: { innings: number; around: NonNullable<SubmitResult['around']> } | null = null;

  /**
   * The end card's player card as the rank hero (Figma 14E): for a named
   * player, once the store has said where the innings left them. Everybody
   * else, and the moment before the store answers, keeps the card as it was.
   */
  private drawHero() {
    const mine = readPlayer();
    const held = this.standing?.innings === this.innings ? this.standing.standing : null;
    const standing = held ? ('team' in held ? held.team : held) : null;
    if (this.phase !== 'INNINGS_END' || !mine?.name || !standing?.rank || this.practising || this.challenge.playing || this.demoing) {
      this.hud.rankHero(null, null);
      return;
    }
    const rows: readonly (BoardRow | TeamRow | SurviveRow | Super10Row)[] = this.marathoning ? this.marathonShown?.team ?? []
      : this.surviving ? this.surviveRows : this.super10 ? this.super10Rows : this.board;
    const own = rows.find(row => ownsHandle(row.handle, this.player)) ?? null;
    const survive = this.surviving ? this.survived() : null;
    const runs = this.marathoning && this.marathon ? marathonFigures(this.marathon).runs : survive ? survive.runs : asInnings(this.score).runs;
    const improved = this.standing!.by ? this.standing!.by.team : this.standing!.improved;
    const chase = this.chaseLive;
    let judged: Parameters<typeof heroView>[0]['chase'] = null;
    let bar = '';
    if (chase) {
      const now = standing.rank, was = standing.was?.rank ?? null;
      const said = chase.result
        ? surviveVerdict(chase.name, chase.result, surviveResultOf(this.survived()), { now, was })
        : verdict(chase, this.chaseRuns, { now, was });
      judged = { name: chase.name, target: chase.target, key: chase.result ? surviveGoal(chase.name, chase.result).key : undefined, beat: said.beat, title: said.title, line: said.line };
      if (!said.beat && !chase.result) bar = chaseBarMarkup({ chase, runs: this.chaseRuns, best: this.chaseBest });
    }
    const view = heroView({
      name: mine.name, modeName: HERO_MODE[this.careerMode], place: standing.rank, was: standing.was?.rank ?? null, total: standing.total, improved,
      measure: survive ? 'result' : 'runs',
      innings: { runs, line: survive ? surviveResult(survive) : undefined },
      best: own ? { runs: own.runs, line: survive ? surviveResult(own as SurviveRow) : undefined } : null,
      chase: judged,
      around: this.aroundOf?.innings === this.innings ? this.aroundOf.around : null,
    });
    // The hero says the chase now, so its strip makes way.
    if (chase) this.hud.chaseStrip(null);
    this.hud.rankHero(rankHeroMarkup(view, bar), { innings: this.innings, from: standing.was?.rank ?? null, confetti: !!judged?.beat });
  }

  /**
   * An innings that earned no place, posted for where it leaves the player.
   * The card moves only for a place below the fifty, which it now says: "You
   * are #73". A best that still stands is already on the card.
   */
  private async quietPost() {
    const innings = this.innings;
    if (this.postFor?.innings === innings || !readPlayer() || !this.player) return;
    const result = await this.postOnce();
    if (this.disposed || this.innings !== innings || !result.ok) return;
    this.tookPost(innings, result);
    this.reoffer();
  }

  /** Where the store put the player after this innings, once it has said; null until then. */
  private placeNow(): number | null {
    const held = this.standing?.innings === this.innings ? this.standing.standing : null;
    const standing = held ? ('team' in held ? held.team : held) : null;
    return standing?.rank ?? null;
  }

  /**
   * Once an innings, whatever redraws the card meanwhile. What the store
   * answers with is the board with the player on it, and the place is read off
   * that rather than the one guessed from the board on screen.
   */
  private async autoPost(guess: number | null) {
    const mine = readPlayer(), innings = this.innings;
    if (!mine || !this.player) return;
    this.posted = { innings, place: guess, posting: true };
    const result = await this.postOnce();
    if (this.disposed || this.innings !== innings) return;
    if (!result.ok) {
      // Back to asking, by hand: the key and the form say what went wrong.
      this.mark('auto-post-failed', 'Innings could not be posted by itself');
      this.posted = null;
      this.postFailed = innings;
      return this.reoffer();
    }
    this.mark('auto-posted', 'Innings put on the board by itself');
    this.tookPost(innings, result);
    let rows: readonly { handle: string }[] = [];
    if (this.marathoning) {
      if (result.board) this.marathonRows = result.board as MarathonPayload;
      const team = this.marathonShown?.team ?? [];
      rows = team.some(row => ownsHandle(row.handle, this.player)) ? team : this.marathonShown?.solo ?? [];
    } else if (this.surviving) {
      if (result.board) {
        this.surviveEpoch++;
        this.surviveSeen = true;
        this.surviveRows = (result.board as SurvivePayload).rows;
      }
      rows = this.surviveRows;
    } else if (this.super10) {
      if (result.board) this.takeSuper10(result.board as Super10Payload);
      rows = this.super10Rows;
    } else {
      if (result.board) {
        this.boardEpoch++;
        this.boardSeen = true;
        this.board = (result.board as BoardPayload).rows;
      }
      rows = this.board;
    }
    // The career boards carry the name now, so the copies from before are stale.
    delete this.careerBoards[this.careerMode];
    delete this.myCareer[this.careerMode];
    forgetCareer();
    const at = rows.findIndex(row => ownsHandle(row.handle, this.player));
    this.posted = { innings, place: at >= 0 ? at + 1 : guess, posting: false };
    this.reoffer();
    this.redrawKeyPlacements();
  }

  /** The strip drawn again for the innings on the card, from what is held now. */
  private reoffer() {
    if (this.phase !== 'INNINGS_END') return;
    if (this.marathoning) this.offerMarathon();
    else if (this.surviving) this.offerSurvive();
    else this.offerBoard();
  }

  /**
   * The first key a player is ever handed, on the beat the board opens on the
   * row they have just taken.
   *
   * Here rather than anywhere earlier because claiming a name is the moment a
   * key starts being worth anything: restoring takes a name and a key
   * together, so before there is a name there is nothing for a key to open.
   * It is closed by hand and never on a clock — a message that takes itself
   * away while somebody is looking at their own name was never read.
   */
  private offerFirstKey() {
    const held = this.careerKeyHeld();
    if (held) this.hud.keyToast(held);
  }

  /**
   * The first ball he is one blow from being carried off.
   *
   * Counted every innings it happens, because "how many players ever meet the
   * injury meter at all" is the question the whole mode turns on and the result
   * events cannot answer it — an innings that goes critical and is then bowled
   * out reports only the bowling.
   *
   * The panel is shown once per device and never again. It pauses first: the
   * gap between deliveries is four hundred milliseconds and a card that arrives
   * inside it would eat a ball the player never saw.
   */
  private turnedCritical() {
    this.wasCritical = true;
    this.mark('critical-reached', 'Batter one blow from being carried off');
    if (SURVIVE_ONLY || hurtNoteSeen()) return;
    this.noticeDue = true;
  }

  /**
   * The notice itself, in the gap between deliveries. It takes the guard phase
   * first and then pauses over it, so dismissing it hands back an innings
   * waiting to bowl rather than one mid-ball.
   */
  private showHurtNote() {
    markHurtNoteSeen();
    this.setPhase('READY');
    this.togglePause();
    this.hud.hurtNote(() => { if (this.phase === 'PAUSED') this.togglePause(); }, this.health.injury);
  }

  /**
   * The innings, counted toward this player's career.
   *
   * Sent after every innings that finishes, with nothing asked of the player
   * and nothing waiting on the answer — the card is already on screen by the
   * time this lands. That is the whole point of it: the career boards say
   * "all time", and an all-time total assembled only out of the innings
   * somebody chose to register would be a total of their good days.
   *
   * A private window is left out, the same way it is left out of claiming a
   * place. Its id does not survive the session, so every innings played in one
   * would open a career that is never added to again.
   *
   * The innings carries an id of its own so it can be sent twice safely, and it
   * is sent twice on purpose: a reply lost on the way back is indistinguishable
   * from a request that never arrived, so the second attempt is the only way to
   * be sure a counted innings was counted — and the store throws away the one
   * it has already seen.
   */
  private countThisInnings() {
    if (!this.player || !this.canRegister || this.practising) return;
    const mode = this.careerMode;
    // The career's own tally, not the board's row: it carries what each batsman
    // made, which the six totals on a row cannot say. The Marathon's is the very
    // innings its boards are sent, every batter's figures with it.
    const tally: BlastTally | SurviveTally | MarathonTally | Super10Tally = this.marathon ? marathonFigures(this.marathon)
      : this.surviving ? { ...this.survived(), sixes: this.score.sixes, fours: this.score.fours }
      : this.super10 ? super10From(this.score)
      : blastTally(this.score);
    const nonce = mintNonce();
    const innings = this.innings, ended = this.weekEnded;
    // What he batted in, for the year recap: read now, as it was worn, not when
    // the answer lands. In Super10 that is the team's kit, gloves and pads and
    // all, never the room's.
    const worn = this.myLook();
    const look = this.super10 ? { kit: this.super10Kit().id, bat: worn.bat.id } : { kit: worn.outfit.id, bat: worn.bat.id, guard: worn.guard.id };
    // The career as it stood before this innings, read before it is sent,
    // because the climb is the difference between the two and there is
    // nowhere else it is written down. Read here and not when the answer
    // lands: `countInnings` writes the answer into the mirror before handing
    // it back, so a mirror read then is already the new career and nothing
    // would ever have been climbed. The mirror stands in on the first innings
    // of a session, when nothing has been fetched yet: it is this browser's
    // own last word on the career and it is what the card would have drawn.
    const was = this.myCareer[mode]?.career ?? heldCareer(mode);
    let climbed = false;
    const send = () => countInnings<AnyCareer>(this.player!, mode, tally, readPlayer(), nonce, look, this.scene.cameraId, ended).then(mine => {
      if (this.disposed) return true;
      if (!mine?.career) return false;
      const granted = mine.granted ?? null;
      // A first innings is an arrival, not a climb, for the count.
      this.markClimb(mode, was.innings ? was : null, mine.career, granted);
      // The screen, though, is for anybody the innings carried onto a new
      // rung — once, though the innings may be sent twice — and only while
      // its card is still the one up.
      const rung = climbedTo(mode, was, mine.career, granted);
      const levelling = !!rung && !climbed && !this.demoing && this.innings === innings && this.phase === 'INNINGS_END';
      if (rung) climbed = true;
      if (levelling) this.showLevelUp(mode, was, mine.career, granted);
      this.myCareer[mode] = {
        career: mine.career, name: mine.name, avatar: mine.avatar, granted: mine.granted ?? null,
      };
      if (mine.week && 'rewards' in mine.week) this.takeRewards(mine.week.rewards);
      if (this.innings === innings) this.weekPosted(mine.week ?? null);
      // The boards held from before this innings no longer have it on them, so
      // the next open asks again rather than drawing a career one innings old.
      delete this.careerBoards[mode];
      this.unlocksAfter(innings);
      return true;
    });
    void send().then(landed => {
      if (landed || this.disposed) return;
      setTimeout(() => { if (!this.disposed) void send(); }, RETRY_MS);
    });
  }

  /**
   * A rung climbed, counted once.
   *
   * The ladder is the whole argument for a career board — an all-time total
   * nobody is climbing is a list — and until now nothing said whether anybody
   * was climbing it. It is the rarest event the game sends and the one that
   * says most: a rung nobody reaches is the same as no rung at all, and that is
   * a sentence about thresholds that only this can settle.
   *
   * Once per rung per session, because the innings that carries a player over
   * is deliberately sent twice — a reply lost on the way back is
   * indistinguishable from a request that never arrived — and a promotion
   * counted twice is a promotion that did not happen.
   */
  private markClimb(mode: CareerMode, was: AnyCareer | null, now: AnyCareer, granted: Granted | null) {
    const climbed = climbedTo(mode, was, now, granted);
    if (climbed) this.markOnce(`tier-${climbed.key}`, `Reached ${climbed.name}`);
  }

  /** Level Up, while it is up. */
  private levelUp: LevelUp | null = null;
  /**
   * Level Up (`src/ui/LevelUp.ts`): the full screen for an innings that
   * carried the career onto a new rung, over the innings card, which GO TO
   * SCORECARD hands back to. The unlocks the same innings earned wait for it
   * and follow it. A preview (`?levelup=1`, `__cricket.levelUp`) counts and
   * shares nothing of its own and is followed by nothing.
   */
  private showLevelUp(mode: CareerMode, was: AnyCareer, now: AnyCareer, granted: Granted | null, preview = false, tries = 0) {
    if (this.levelUp || this.disposed) return;
    // New #1 goes first: a climb the same innings earned waits for it, and for
    // the store's answer to the post to say whether there is one, a few tries.
    if (this.topSpot) { this.levelUpAfter = () => this.showLevelUp(mode, was, now, granted, preview); return; }
    const answering = !preview && this.phase === 'INNINGS_END' && this.postFor?.innings === this.innings && this.standing?.innings !== this.innings;
    if (answering && tries < 10) {
      const innings = this.innings;
      window.setTimeout(() => { if (!this.disposed && this.innings === innings && this.phase === 'INNINGS_END') this.showLevelUp(mode, was, now, granted, preview, tries + 1); }, 500);
      return;
    }
    const batting = readPlayer();
    const who = batting?.name ? { name: batting.name, avatar: batting.avatar ?? 0 } : null;
    const standing = bestStanding(mode, placesOf(this.careerBoards[mode]?.boards ?? {}, this.player));
    const factsOf = (career: AnyCareer) => statsFacts(mode, career, { name: who?.name ?? '', avatar: who?.avatar ?? 0, granted }, standing);
    const before = factsOf(was), after = factsOf(now);
    this.putRatingAway();
    if (!preview) this.mark(`levelup-${after.tier.key}`, `Level up: ${after.tier.name}`);
    this.levelUp = new LevelUp(this.hud.viewport, { before, after, who }, {
      share: status => {
        if (!preview) this.mark('levelup-share', 'Shared the card from Level up');
        return this.hud.shareCareer(after, status);
      },
      scorecard: () => {
        if (!preview) this.mark('levelup-scorecard', 'Went on to the scorecard from Level up');
        this.closeLevelUp(!preview);
      },
      cheer: (size, at) => this.audio.cheer({ size, peak: size === 'big' ? .75 : .55, decay: 2.4, swell: .35 }, at),
    });
  }
  private closeLevelUp(thenUnlocks: boolean) {
    if (!this.levelUp) return;
    this.levelUp.close();
    this.levelUp = null;
    document.querySelector<HTMLElement>('#end:not(.hidden) .k-cta')?.focus({ preventScroll: true });
    // New #1 decided while Level Up was up plays now, and the unlocks wait in the room behind it.
    const top = this.topAfter;
    this.topAfter = null;
    if (top && this.phase === 'INNINGS_END') this.showTopSpot(top);
    if (thenUnlocks && this.phase === 'INNINGS_END') this.celebrateUnlocks();
  }
  /** New #1 decided while Level Up was already up: it follows Level Up rather than being lost. */
  private topAfter: TopSpotView | null = null;
  /** New #1, while it plays. */
  private topSpot: TopSpot | null = null;
  /** A Level Up the same innings earned, waiting for New #1 to finish. */
  private levelUpAfter: (() => void) | null = null;
  /** The innings New #1 has played for: once an innings, however many times the store is asked. */
  private topTaken = -1;

  /**
   * New #1 (Figma section 15, `src/ui/TopSpot.ts`): when the store's answer
   * to the post says this innings took the top of a board it was not the top
   * of before. A named player's real innings only: never practice, a Rival
   * Match or a demo, and a private window or a guest posts nothing to answer.
   */
  private topOfTheBoard(result: SubmitResult<unknown>) {
    const mine = readPlayer();
    const held = result.standing;
    if (!held || !mine?.name || this.topTaken === this.innings || this.practising || this.challenge.playing || this.demoing) return;
    const standing = 'team' in held ? held.team : held;
    if (!tookTheTop(standing.rank, standing.was?.rank ?? null)) return;
    const survive = this.surviving ? this.survived() : null;
    const board: readonly (BoardRow | TeamRow | SurviveRow)[] = this.marathoning
      ? (result.board as MarathonPayload | undefined)?.team.rows ?? this.marathonShown?.team ?? []
      : this.surviving ? (result.board as SurvivePayload | undefined)?.rows ?? this.surviveRows
      : (result.board as BoardPayload | undefined)?.rows ?? this.board;
    const runs = this.marathoning && this.marathon ? marathonFigures(this.marathon).runs : survive ? survive.runs : asInnings(this.score).runs;
    // The player first, as the store has them now, then everybody else in order.
    const rows = [
      { name: mine.name, avatar: mine.avatar ?? 0, runs, you: true, line: survive ? surviveResult(survive) : undefined },
      ...board.filter(row => !ownsHandle(row.handle, this.player)).map(row => ({
        name: row.name, avatar: row.avatar, runs: row.runs, you: false, line: this.surviving ? surviveResult(row as SurviveRow) : undefined,
      })),
    ];
    const view = topSpotView({ mode: this.careerMode, you: { name: mine.name, avatar: mine.avatar ?? 0 }, rows, was: standing.was?.rank ?? null, measure: survive ? 'result' : 'runs' });
    // The top of an empty board is not taken from anybody.
    if (!view?.second) return;
    this.topTaken = this.innings;
    this.mark(`top-${this.careerMode}`, 'Took the top of a board');
    this.showTopSpot(view);
  }

  private showTopSpot(view: TopSpotView) {
    if (this.topSpot || this.disposed) return;
    if (this.levelUp) { this.topAfter = view; return; }
    // An unlock already up gives way: one celebration is the end of an innings.
    if (this.unlock) { this.unlock.close(); this.unlock = null; }
    this.putRatingAway();
    this.topSpot = new TopSpot(this.hud.viewport, view, {
      card: () => document.querySelector<HTMLElement>('#end:not(.hidden)') ?? document.querySelector<HTMLElement>('#end-survive:not(.hidden)'),
      target: () => document.querySelector<HTMLElement>('#card-hero:not(.hidden) .rh-place'),
      cheer: () => this.audio.cheer({ size: 'big', peak: .8, decay: 2.6, swell: .3 }),
      done: () => {
        this.topSpot = null;
        const next = this.levelUpAfter;
        this.levelUpAfter = null;
        if (next) next();
        else document.querySelector<HTMLElement>('#end:not(.hidden) .k-cta')?.focus({ preventScroll: true });
      },
    });
  }

  /** New #1 by board over a made-up board: the preview's keys and the checks'. */
  private previewTopSpot(mode: CareerMode = this.careerMode) {
    this.topSpot?.close();
    const result = mode === 'survive';
    const made = (name: string, avatar: number, runs: number, balls: number) => ({ name, avatar, runs, you: false, line: result ? `Won off ${balls} balls` : undefined });
    const runsOf = mode === 'marathon' ? [412, 403, 398, 390, 385] : mode === 'survive' ? [96, 91, 88, 84, 80] : [154, 150, 148, 145, 141];
    const mine = readPlayer();
    const you = { name: mine?.name || 'You', avatar: mine?.avatar ?? 1 };
    const rows = [
      { ...you, runs: runsOf[0], you: true, line: result ? 'Won off 38 balls' : undefined },
      made('Riya', 0, runsOf[1], 41), made('Kabir', 3, runsOf[2], 44), made('Meera', 4, runsOf[3], 47), made('Arjun', 2, runsOf[4], 52),
    ];
    const view = topSpotView({ mode, you, rows, was: 6, measure: result ? 'result' : 'runs' });
    if (view) this.showTopSpot(view);
  }

  /** Level Up for a rung, by name, over whatever is on screen: the preview's keys and the checks'. */
  private previewLevelUp(key: string, mode: CareerMode = this.careerMode) {
    const rung = Math.max(1, TIERS.findIndex(one => one.key === key));
    const tier = TIERS[rung] ?? TIERS[2], below = TIERS[rung - 1];
    const field = mode === 'survive' ? 'balls' : 'runs';
    const held = heldCareer(mode);
    // Just short of the rung before, a little over it after: the innings that tipped it.
    const step = Math.max(1, Math.round((tier.at[mode] - below.at[mode]) * .03));
    const was = { ...held, [field]: tier.at[mode] - step, innings: Math.max(1, held.innings) } as AnyCareer;
    const now = { ...held, [field]: tier.at[mode] + step * 2, innings: Math.max(2, held.innings + 1) } as AnyCareer;
    this.closeLevelUp(false);
    this.showLevelUp(mode, was, now, null, true);
  }

  /**
   * The knockout's end screen: KNOCKED OUT or WINNER. In a match with friends a player who is out
   * gets it there and then, before the over's cut has said where they finished (`pending`): the
   * owner, out first ball, sat on the pitch until a friend had batted the over. The room plays on
   * as the end screen's rings either way, and `settleOut` stamps the place when the cut lands.
   */
  private knockoutEnding() {
    const room = this.knockout!, view = this.knockoutView(), pending = !!view.pending;
    this.mark(view.won ? 'knockout-won' : pending ? 'knockout-out-early' : `knockout-out-${view.place}`,
      view.won ? 'Super Knockout room won' : pending ? 'Out in a match before the cut' : 'Knocked out of a Super Knockout room');
    if (!this.matchPlay) tallyRoom(view.won ? 1 : view.place);
    this.hud.knockoutWaiting(null);
    // Out before the cut, the scoreboard's dress and the bar go as they do when a cut takes the player: the glass puts the scoreboard back to break it.
    if (pending) { this.hud.knockout(null); this.hud.knockoutTrack(null); this.hud.knockoutFreeHit(null, false, false); }
    // Knocked out, the glass is heard (`MomentSound`) and Moye moye comes in with the lights going out.
    this.hud.knockoutEnd(view, view.won ? undefined : cue => { if (cue === 'music') this.audio.music('knockout'); else this.audio.layer(cue); },
      view.won || room.done ? undefined : id => this.watch(id), () => this.openStandings(), this.knockoutModes);
    // In a match with friends the way on is the room, where the next match is started.
    this.hud.knockoutAgain(this.matchPlay ? 'BACK TO ROOM' : null);
    // The store's result was in before this screen went up (the match ended on the ball that settled this player): said on it now.
    const stored = this.matchPlay?.view.result;
    if (stored && stored.round === this.matchPlay!.round) this.tellPaid(stored);
    // Knocked out with the room still going: it plays on, a ball at a time, as rings on the end screen (section 51).
    if (!view.won && !room.done) { this.room = { nextAt: this.elapsed + ROOM_FIRST_MS, watching: null, ball: null, pending }; this.hud.knockoutRings(this.ringsOf()); }
    // Won, WINNER plays and then counts to the room's Results, as any room's end does (section 52): never left standing.
    if (view.won) this.room = { nextAt: Infinity, watching: null, ball: null, ending: { from: performance.now() + WON_RESULTS_MS, lit: true, shown: false, wiped: false, done: false } };
  }
  /**
   * CHANGE MODE under a Super Knockout end screen (Battle Royale page, section 59): the way home a player out early
   * had none of, the end screen and its Results leading only to each other or to another room. A practice room is let
   * go at once. A match still being played asks first (`knockoutLeave`), since leaving lets the seat go: the place
   * stands and pays, and the room's next match goes on without them. Once the match is over it goes straight there,
   * as leaving the room from anywhere else does. Choose a mode opens on the Knockout poster, so another room is one
   * tap away.
   */
  private knockoutModes = () => {
    const play = this.matchPlay, room = this.knockout;
    const go = () => {
      this.mark('knockout-change-mode', 'Left Super Knockout from its end screen');
      if (this.room && this.room.watching !== null) this.unwatch(true);
      if (this.matchPlay) this.endMatch(!this.matchDone);
      document.body.classList.remove('ko-parked');
      this.knockout = null; this.room = null;
      this.hud.knockoutWatch(null, this.watchKeys);
      this.hud.knockoutWaiting(null); this.hud.knockoutResults(null); this.hud.knockoutEnd(null);
      this.hud.knockoutTrack(null); this.hud.knockout(null); this.hud.knockoutWatched(null);
      this.audio.music(null);
      this.modes('KNOCKOUT');
    };
    if (play && !play.onlooker && room && !room.done) {
      const place = room.you.place;
      this.hud.knockoutLeave(place === null ? null : ordinal(place).toLowerCase(), go);
      return;
    }
    go();
  };
  /**
   * The cut has fallen on a player whose end screen is already up: the place goes on its stamp.
   * An out player a cut passed over (more were out than it took) waits on for the next; one who
   * wins the final from the pavilion, the other finalist never passing them, gets WINNER.
   */
  private settleOut() {
    const on = this.room, room = this.knockout;
    if (!on?.pending || !room?.finished) return;
    on.pending = false;
    const view = this.knockoutView();
    if (view.won) {
      if (on.watching !== null) this.unwatch(true);
      this.room = null;
      this.knockoutEnding();
      this.audio.music('winner');
      return;
    }
    this.mark(`knockout-out-${view.place}`, 'Knocked out of a Super Knockout room');
    this.hud.knockoutSettle(view);
  }
  private end() {
    this.setPhase('INNINGS_END');
    if (this.knockout && (this.knockout.finished || this.matchPlay)) this.knockoutEnding();
    this.hud.rankHero(null, null);
    this.chaseCard();
    this.hud.cardAround(null);
    this.hud.weekChip(null); this.weekPopDue = null;
    this.weekPostFor = null; this.inningsStart.stop(); this.weekEnded = Date.now();
    // A Rival Match ends on its room, not the end card: the widget stands there.
    this.weekWhere = this.challenge.playing ? 'room' : 'card';
    this.hud.weekEnd(null, this.weekWhere === 'room' ? 'card' : 'room');
    this.hud.weekEnd(this.raceMode() && this.player && this.canRegister && !this.practising
      ? endWeekView({ post: null, sending: true, guest: !readPlayer(), now: Date.now() }) : null, this.weekWhere);
    window.clearTimeout(this.weekWaitTimer);
    const ending = this.innings;
    // Never left saying it is sending: an answer that does not come in twenty seconds is no answer.
    this.weekWaitTimer = window.setTimeout(() => { if (this.innings === ending && this.weekPostFor !== ending) this.hud.weekEnd(null, this.weekWhere); }, 20_000);
    this.countThisInnings();
    // Toward the end of a newcomer's help, by the same rule as the career: only
    // an innings finished counts, so walking out on one does not keep it going.
    if (!this.practising) notePlayed(this.careerMode, readStored, writeStored);
    this.rateThisInnings();
    // Both cards get it, and it is asked for before the modes part company
    // below: the innings that just ended is a different innings in each of
    // them, but the screen it ends on is the same screen. Knocked out, the glass is heard in silence and its
    // own music comes in with the lights going out (`MomentSound`).
    this.audio.music(this.knockout && (this.knockout.finished || this.matchPlay) ? (this.knockout.you.place === 1 ? 'winner' : null) : 'result');
    [...strokeMarks(this.spinPulls, COUNTED.spinPull), ...strokeMarks(this.hooks, COUNTED.hook)].forEach(([name, title]) => this.mark(name, title));
    // Which team's kit a Super10 innings was played in (`super10-kit-s10-neon`):
    // the pick in the room, or the earned kit drawn for it.
    if (this.super10) this.mark(`kit-${this.super10Kit().id}`, `Batted in the Super10 kit ${this.super10Kit().name}`);
    // Which camera the innings was finished under (`innings-cam-pro`): the pause menu's pick counts a switch, this counts the batting.
    this.mark(`innings-cam-${this.scene.cameraId}`, `Innings finished under the ${this.scene.cameraId} camera`);
    if (this.marathon) {
      // The Blast's card with the worm and the batting card under the total,
      // the boards' strip on it, and the way to the career it has just added to.
      const marathon = this.marathon;
      this.mark('innings-end', 'Innings completed');
      this.mark(inningsBand(this.playedMs - this.inningsFrom), 'How long the innings took');
      this.mark(`ended-${marathon.ending!.toLowerCase().replace('_', '-')}`, `Ended: ${marathon.ending}`);
      // What it made, the most one man made of it, and how long it went: the
      // three things the boards rank on and the tuning is done in.
      this.mark(marathonTotalBand(this.score.runs), 'Total');
      this.mark(marathonBestBand(Math.max(0, ...marathonFigures(marathon).batters.map(one => one.runs))), 'Best individual score');
      this.mark(marathonOversBand(this.score.balls), 'Overs batted');
      this.hud.endMarathon(this.score, marathon, (heldCareer('marathon') as MarathonCareer).highest || null);
      this.hud.career(this.canRegister, readPlayer()?.avatar ?? null);
      this.hud.offerRestorePanel = this.offerRestoreOnCard();
      this.hud.careerKey(this.careerKeyHeld(), { panel: true, bar: false });
      this.offerPassword(null);
      this.offerMarathon();
      // Both ladders, fresh, and the offer asked again once they are here: an
      // innings this long outlives whatever was fetched before it.
      void fetchMarathonBoard(true).then(payload => {
        if (this.disposed || !payload || this.phase !== 'INNINGS_END' || this.marathon !== marathon) return;
        this.marathonRows = payload;
        if (!this.hud.claimOpen) this.offerMarathon();
      });
      return;
    }
    if (this.surviving) {
      // Survive keeps its own best, its own card and its own board. It is
      // deliberately kept off the classic one: the two innings are not
      // comparable and a Survive score standing next to a thirty-ball one would
      // be nonsense in both directions.
      const ending = this.ending ?? 'DRAWN';
      // The classic end block below is never reached from here, so the Test
      // match reports its own. The result rather than the ending, because the
      // result is what the player was actually shown — and it carries the
      // ending anyway, with the close losses split off from the rest.
      this.mark('innings-end', 'Innings completed');
      this.mark(inningsBand(this.playedMs - this.inningsFrom), 'How long the innings took');
      this.mark(`result-${resultOf(ending, this.score.runs, this.score.balls).toLowerCase()}`, `Ended: ${ending}`);
      this.mark(scoreBand(this.score.runs), 'Runs');
      this.mark(ballsBand(this.score.balls), 'Balls faced');
      // What the meter finished on, in bands, so the live spread can be read
      // against the simulator's — the tuning is done in those terms.
      this.mark(injuryBand(this.health.injury), 'Injury');
      this.mark(blowsBand(this.health.blows.length), 'Blows taken');
      this.hud.endSurvive(this.score, this.health, ending, this.chasing);
      // The widget follows the strip onto whichever card is up, so this card
      // has one now — and it opens the Test career, because `showStats` reads
      // the mode from the innings that has just ended.
      this.hud.career(this.canRegister, readPlayer()?.avatar ?? null);
      this.hud.offerRestorePanel = this.offerRestoreOnCard();
      this.hud.careerKey(this.careerKeyHeld(), { panel: true, bar: false });
      this.offerPassword(null);
      this.offerSurvive();
      return;
    }
    // Practice does not move this browser's own best either. Super10 keeps a
    // best of its own: ten overs and five wickets is not the Blast's innings.
    const best = this.super10 ? this.super10Best : this.best;
    const record = !this.practising && this.score.runs > best;
    if (!this.practising && this.super10) {
      this.super10Best = Math.max(this.super10Best, this.score.runs);
      try { localStorage.setItem('hitman-best-super10', String(this.super10Best)); } catch { /* A session remains playable without persistence. */ }
    } else if (!this.practising) {
      this.best = Math.max(this.best, this.score.runs);
      try { localStorage.setItem('hitman-best', String(this.best)); } catch { /* A session remains playable without persistence. */ }
    }
    this.mark('innings-end', 'Innings completed');
    this.mark(inningsBand(this.playedMs - this.inningsFrom), 'How long the innings took');
    this.mark(this.score.wickets >= this.score.limits.maxWickets ? 'innings-all-out' : 'innings-overs-up',
      this.score.wickets >= this.score.limits.maxWickets ? 'Innings ended all out' : 'Innings ended, overs up');
    this.mark(scoreBand(this.score.runs), `Innings scored ${scoreBand(this.score.runs).replace('score-', '').replace(/-/g, ' to ')} runs`);
    // A chase answers itself the moment it ends, and the reveal replaces the
    // ordinary card: the scoreline is what the player has been waiting thirty
    // balls for, and the card behind it would be the wrong first thing to see.
    if (this.challenge.playing) { this.matchCard = record; void this.finishMatch(); return; }
    this.showBlastCard(record);
  }

  /** The five-over card, with the strip, the key and the board under it. */
  private showBlastCard(record: boolean, fromMatch = false) {
    // Super10's card is the Blast's in its own colours, with the batting card
    // and no best of its own to quote yet.
    if (this.super10) this.hud.endSuper10(this.score, record, this.s10.surged, this.lineup().map(one => one.card));
    else this.hud.end(this.score, this.best, record);
    this.hud.matchScorecard(fromMatch);
    // The way to the career card from the innings card. Offered only where a
    // career is actually being kept: a private window counts nothing, so a
    // widget there would lead to a card of noughts that never fills.
    this.hud.career(this.canRegister, readPlayer()?.avatar ?? null);
    // The same strip as the Test card's, and it was missing here. Both cards
    // share these nodes — `hostStrip` moves them rather than drawing a second
    // set — so a slot the Blast path never fills is not empty, it is holding
    // whatever the Test path last put in it.
    this.hud.offerRestorePanel = this.offerRestoreOnCard();
    this.hud.careerKey(this.careerKeyHeld(), { panel: true, bar: false });
    this.offerPassword(record ? this.score.runs : null);
    // On every card, first innings included. It was held back for a second
    // innings on the theory that the first card belongs to the score and the
    // board — but a line nobody ever sees asks nothing at all, and most people
    // who play once play once.
    this.hud.offerFeedback({ card: true, cover: this.best > 0 });
    this.offerBoard();
    // Super10's board, fresh, and the offer asked again once it is here, as the Marathon's is.
    if (this.super10 && !this.practising) {
      const innings = this.innings;
      void fetchSuper10Board(true).then(payload => {
        if (this.disposed || !payload || this.phase !== 'INNINGS_END' || this.innings !== innings) return;
        this.takeSuper10(payload);
        if (!this.hud.claimOpen) this.offerSuper10();
      });
    }
  }
  /* ── The match room ────────────────────────────────────────────────── */

  /**
   * Who this browser bats as.
   *
   * The name and kit are the ones the board already knows — a player who has
   * claimed a place keeps both, and one who has not gets the kit their own id
   * deals them. A match never asks for a kit: it is the same person, and being
   * asked to pick a colour twice is the kind of thing that makes a game feel
   * like a form.
   */
  private get batter() {
    const held = readPlayer();
    return {
      name: held?.name ?? '',
      avatar: held?.avatar ?? kitDeal(this.player).opening,
    };
  }

  /** The same, with the id, for anything that writes to a room. */
  private get me(): Me | null {
    if (!this.player) return null;
    const { name, avatar } = this.batter;
    return { playerId: this.player, name, avatar };
  }

  /**
   * The ghost's ball, flashed in the gap after the player's own result.
   *
   * There are 2,440ms between one ball resolving and the next leaving the
   * bowler's hand. The player's own result owns the first beat of that; this
   * takes the second, and is gone before the run-up finishes. Nothing about the
   * other innings ever appears while a ball is in the air. Against a friend
   * batting at the same time the card is whatever the last poll brought, so a
   * friend who is behind shows nothing yet — and nothing on this screen ever
   * says how far along they are.
   */
  /** When the other innings' flash after the last ball is down again, on the page's clock. */
  private ghostDownAt = -Infinity;
  private flashGhost(index: number) {
    const balls: GhostBall[] = [];
    for (const ghost of this.challenge.ghosts) {
      const ball = this.challenge.ghostBall(ghost, index);
      if (ball) {
        balls.push({
          who: ghost.name, avatar: ghost.avatar,
          result: ball.isWicket ? 'OUT' : ball.runs === 0 ? 'DOT' : String(ball.runs),
          kind: ball.isWicket ? 'out' : ball.runs >= 4 ? 'big' : 'runs',
        });
      } else if (this.challenge.ghostEndedAt(ghost) === index) {
        // Past the end of their innings there is nothing to show but the fact
        // of it, said once, on the ball it happened: silence after that reads
        // as the feature being broken, and the moment is worth more than the
        // secrecy.
        balls.push({ who: ghost.name, avatar: ghost.avatar, result: 'ALL OUT', kind: 'out' });
      }
    }
    if (!balls.length) return;
    // When it is down again, which a replay waits for.
    this.ghostDownAt = performance.now() + GHOST_AFTER_MS + GHOST_FOR_MS + Math.min(300, (balls.length - 1) * 150) + 240;
    window.setTimeout(() => {
      this.hud.ghost(balls);
      // A little longer for a stack, but never into the next run-up.
      window.setTimeout(() => this.hud.ghostAway(), GHOST_FOR_MS + Math.min(300, (balls.length - 1) * 150));
    }, GHOST_AFTER_MS);
  }

  /**
   * The hero card on the picker. A room is made on the spot — there is nothing
   * to bat first — and the only thing that can stand in the way is a player
   * the game has never had a name for.
   */
  private async openMatch(extra: { card?: string; rematchOf?: string } = {}) {
    if (!this.player) return;
    if (!this.batter.name) {
      // Never given a name, so the room asks for one in its own words. The
      // board's claim form is a different offer — its key says PUT ME ON THE
      // BOARD — and sending somebody there to send a friend a link is a
      // non-sequitur they would have to read twice.
      this.asking = 'create';
      this.roomExtra = extra;
      this.hud.closeModes();
      this.hud.challengeWhoAreYou(null);
      return;
    }
    await this.createRoom(extra);
  }
  private roomExtra: { card?: string; rematchOf?: string } = {};

  /** A name typed on the panel, taken or refused. */
  private takeName(): string | null {
    const name = this.hud.challengeName.trim() || this.batter.name;
    if (!name) { this.hud.challengeJoinError('A name, so they know who to be scared of.'); return null; }
    if (nameBlocked(name)) { this.hud.challengeJoinError(NAME_BLOCKED_REASON); return null; }
    if (name !== readPlayer()?.name) writePlayer({ name, avatar: this.batter.avatar });
    this.hud.challengeJoinError(null);
    return name;
  }

  private async nameThenCreate() {
    if (!this.takeName()) return;
    this.hud.closeChallenge();
    await this.createRoom(this.roomExtra);
    this.roomExtra = {};
  }

  /**
   * A room made, and opened.
   *
   * Whatever the tap came from stays on the screen while the room is made,
   * and gives way to the room in the same moment it is drawn: taking the
   * picker down first left the start screen showing through for as long as
   * the server took. A second tap while the first is still out is ignored,
   * or an impatient thumb makes two rooms.
   */
  private async createRoom(extra: { card?: string; rematchOf?: string } = {}) {
    const me = this.me;
    if (!me || this.creatingRoom) return;
    this.creatingRoom = true;
    try {
      const answer = await this.challenge.create(me, extra);
      if (!answer.ok || !answer.challenge) {
        this.hud.offline(answer.reason ?? null);
        return;
      }
      track(extra.rematchOf ? 'challenge-rematch' : 'challenge-set', extra.rematchOf ? 'Rematch made' : 'Match room made');
      this.pinRoom(answer.challenge.code);
      this.hud.closeModes();
      this.showRoom();
    } finally {
      this.creatingRoom = false;
    }
  }
  private creatingRoom = false;

  /** The room's code on the address bar, so a reload lands back in it. */
  private pinRoom(code: string | null) {
    try {
      const url = new URL(location.href);
      if (code) url.searchParams.set(CODE_PARAM, code); else url.searchParams.delete(CODE_PARAM);
      history.replaceState(history.state, '', url);
    } catch { /* Then the link in their messages is the way back. */ }
  }

  /**
   * The room, drawn for this person and kept fresh.
   *
   * The screen is redrawn from every poll, so a friend joining, a ball
   * landing and a result arriving all appear without anybody pressing
   * anything. The one thing a redraw must not do is take a key out from under
   * a thumb mid-press, which is why the keys are the same keys in the same
   * order for as long as the room is in the same state.
   */
  private showRoom(interstitial?: { index: number; total: number }) {
    if (!this.player) return;
    const view = this.challenge.view(this.player);
    if (!view) return;
    this.audio.music('cover');
    const card = this.matchCard !== null && this.phase === 'INNINGS_END';
    // The week's widget belongs to the innings just batted; any other look at a room has none.
    if (!card) this.hud.weekEnd(null, 'room');
    this.hud.room(view, { sent: this.challenge.sent, interstitial, card });
    if (this.demoing) return;
    if (view.result) this.settle(view);
    let last = view.kind;
    this.challenge.watch(() => {
      if (!this.hud.roomOpen || !this.player) return;
      const fresh = this.challenge.view(this.player);
      if (!fresh) return;
      this.hud.room(fresh, { sent: this.challenge.sent, interstitial, card });
      if (fresh.result && last !== 'result') this.settle(fresh);
      last = fresh.kind;
    });
  }

  /** A result this person has just seen: noted against the friend, and marked seen. */
  private settle(view: RoomView) {
    if (!view.result) return;
    const me = this.me;
    if (!me) return;
    noteResult(view.result);
    if (!view.mine?.seen && !seenHere(view.code)) {
      // The first look at a settled match: its verdict over the result, from this player's side.
      const result = view.result, mine = result.players.find(row => ownsHandle(row.handle, result.you)), them = result.them;
      if (mine && them && !this.verdicts.has(view.code) && !this.demoing) {
        this.verdicts.add(view.code);
        this.showVerdict(verdictOf({
          outcome: result.outcome, forfeit: result.forfeit, mine, them, mode: result.mode === 'super10' ? 'super10' : 'classic',
          balls: limitsOf(result.mode).balls, youAvatar: readPlayer()?.avatar ?? mine.avatar,
        }), result.outcome === 'L' ? () => this.winItBack(result) : undefined);
      }
      track(`challenge-${view.result.outcome === 'W' ? 'won' : view.result.outcome === 'D' ? 'drew' : 'lost'}`, 'Match result seen');
      if (view.result.forfeit) track('challenge-by-forfeit', 'Match decided by a walkout or a decline');
      track(`challenge-players-${roomBand(view.result.players.length)}`, 'Match size at the result');
      void this.challenge.seen(me);
    }
  }

  /** Out of the room. Back to wherever makes sense, which is always the picker. */
  /** From the innings card back to the match result it was opened from. */
  private backToResult() {
    this.hud.hideScorecard();
    this.showRoom();
  }

  private leaveRoom() {
    this.challenge.stopWatching();
    this.hud.closeRoom();
    this.pinRoom(null);
    if (this.demoing) {
      this.demoing = false;
      try { const url = new URL(location.href); url.searchParams.delete('room'); history.replaceState(history.state, '', url); } catch { /* fine */ }
    }
    // The room hid the cover on the way in; the picker stands over the cover,
    // so it has to be back before the picker's own way out lands on nothing.
    if (this.phase === 'START') this.hud.showCover();
    this.challenge.clear();
    this.modes();
  }
  /**
   * Whether the innings that just ended has a card to show, and whether it
   * was a record. A match ends on the room rather than the card, but the card
   * is where the Top 50 is claimed, so the room keeps a way to it.
   */
  private matchCard: boolean | null = null;
  /** Whether the room on screen is a fixture. Nothing is written while it is. */
  private demoing = false;

  /** What the room's keys do. */
  private async roomAct(act: RoomAct) {
    const me = this.me;
    const code = this.challenge.code;
    if (!me || !code) return;
    const view = this.challenge.view(me.playerId);
    switch (act) {
      case 'invite':
      case 'share':
        this.challenge.sent = true;
        this.hud.inviteSheet(code ? challengeLink(code) : '');
        return;
      case 'nudge':
        window.open(whatsapp(copy.nudge(challengeLink(code))), '_blank', 'noopener');
        return;
      case 'play':
      case 'resume':
        this.startMatchInnings(act === 'resume');
        return;
      case 'rematch': {
        const them = view?.result?.them;
        // A challenge made for one player: CHALLENGE AGAIN, the same sheet a
        // profile's CHALLENGE opens, at the same player. A new room with nobody
        // in it would only be a link to send.
        if (this.challenge.room?.invite && them) {
          this.challengeFrom({ handle: them.handle, name: them.name, avatar: them.avatar, profile: null });
          return;
        }
        const tally = them ? rivalryView(them.handle, them)?.tally ?? null : null;
        this.rematchLine = them && tally ? { them: them.name, tally } : null;
        this.challenge.stopWatching();
        await this.createRoom({ rematchOf: code });
        return;
      }
      case 'new':
        this.rematchLine = null;
        this.challenge.stopWatching();
        // Through the door the Rivals card uses, which asks a first-timer for
        // a name: straight to the room, a player with none made nothing.
        await this.openMatch();
        return;
      case 'join': {
        const answer = await this.challenge.join(me);
        if (!answer.ok) { this.hud.offline(answer.reason ?? null); return; }
        this.showRoom();
        return;
      }
      case 'next':
        this.nextResult();
        return;
      case 'list':
        await this.showChallenges();
        return;
      case 'card': {
        const record = this.matchCard;
        if (record === null) return;
        this.challenge.stopWatching();
        this.hud.closeRoom();
        this.audio.music('result');
        this.showBlastCard(record, true);
        return;
      }
      case 'decline':
        await this.declineMatch();
        return;
      case 'home':
      case 'solo':
      case 'retry':
        if (this.pending.length) { this.nextResult(); return; }
        this.leaveRoom();
        return;
    }
  }

  /** The message the invite goes out with: the taunt, and the link. */
  private inviteText(): string {
    const code = this.challenge.code;
    if (!code) return '';
    const link = challengeLink(code);
    const mine = this.player ? this.challenge.row(this.player) : null;
    const batted = !!mine && (mine.status === 'done' || mine.status === 'forfeit');
    return this.rematchLine ? copy.rematch(link, this.rematchLine.them, this.rematchLine.tally) : batted ? copy.set(link) : copy.invite(link);
  }

  /** SHARE on the invite: the phone's own sheet where there is one, WhatsApp where there is not. */
  private async shareInvite() {
    const text = this.inviteText();
    if (!text) return;
    track('challenge-shared', 'Match link shared');
    if (navigator.share) {
      try { await navigator.share({ text }); } catch { /* Dismissed, which is not a failure. */ }
      return;
    }
    window.open(whatsapp(text), '_blank', 'noopener');
  }

  /** COPY LINK on the invite. The taunt goes with it, so a paste is a message. */
  private async copyInvite() {
    const text = this.inviteText();
    if (!text) return;
    track('challenge-copied', 'Match link copied');
    try {
      await navigator.clipboard.writeText(text);
      this.hud.inviteNote('Copied. Now go and paste it somewhere they\u2019ll see it.');
    } catch {
      this.hud.inviteNote(challengeLink(this.challenge.code ?? ''));
    }
  }

  /**
   * The match turned down, defeat and all. From the sheet a link lands on, or
   * from a row of Rival Matches. A name is needed to be recorded against, so
   * somebody who has never given one is written down as the stranger they are.
   */
  private async declineMatch(code?: string) {
    if (!this.player) return;
    if (code && code !== this.challenge.code) {
      const opened = await this.challenge.open(code);
      if (!opened.ok) { this.hud.offline(opened.reason ?? null); return; }
    }
    const me = this.me;
    if (!me) return;
    const name = me.name || this.hud.challengeName.trim() || 'Someone';
    const answer = await this.challenge.decline({ ...me, name });
    if (!answer.ok) {
      if (answer.retry) { this.hud.offline(null); return; }
      this.hud.challengeJoinError(answer.reason ?? 'Could not decline the match.');
      return;
    }
    track('challenge-declined', 'Match declined');
    this.hud.closeChallenge();
    this.pinRoom(null);
    this.challenge.clear();
    if (this.phase === 'START') this.hud.showCover();
    await this.showChallenges();
  }
  private rematchLine: { them: string; tally: string } | null = null;

  /**
   * The innings, in the room's colours.
   *
   * The same thirty balls, the same bowler, the same resolver. What changes is
   * that every ball is written to the room as it happens, the ghost flashes in
   * the gaps, and the end of the innings goes back to the room rather than to
   * the card. Picking up an innings left mid-way replays the balls already
   * faced into a fresh scoreboard, and the bowler carries on from there.
   */
  private startMatchInnings(resume: boolean) {
    if (!this.player) return;
    this.matchCard = null;
    this.hud.closeRoom();
    this.challenge.beginInnings(this.player);
    this.rematchLine = null;
    track(resume ? 'challenge-resumed' : 'challenge-accepted', resume ? 'Match innings resumed' : 'Match innings started');
    // Whether the friend is batting at the same time — the live match the
    // polling exists for — or this is the innings that answers one played
    // earlier. The pair is what says which of the two ways people use it.
    if (!resume) track(this.challenge.ghostBatting ? 'challenge-live' : 'challenge-apart', this.challenge.ghostBatting ? 'Match batted together' : 'Match batted apart');
    this.mode = this.challenge.room?.mode === 'super10' ? 'SUPER10' : 'CLASSIC';
    this.cardFirst = !resume && !!this.challenge.room?.invite;
    this.start();
    // Dressed by `start` like any innings: in his own Dressing Room kit and
    // bat, which the room keeps with his innings.
    if (resume) {
      for (const ball of this.challenge.resumeFrom(this.player)) {
        const outcome: ShotOutcome = {
          runs: ball.runs as ShotOutcome['runs'], isWicket: ball.isWicket, quality: 0.5, feedback: '',
          timingGrade: 'OK', timingDeltaMs: null, compatibility: 0, madeBatContact: !ball.isWicket, aerial: false,
        };
        this.score.record(outcome); this.generator.record(outcome); this.confidence.record(outcome);
      }
      this.hud.score(this.score); this.showConfidence();
    }
    const room = this.challenge.room;
    if (room?.invite && !resume) this.challengeCard(room);
    // A chase picked up again: its chip, as it was when it was left.
    const host = room?.players.find(one => one.host);
    if (resume && room?.invite && host && this.challengeTarget !== null) {
      this.inviteChase = { handle: host.handle, name: host.name, avatar: host.avatar, mode: room.mode ?? 'classic', target: host.runs };
      this.hud.chaseChip(this.inviteChase, this.score.runs, this.chaseBallsLeft);
    }
    // Kept fresh while anybody else is still batting, so their balls arrive in
    // time to flash. Once they are all done, or nobody started, there is
    // nothing a poll could bring and it stops on its own.
    this.challenge.watch(() => {
      if (!this.challenge.ghostBatting) this.challenge.stopWatching();
    });
    if (!this.challenge.ghostBatting) this.challenge.stopWatching();
  }

  /**
   * The innings, over. The last card has to land before the room can say
   * anything — the reveal is what the player waited five overs for — and if it
   * will not, the ordinary card goes up with a word, and the innings is sent on
   * the next open.
   */
  private async finishMatch() {
    const me = this.me;
    if (!me) return;
    if (this.demoing) { this.hud.end(this.score, this.best, false); this.challenge.playing = false; return; }
    // A challenge's chase is said on the gameplay screen first, while the innings is on its way to the store.
    const chase = this.inviteChase, target = this.challengeTarget;
    const sending = this.challenge.finishInnings(me, this.score.history);
    this.inviteChase = null; this.setting = null; this.hud.chaseChip(null);
    if (chase && target !== null) await this.sayChaseEnd(chase, target);
    const answer = await sending;
    void this.syncChallenges();
    if (!answer.ok || !answer.challenge) {
      this.hud.end(this.score, this.best, false);
      this.hud.claimFailed(answer.reason ?? 'Your innings is saved and will be sent when you are back online.');
      return;
    }
    track('challenge-answered', 'Match innings sent');
    // The result, and the first time it is opened, its verdict over it (`settle`).
    this.showRoom();
  }

  /**
   * The ball a challenge's chase ended on, said over the ground: TARGET
   * CHASED, FELL SHORT or SCORES LEVEL. The verdict follows over the result.
   */
  private async sayChaseEnd(chase: Chase, target: number) {
    const mode = chase.mode === 'super10' ? 'super10' : 'classic';
    const limits = this.score.limits;
    const end = chaseEndOf({ runs: this.score.runs, balls: this.score.balls, wickets: this.score.wickets, limits: { balls: limits.totalBalls, wickets: limits.maxWickets } }, target, chase.name);
    track(`challenge-end-${end.kind}`, 'Challenge chase ended');
    if (end.kind === 'won') { buzz([0, 40, 30, 90]); this.audio.cheer(boundaryCheer(6, 1, false)); }
    await this.hud.chaseEnd(end, mode, end.kind === 'won' ? 2200 : 1900);
  }

  /**
   * WIN IT BACK, off a defeat: a challenge from a profile goes straight back
   * at whoever won it, the loser batting first this time; a link's room is
   * rematched as its own REMATCH key does.
   */
  private winItBack(result: ResultView) {
    const them = result.them;
    if (!them) return;
    track('challenge-verdict-rematch', 'WIN IT BACK on a defeat');
    void this.roomAct('rematch');
  }

  /** VICTORY, DEFEAT or DRAW over a result already up, handing over to it once its lockup is in. */
  private showVerdict(view: VerdictView, rematch?: () => void) {
    this.verdict?.close();
    track(`challenge-verdict-${view.kind}`, 'Challenge verdict shown');
    this.verdict = new Verdict(this.hud.viewport, view, {
      sound: (kind: VerdictKind) => {
        if (kind === 'won') this.audio.cheer({ size: 'big', peak: .8, decay: 2.6, swell: .3 });
        else if (kind === 'lost') this.audio.play('defeat');
        else this.audio.cheer(boundaryCheer(4, 1, false));
      },
      rematch,
      done: () => { this.verdict = null; },
    });
    this.verdict.release();
  }

  /**
   * What was waiting when the game was opened.
   *
   * Three things, in the order they matter: an innings that never reached the
   * server, a link that was tapped, and results this person has not yet seen.
   * None of them costs a call unless there is something to ask about — except
   * the last, which is one call on every open, because there is no push
   * notification on the web worth having and this is how somebody finds out
   * they were beaten on Thursday.
   */
  private async openChallenges() {
    if (!this.player) return;
    // `?room=won` and its siblings: one face of the room, drawn from a fixture
    // and saving nothing, so every state can be looked at on one phone. The
    // room is not watched, because there is nothing behind it to watch.
    const demo = roomDemoWanted();
    if (demo) {
      const { room, interstitial, sent } = demoRoom(demo, this.player);
      this.challenge.room = room;
      this.challenge.sent = sent ?? false;
      this.demoing = true;
      this.hud.room(this.challenge.view(this.player)!, { sent: sent ?? false, interstitial });
      return;
    }
    void ChallengeRun.retryUnsent(this.player);

    const opened = await this.challenge.fromLink();
    if (opened) {
      if (!opened.ok || !opened.challenge) {
        this.hud.offline(opened.retry ? null : opened.reason ?? null);
        return;
      }
      if (this.challenge.isIn(this.player)) { this.showRoom(); return; }
      const view = this.challenge.view(this.player);
      // A room that is over for good is shown as it stands. One that is
      // finished but still open takes a third batter — that is how a forwarded
      // link becomes a leaderboard — so it is offered like any other.
      if (view && (view.state === 'expired' || view.kind === 'void' || view.kind === 'full')) { this.showRoom(); return; }
      // Not in it yet: who it is from, and a way in. The host, unless somebody
      // else has already batted — then the innings to beat is the one to name.
      const rows = opened.challenge.players;
      const batted = rows.find(row => row.status === 'done' || row.status === 'batting') ?? null;
      const from = batted ?? rows.find(row => row.host) ?? rows[0] ?? null;
      this.asking = 'join';
      track('challenge-opened', 'Match link opened');
      this.hud.challengeFrom(from, view?.closes ?? '', readPlayer(), !!batted);
      return;
    }

    await this.syncChallenges();
  }

  /** The name given, then the room joined under it. */
  private async nameThenJoin() {
    const me = this.me;
    if (!this.takeName() || !me) return;
    const answer = await this.challenge.join({ ...me, name: this.batter.name });
    if (!answer.ok) {
      if (answer.retry) { this.hud.offline(null); return; }
      this.hud.challengeJoinError(answer.reason ?? 'Could not join the match.');
      return;
    }
    track('challenge-joined', 'Match room joined');
    this.hud.closeChallenge();
    this.pinRoom(answer.challenge?.code ?? null);
    this.showRoom();
  }

  /**
   * One call on open: every room this person is in. It wears the count on the
   * picker's hero card, and it puts up any result they have not seen — one at
   * a time, oldest first, before anything else.
   */
  private async syncChallenges() {
    if (!this.player) return;
    const list = await ChallengeRun.mine(this.player);
    // Not reached: asked again shortly, a few times, so a challenge waiting
    // on a slow connection is not left until the next refresh.
    if (!list) {
      if (this.listRetries++ < 3) window.setTimeout(() => { void this.syncChallenges(); }, 8000 * this.listRetries);
      return;
    }
    this.listRetries = 0;
    this.rooms = list;
    this.hud.challengesOpen(list.yourMove.length, list.waitingOnThem.length);
    this.refreshChallenges();
    if (list.unseen.length && !this.hud.modesOpen && this.phase === 'START') {
      this.pending = [...list.unseen];
      this.pendingTotal = this.pending.length;
      this.nextResult();
    }
  }
  private rooms: ListView | null = null;
  private listRetries = 0;
  /**
   * Everything the Dressing Room's unlocks are read off: the three careers
   * this browser holds, the Rival Matches won (the store's count or this
   * browser's, whichever is more) and how many different players were beaten
   * in them, and each mode's figure at launch — or now, until it is known.
   */
  private dressingRecord(): DressingRecord {
    if (this.dressingPreview) return this.dressingPreview;
    const careers = {
      classic: heldCareer('classic') as BlastCareer, survive: heldCareer('survive') as SurviveCareer,
      marathon: heldCareer('marathon') as MarathonCareer, super10: heldCareer('super10') as Super10Career,
    };
    const wins = rivalryEntries().filter(one => one.outcome === 'W');
    const now = {
      classic: tierMeasure('classic', careers.classic), survive: tierMeasure('survive', careers.survive),
      marathon: tierMeasure('marathon', careers.marathon), super10: tierMeasure('super10', careers.super10),
    };
    const held = readDressing();
    const record: DressingRecord = {
      careers,
      rivals: { won: Math.max(wins.length, this.rooms?.record?.won ?? 0), beaten: new Set(wins.map(one => one.them.handle)).size },
      // Super10 arrived after the room, from nought for everybody, so its launch figure is nought.
      launch: { ...(held.launch ?? now), super10: 0 },
      welcomed: held.seen.includes(seenKey('bat', WELCOME_BAT)),
      weekly: heldRewards(this.player),
    };
    // Earned and known, never shown: won before the room arrived, waiting there
    // for its key. One not yet seen is new, and goes up at the innings' end.
    const got = earned(record);
    const free = new Set([...FREE_OUTFITS.map(id => seenKey('kit', id)), seenKey('kit', FREE_SUPER10), ...FREE_BATS.map(id => seenKey('bat', id)), seenKey('bat', WELCOME_BAT)]);
    const waiting = [...got.outfits.map(id => seenKey('kit', id)), ...got.super10.map(id => seenKey('kit', id)), ...got.bats.map(id => seenKey('bat', id))]
      .filter(key => !free.has(key) && held.seen.includes(key) && !held.shown.includes(key));
    return { ...record, waiting };
  }
  /** What the batter goes out in: the player's pick, or the free one where the pick is not (or no longer) theirs; the guard is always theirs. */
  private myLook(): { outfit: Outfit; bat: BatSkin; guard: GloveDesign } {
    const record = this.dressingRecord(), held = readDressing();
    return {
      outfit: outfitOf(outfitOwned(held.outfit, record) ? held.outfit : FREE_OUTFIT),
      bat: batOf(batOwned(held.bat, record) ? held.bat : FREE_BAT),
      guard: gloveOf(held.guard),
    };
  }
  /**
   * Where each mode stood when the Dressing Room arrived, written once. Only
   * from a browser that holds its careers, or has never batted: a player on a
   * new device would otherwise start from nought and be handed a quarter of a
   * tier for play that came before. Until then "since launch" counts from now.
   */
  private noteLaunch() {
    const held = readDressing();
    if (held.launch) return;
    let mirrored = false;
    try { mirrored = localStorage.getItem('hitman-career') !== null; } catch { /* No storage: nothing is kept anyway. */ }
    if (!mirrored && profileDone()) return;
    const record = this.dressingRecord(), careers = record.careers, got = earned(record);
    writeDressing({
      ...held,
      launch: { classic: tierMeasure('classic', careers.classic), survive: tierMeasure('survive', careers.survive), marathon: tierMeasure('marathon', careers.marathon) },
      // What a career already holds when the room arrives is noted, not celebrated: see `freshUnlocks`.
      seen: held.seen.length ? held.seen : [...got.outfits.map(id => seenKey('kit', id)), ...got.super10.map(id => seenKey('kit', id)), ...got.bats.map(id => seenKey('bat', id))],
    });
  }
  private pending: Challenge[] = [];
  private pendingTotal = 0;

  /** The next unseen result, or the way out once they are all seen. */
  private nextResult() {
    const next = this.pending.shift();
    if (!next) {
      this.challenge.stopWatching();
      this.hud.closeRoom();
      this.pinRoom(null);
      this.challenge.clear();
      this.hud.showCover();
      return;
    }
    this.challenge.room = next;
    this.showRoom({ index: this.pendingTotal - this.pending.length, total: this.pendingTotal });
  }

  /**
   * The list of matches this person is in, refreshed on the way in so that a
   * ball landed since the last look says so.
   */
  /**
   * Rival Matches, opened.
   *
   * Drawn at once from the list the mode screen already fetched, and the
   * picker taken down in the same moment, so there is never a frame with
   * neither on the screen — waiting on the network first left the ground
   * showing through for as long as the answer took. The fresh answer is drawn
   * over it when it lands, and only if it says something different and the
   * list is still the screen being looked at. With nothing held yet, the
   * picker stays up until there is a list to replace it with.
   */
  private async showChallenges() {
    if (!this.player) return;
    const me = this.player;
    track('rivals-list', 'Rival Matches opened');
    const fromPicker = this.hud.modesOpen;
    let drawn = '';
    const draw = (shown: ListView) => {
      const sections = listSections(shown, me);
      const said = JSON.stringify([sections, shown.record]);
      if (said === drawn) return;
      drawn = said;
      this.hud.challengesOpen(shown.yourMove.length, shown.waitingOnThem.length);
      this.hud.closeModes();
      this.hud.challengeList(sections, shown.record, this.rivalsRanking(), { form: recentForm(), me: readPlayer()?.avatar ?? null });
    };
    if (this.rooms) draw(this.rooms);
    // The ranking under the record, fetched alongside the list and drawn in
    // when it lands, if the list is still the screen being looked at.
    if (!this.demo) void fetchRivalsBoard().then(rows => {
      if (rows) this.rivalsRows = rows;
      if (!this.hud.listOpen || !this.rooms) return;
      this.hud.challengeList(listSections(this.rooms, me), this.rooms.record, this.rivalsRanking(rows || this.rivalsRows ? 'ready' : 'offline'), { form: recentForm(), me: readPlayer()?.avatar ?? null });
    });
    const wasShowing = !!drawn;
    const list = await ChallengeRun.mine(me);
    if (list) this.rooms = list;
    // Somebody who left while it was fetching is not dragged back to it.
    if (wasShowing ? !this.hud.listOpen : fromPicker && !this.hud.modesOpen) return;
    draw(this.rooms ?? emptyList());
  }

  /* ── Challenges from a profile (Figma section 23) ─────────────────────── */

  /** Every room in the list, whichever section it is in. */
  private allRooms(): Challenge[] {
    const rooms = this.rooms;
    return rooms ? [...rooms.yourMove, ...rooms.waitingOnThem, ...rooms.done] : [];
  }
  /** Challenges waiting on this player, less any just declined and still undoable. */
  private waitingOnMe(): Challenge[] {
    return this.player ? waitingOnMe(this.allRooms(), this.player).filter(room => !this.declining.has(room.code)) : [];
  }
  private declining = new Set<string>();
  private coverChallenge = false;
  /** Who the innings under way sets a total for, and what their profile said: the aim is read off it. */
  private setting: { them: { handle: string; name: string; avatar: number }; profile: ProfilePayload | null; mode: ChallengeMode } | null = null;
  /** A challenge's card is up before the first ball, so the coachmarks wait for it. */
  private cardFirst = false;
  /** The total being chased, for the chip under the scoreboard. */
  private inviteChase: Chase | null = null;
  /** A settled match's verdict, over its result, until it has handed over to it. */
  private verdict: Verdict | null = null;
  /** The matches whose verdict has played on this page, so a second look at the result does not play it again. */
  private readonly verdicts = new Set<string>();

  /** The setter's total while this player chases their challenge; null for anything else, a link's room included. */
  private get challengeTarget(): number | null {
    const room = this.challenge.room, me = this.player;
    if (!this.challenge.playing || !room?.invite || !me) return null;
    const host = room.players.find(one => one.host);
    if (!host || ownsHandle(host.handle, me) || host.status !== 'done') return null;
    return host.runs;
  }
  /** The total passed: the chase is won on this ball, and the innings is over (the store's rule too). */
  /**
   * A ball in the knockout room: every sub bats the delivery the player was
   * bowled, the cut falls at the over's end and is called on the next guard,
   * and the scoreboard says where the player stands. Out, the room bats on
   * without them to the cut that takes them, all at once.
   */
  private knockoutBall(delivery: Delivery, outcome: ShotOutcome) {
    const room = this.knockout!;
    if (this.matchPlay) {
      // A match with friends: the ball goes to the store, and the room counts it once the store has it, as every other phone will.
      const play = this.matchPlay;
      // The store went on while this ball was in the air: it took the phone for away (a bad connection, a page starved of
      // frames) and a sub has batted the over, this ball with it. The ball is the sub's. Counted as the player's it was filed
      // under whichever ball the store's card had got to, and at the innings' end as a thirty-first, which the store never
      // takes and BACK TO ROOM kept trying to send before it would go (seen in friends-check, 19 November 2026).
      if (play.facing !== play.batted || play.batted >= KNOCKOUT.maxBalls) { this.matchWaitLine(); return; }
      const ball = play.batted++;
      play.out ||= outcome.isWicket;
      play.balls[ball] = ballChar(outcome.runs, outcome.isWicket);
      // How it was played goes with it, for whoever is watching this player's game: the swing as the scene was told it,
      // when it came, when the ball was resolved (now) and what came of it. Only its figure used to travel, and the
      // watching phone made up a stroke to fit: a helicopter for one was shown as a cover drive for one.
      const swing = this.keptSwing, release = delivery.releaseTimeMs;
      play.hows[ball] = packHow({
        swing: swing ? { shot: swing.shot, charging: swing.charging, lofted: swing.lofted, sweeping: swing.sweeping, levelled: swing.levelled, version: swing.version,
          meets: swing.meets, cutting: swing.cutting, spinPulling: swing.spinPulling, helicopter: !!swing.helicopter } : null,
        swingAfter: swing ? swing.at - release : this.elapsed - release, resolveAfter: this.elapsed - release, outcome });
      this.matchWaitLine();
      return;
    }
    const news = [room.ball(delivery, outcome)];
    if (outcome.isWicket && !room.finished) news.push(...room.playOut(() => this.generator.next(0)));
    this.knockoutNews(news);
  }
  /** What the room's balls did, on screen: the cut called and answered by the ground, the scoreboard, the bar and the free hit. */
  private knockoutNews(news: BallNews[]) {
    const room = this.knockout!;
    const last = news.filter(n => n.gone.length).at(-1);
    this.koCut = last ? { at: room.bowled, gone: last.gone } : this.koCut;
    const line = last && !room.finished ? cutLine(last, room.alive.length, room.youId) : null;
    if (line) this.hud.callOut(line);
    // The ground answers the cut as the bowler walks back (F4 · Motion): the floodlights flash once and the
    // crowd swells; going into the final they dip, and stay a shade down for it.
    if (last && !room.finished) {
      this.scene.floodlights(room.final ? 'dip' : 'flash', this.elapsed + FLOOD_AFTER_MS);
      this.scene.cheer('hit-four', this.elapsed);
      this.audio.cheer(CUT_CHEER, FLOOD_AFTER_MS / 1000);
    }
    this.hud.knockout(room.finished ? null : chipOf(room.standing()));
    this.hud.knockoutTrack(room.finished ? null : trackOf(room), room.you.face);
    // The free hit (`free-hit.ts`): nothing of it is put up here, between balls. It is told as the bowler sets off for
    // its ball (`tellFreeHit`), and let go once that ball is dead.
    const ahead = !room.finished && room.freeHitAhead();
    this.hud.knockoutFreeHit(null, false, ahead);
    // Earned is counted, never put on screen: the owner found a popup at the cut distracting, and the player is told on the ball itself.
    if (ahead && last && room.bowled % KNOCKOUT.ballsPerOver === 0) this.mark('knockout-free-hit-earned', 'A free hit earned');
  }
  /**
   * The room after the player has gone (Figma section 51, `KnockoutWatch.ts`).
   * It plays on, a ball at a time, until somebody wins it: unwatched, on its
   * own clock under the end screen, whose rings it keeps up to date; watched,
   * each ball is played on the ground as the sub played it (`Play`: the
   * stroke, swung at their timing, and what came of it), the call, their
   * scoreboard and the cuts landing as the ball does. Nothing of the player's
   * innings is touched: it is over, counted and on the card underneath.
   */
  private room: {
    nextAt: number; watching: number | null; ball: RoomBall | null; ending?: RoomEnding;
    /** In a match with friends: how many of each seat's balls the watcher has been shown; the room's end held until the one watched is caught up; and nothing new to show. */
    seen?: Map<number, number>; endDue?: boolean; idle?: boolean;
    /** Out in a match, the end screen up, and the cut that places the player still to fall. */
    pending?: boolean;
    /** The seat the batter on the ground is dressed as. */
    dressed?: number;
  } | null = null;
  private readonly watchKeys = { close: () => this.unwatch(), step: (by: 1 | -1) => this.watchStep(by), react: (emoji: string) => this.sendReaction(emoji) };
  /**
   * A reaction from the tray, to whoever is being watched. In a match with friends it goes to the store for that
   * player's phone, and for anybody else watching them; a sub has nobody to tell, so it only floats here.
   */
  private sendReaction(emoji: string) {
    this.mark('knockout-react', 'A reaction sent while watching');
    const play = this.matchPlay, id = this.room?.watching, to = id === null || id === undefined ? null : this.knockout?.seats[id]?.handle;
    if (!play || !to) return;
    void reactInMatch(play.code, play.me, to, emoji).then(answer => { if (this.matchPlay === play) this.matchLink?.take(answer); });
  }
  /**
   * Who this phone is watching, told to the store (section 51, the N watching): at once when the story opens or turns to
   * another, every `WATCH_BEAT_MS` while it is open, and once more when it closes. The header says how many are watching
   * them, this phone among them.
   */
  private tellWatching() {
    const play = this.matchPlay;
    if (!play) return;
    const seat = this.room?.watching ?? -1, now = performance.now(), told = this.watchTold;
    if (seat >= 0) this.hud.knockoutWatchers(play.view.watching?.find(one => one.seat === seat)?.n ?? 0);
    if (told.code === play.code && told.seat === seat && (seat < 0 || now - told.at < WATCH_BEAT_MS)) return;
    this.watchTold = { code: play.code, seat, at: now };
    void watchInMatch(play.code, play.me, seat).then(answer => { if (this.matchPlay === play) this.matchLink?.take(answer); });
  }
  private watchTold = { code: '', seat: -1, at: 0 };
  /** Reactions the store has that this phone has not shown: the ones for this player, or for whoever they are watching (never their own). */
  private showReactions(match: MatchView) {
    const play = this.matchPlay;
    if (!play || !match.reactions?.length) return;
    const mine = handleOf(play.me.playerId), id = this.room?.watching;
    const watched = id === null || id === undefined ? null : this.knockout?.seats[id]?.handle ?? null;
    for (const rx of match.reactions) {
      if (play.reacted.has(rx.id)) continue;
      play.reacted.add(rx.id);
      if (rx.by === mine || (rx.to !== mine && rx.to !== watched)) continue;
      this.hud.knockoutReaction(rx.emoji);
      this.mark('knockout-react-seen', 'A reaction shown');
    }
  }
  /** The rings: everybody still in but the player, best first, those out greyed until the cut takes them. */
  private ringsOf(): RingView[] {
    return (this.knockout?.watchable ?? []).map(seat => ({ id: seat.id, name: seat.name, face: seat.face, out: seat.out }));
  }
  /** Who can be watched batting: still in and not out. */
  private batting(): Seat[] { return (this.knockout?.watchable ?? []).filter(seat => !seat.out); }
  private roomFrame() {
    const on = this.room, room = this.knockout;
    if (!on || !room) return;
    if (on.ending) { if (on.ball) this.watchFrame(on.ball); this.endingFrame(on.ending); return; }
    if (on.ball) { this.watchFrame(on.ball); return; }
    if (on.watching !== null) { if (this.matchPlay) this.watchStored(); else this.watchBall(); return; }
    if (this.matchPlay) return;
    if (this.elapsed < on.nextAt) return;
    on.nextAt = this.elapsed + ROOM_BALL_MS;
    this.roomNews(room.ball(this.generator.next(0), null), false);
  }
  /** What a ball did to the room, shown: the rings, a cut answered by the floodlights, and the room's end. */
  private roomNews(news: BallNews, watched: boolean) {
    this.hud.knockoutRings(this.ringsOf());
    if (!this.knockout!.done) this.hud.knockoutStandings(() => this.resultsView());
    if (watched && news.kind === 'cut') {
      const line = cutLine(news, this.knockout!.alive.length, this.knockout!.youId); if (line) this.hud.callOut(line);
      this.scene.floodlights('flash', this.elapsed); this.scene.cheer('hit-four', this.elapsed); this.audio.cheer(CUT_CHEER);
    }
    if (this.knockout!.done) { this.roomEnd(watched); return; }
    // Down to its last two: the rings say THE FINAL (B1).
    this.hud.knockoutRoomFinal(this.knockout!.final);
  }
  /**
   * The room won (section 52): never cut straight to the end screen. Watched, its last ball is
   * played out and its call stands first; then the lights answer, MATCH OVER with a three-second
   * count, the knockout's wipe and the room's Results.
   */
  private roomEnd(watched: boolean) {
    const on = this.room;
    if (!on || on.ending) return;
    // In a match the room can be over before a watcher has seen the balls that ended it: it waits for the seat watched to be caught up.
    if (this.matchPlay && on.watching !== null && (on.ball || this.seenOf(on.watching) < this.knockout!.seats[on.watching].played)) { on.endDue = true; return; }
    const wait = watched && on.ball ? Math.max(0, on.ball.endAt - this.elapsed) : 0;
    on.ending = { from: performance.now() + wait, lit: false, shown: false, wiped: false, done: false };
  }
  private endingFrame(e: RoomEnding) {
    const room = this.knockout!, now = e.pin ?? performance.now() - e.from, watching = this.room!.watching !== null;
    if (now < 0) return;
    if (!e.lit) {
      e.lit = true;
      // Watched, the ground answers as it does a cut; the end screen has the match far off and blurred, so the crowd only.
      if (watching) { this.scene.floodlights('flash', this.elapsed); this.scene.cheer('hit-six', this.elapsed); }
      this.audio.cheer(CUT_CHEER);
    }
    if (!e.shown && now >= ROOM_END.over && room.you.place === 1) {
      e.shown = true;
      this.hud.knockoutCountdown(() => this.resultsNow());
      this.mark('knockout-won-results', 'WINNER counted on to the results');
    }
    if (!e.shown && now >= ROOM_END.over) {
      e.shown = true;
      const winner = room.winner!, runner = room.seats.find(seat => seat.place === 2) ?? null, by = runner ? winner.runs - runner.runs : 0;
      const you = room.you.place ?? room.seats.length;
      this.hud.knockoutMatchOver({
        name: winner.name, face: winner.face,
        line: `${winner.runs} off ${winner.balls}${runner ? ` · outlasted ${runner.name}${by > 0 ? ` by ${by}` : ''} in the final` : ''}`,
        you: this.matchPlay?.onlooker ? 'You watched this one from the room' : `You finished ${ordinal(you).toLowerCase()} of ${room.seats.length}`,
      }, { id: winner.id, name: winner.name, face: winner.face, out: false }, this.roomLine(), watching, () => this.resultsNow());
      this.audio.music('winner');
      this.mark('knockout-room-over', 'A room watched to its end');
    }
    if (e.shown && !e.wiped) this.hud.knockoutCount(Math.max(1, Math.min(3, Math.ceil((ROOM_END.wipe - now) / 1000))));
    if (!e.wiped && now >= ROOM_END.wipe) { e.wiped = true; this.hud.replayWipe('knockout'); }
    if (!e.done && now >= ROOM_END.wipe + WIPE_MS / 2) { e.done = true; this.roomResults(); }
  }
  /** A tap through MATCH OVER: straight to the wipe. */
  private resultsNow() {
    const e = this.room?.ending;
    if (!e || e.wiped || !e.shown) return;
    e.from = performance.now() - ROOM_END.wipe;
    this.mark('knockout-results-tapped', 'Tapped through MATCH OVER to the results');
  }
  private roomLine() {
    const room = this.knockout!;
    if (room.you.place === 1) return 'You won the room';
    if (this.matchPlay?.onlooker) return `${room.winner!.name} won the room`;
    return `${room.winner!.name} won the room · you were ${ordinal(room.you.place ?? room.seats.length).toLowerCase()}`;
  }
  /** Under the wipe: the game put away, the end screen told the result, and the room's Results over it. */
  private roomResults() {
    const room = this.knockout!;
    if (this.room?.watching !== null) this.unwatch(true);
    this.room = null;
    this.hud.knockoutRoomOver(this.roomLine());
    // (A phone that only watched has no end screen of its own under them: back is the room.)
    this.hud.knockoutResults(this.resultsView(), () => { this.audio.music(null); if (this.matchPlay?.onlooker) this.showMatchRoom(); });
    this.mark('knockout-results', 'The room\'s results');
    void room;
  }
  /** LEADERBOARD on the end screen: the room's standings as they are, or its Results once it is over. */
  private openStandings() {
    if (!this.knockout) return;
    this.mark('knockout-leaderboard', 'The leaderboard opened from the end screen');
    this.hud.knockoutResults(this.resultsView());
  }
  /** WINNER's pill: practice, what the store paid this player, or what first place is worth until it has said. */
  private matchPoints(won: boolean): string {
    const play = this.matchPlay;
    if (!play) return 'PRACTICE · NO POINTS';
    const result = play.view.result?.round === play.round ? play.view.result : null;
    if (result) return pointsWord(mineIn(result, handleOf(play.me.playerId))?.points ?? 0, result.counted);
    // Not said yet: the winner's is what first place is worth as the room stood; anybody else's waits for the store.
    const first = play.view.worth?.[0] ?? 0;
    return won ? pointsWord(first, first > 0) : '';
  }
  /** What the store paid this player, on the end screen: WINNER's pill, or the end of a knocked-out line that was in the points. */
  private tellPaid(result: StoredResult): number {
    const paid = (this.matchPlay && mineIn(result, handleOf(this.matchPlay.me.playerId))?.points) || 0;
    this.hud.knockoutPaid(pointsWord(paid, result.counted), paid > 0 ? pointsNote(paid, true) : null);
    return paid;
  }
  /** The store's result for the match this phone batted: what it paid on the end screen, and the Results drawn from it. */
  private resultIn(result: StoredResult) {
    const play = this.matchPlay;
    if (!play) return;
    const paid = this.tellPaid(result);
    this.hud.knockoutResultsPaid(() => this.resultsView());
    this.knockoutStanding = null;
    if (result.counted && !play.onlooker) track(paid > 0 ? 'knockout-paid' : 'knockout-unpaid', paid > 0 ? 'A match with friends paid points' : 'A match with friends that counted and paid this player nothing');
  }
  private resultsView(): ResultsView {
    const room = this.knockout!, live = !room.done;
    // Over, with the store's result in: the Results are the store's, with what each place paid and who ran away.
    const stored = this.matchPlay && !live && this.matchPlay.view.result?.round === this.matchPlay.round ? this.matchPlay.view.result : null;
    if (stored) return resultsOf(stored, handleOf(this.matchPlay!.me.playerId), this.matchPlay!.code, 'BACK TO ROOM');
    // Still being played, the room as it stands: those still in best first, then the gone by where they finished.
    const seats = live ? room.table() : [...room.seats].sort((a, b) => (a.place ?? 99) - (b.place ?? 99));
    // A cut takes those out first, so a total still batting can stand above a bigger one that was out: the line says which.
    const lineOf = (seat: Seat) => {
      if (seat.place === null) return seat.out ? 'Out · waiting on the cut' : `${seat.balls} ${seat.balls === 1 ? 'ball' : 'balls'} · still batting`;
      if (seat.place === 1) return 'Won the final';
      if (seat.place === 2) return 'Runner-up';
      const over = Math.ceil((seat.wentAt ?? room.bowled) / KNOCKOUT.ballsPerOver);
      return seat.out ? `Out · cut after over ${over}` : `Cut after over ${over}, not out`;
    };
    const you = room.you, winner = room.winner ?? seats[0], runner = room.seats.find(seat => seat.place === 2) ?? null, by = runner ? winner.runs - runner.runs : 0;
    const over = Math.min(KNOCKOUT.cuts.length + 1, Math.floor(room.roomBalls / KNOCKOUT.ballsPerOver) + 1);
    // Out in a match before the cut, this phone's own figures stand in for the room's, which waits on the store for the wicket's ball.
    const mine = this.matchPlay && you.place === null ? { runs: this.score.runs, out: true } : null;
    return {
      live,
      winner: live ? {
        title: winner === you ? 'You lead the room' : `${winner.name} leads`,
        line: `${room.final ? 'The final' : `Over ${over} of ${KNOCKOUT.cuts.length + 1}`} · ${room.alive.length} still in`,
      } : {
        title: winner === you ? 'You won the room' : `${winner.name} won the room`,
        line: `${winner.runs} off ${winner.balls}${runner ? ` · outlasted ${runner === you ? 'you' : runner.name}${by > 0 ? ` by ${by}` : ''} in the final` : ''}`,
      },
      rows: seats.map((seat, i) => ({ place: seat.place ?? i + 1, name: seat.name, face: seat.face, runs: seat === you && mine ? mine.runs : seat.runs,
        line: seat === you && mine ? 'Out · waiting on the cut' : lineOf(seat), you: seat === you, sub: seat.sub })),
      // (Watching a match this phone is not batting: no place of its own in the dock.)
      you: this.matchPlay?.onlooker
        ? { place: 0, of: seats.length, face: this.matchPlay.me.avatar, runs: null, line: live ? 'Watching from the room' : 'You were not batting in this one',
          sentence: live ? 'You are <em>watching</em> this one' : 'You <em>sat this one out</em>' }
        : { place: you.place ?? seats.indexOf(you) + 1, of: seats.length, face: you.face, runs: mine?.runs ?? you.runs,
          line: `${this.knockoutView().line} · ${this.matchPlay ? 'with friends' : 'practice'}`,
          sentence: you.place === null ? 'You are <em>out</em> · your place comes with the cut' : undefined },
      practice: !this.matchPlay, again: this.matchPlay ? 'BACK TO ROOM' : undefined,
    };
  }
  /** Watch a seat (null: the first still batting). The room's next ball is theirs, played now. */
  private watch(id: number | null) {
    const on = this.room, room = this.knockout;
    if (!on || !room || on.ending) return;
    const batting = this.batting();
    const seat = batting.find(s => s.id === id) ?? batting[0];
    if (!seat) return;
    const first = on.watching === null;
    on.watching = seat.id;
    if (first) { this.audio.music(null); this.audio.crowd(MURMUR.blast); this.mark('knockout-watch', 'Watching the room after a knock-out'); }
    // A match's story opens where it picks up (`storyFrom`), never on a ball being shown for somebody else.
    if (this.matchPlay) {
      if (on.ball && on.ball.seat !== seat.id) { this.dropWatched(); this.scene.reset(true); }
      if (!on.ball) this.storySkip(seat.id);
    }
    this.watchHeader(0);
  }
  /** Back to the end screen. The ball being watched still counts: its news is shown at once. */
  private unwatch(quiet = false) {
    const on = this.room;
    if (!on || on.watching === null) return;
    // ✕ through MATCH OVER goes on to the results, as a tap does.
    if (on.ending && !quiet) { this.resultsNow(); return; }
    const ball = on.ball;
    this.dropWatched();
    on.watching = null; on.ball = null; on.nextAt = this.elapsed + ROOM_BALL_MS; on.idle = false;
    this.hud.knockoutWaiting(null);
    this.hud.knockoutWatch(null, this.watchKeys); this.hud.knockout(null);
    this.tellWatching();
    this.audio.crowd(null); this.scene.reset();
    if (ball && !ball.told && !quiet) { ball.told = true; this.roomNews(ball.news, false); }
    // The room ended while it was being watched: its end plays on the end screen now.
    if (on.endDue && !quiet) { on.endDue = false; this.roomEnd(false); }
    // Watched from the room, the way back is the room.
    if (this.matchPlay?.parked && !quiet && !on.ending) this.showMatchRoom();
  }
  /** The next one along the rings, or the one before; the ball now being bowled is played again for them. */
  private watchStep(by: 1 | -1) {
    const on = this.room;
    if (!on || on.watching === null || on.ending) return;
    const batting = this.batting(), at = batting.findIndex(s => s.id === on.watching);
    const next = batting[(Math.max(0, at) + by + batting.length) % batting.length];
    if (!next || next.id === on.watching) return;
    this.mark('knockout-watch-swipe', 'Swiped to another player while watching');
    // In a match each seat's balls are its own, shown from where the watcher left them: the next one's are staged on the next frame.
    if (this.matchPlay) { this.dropWatched(); on.watching = next.id; on.idle = false; this.hud.knockoutWaiting(null); this.scene.reset(true); this.storySkip(next.id); this.watchHeader(by); return; }
    on.watching = next.id;
    if (on.ball) this.watchStage(on.ball, next.id);
    this.watchHeader(by);
  }
  private watchHeader(turned: 1 | -1 | 0) {
    const room = this.knockout!, on = this.room!, id = on.watching!;
    const seat = room.seats[id], batting = this.batting(), at = batting.findIndex(s => s.id === id);
    const ranked = room.ranked, place = ranked.indexOf(seat) + 1;
    const shown = on.ball?.shown ? 0 : on.ball ? 1 : 0;
    // In a match the room may be balls ahead of what has been shown: the header counts what the watcher has seen.
    const told = this.matchPlay ? this.seenOf(id) + (on.ball?.seat === id && on.ball.shown ? 1 : 0) : Math.max(0, (room.logs.get(id)?.length ?? 0) - shown);
    const log = (room.logs.get(id) ?? []).slice(0, told);
    const runs = log.reduce((sum, ball) => sum + ball.runs, 0), out = log.some(ball => ball.isWicket);
    const header: WatchHeader = {
      id, name: seat.name, face: seat.face,
      line: `${runs}${out ? '' : '*'} off ${log.length} · ${place > 0 ? ordinal(place).toLowerCase() : '–'} of ${ranked.length}`,
      bowled: this.matchPlay ? told : room.bowled - shown,
      prev: batting.length > 1 ? batting[(at - 1 + batting.length) % batting.length] : null,
      next: batting.length > 1 ? batting[(at + 1) % batting.length] : null,
    };
    this.hud.knockoutWatch(header, this.watchKeys, turned);
    this.tellWatching();
    // Their scoreboard, as the game shows the player's: their balls of the room, and where they stand.
    const score = new ScoreManager(KNOCKOUT_LIMITS); log.forEach(ball => score.record(ball));
    this.hud.knockout({ place: `#${Math.max(1, place)}`, line: `OF ${ranked.length}`, drop: false });
    this.hud.score(score);
  }
  /** The room's next ball, bowled for the seat watched. */
  private watchBall() {
    const on = this.room!, room = this.knockout!;
    const delivery = this.generator.next(this.elapsed + WATCH_LEAD + GAME.runupMs);
    const news = room.ball(delivery, null);
    on.ball = { start: 0, delivery, news, seat: on.watching!, play: null, swung: false, struck: false, shown: false, told: false, presentAt: Infinity, endAt: Infinity, outcome: null };
    this.watchStage(on.ball, on.watching!);
    this.watchHeader(0);
  }
  /** How many of a seat's balls the watcher of a match has been shown: from the top of the over the room is in, the first time. */
  private seenOf(id: number): number {
    const on = this.room!, room = this.knockout!;
    on.seen ??= new Map();
    let seen = on.seen.get(id);
    if (seen === undefined) {
      seen = Math.min(room.seats[id].played, Math.floor(room.roomBalls / KNOCKOUT.ballsPerOver) * KNOCKOUT.ballsPerOver);
      on.seen.set(id, seen);
    }
    return seen;
  }
  /**
   * A seat's story skipped on to where it picks up (`storyFrom`): a friend's latest ball, one at a time, the older
   * passed over whenever more than one is waiting; a sub's latest over. Only between balls, never under one being shown.
   */
  private storySkip(id: number) {
    const on = this.room!, seat = this.knockout!.seats[id], seen = this.seenOf(id);
    const from = storyFrom(seen, seat.played, seat.sub);
    if (from !== seen) on.seen!.set(id, from);
  }
  /** The ball being watched put away: seen, if it had got as far as its call. */
  private dropWatched() {
    const on = this.room;
    if (!on?.ball || !this.matchPlay) return;
    if (on.ball.shown) on.seen!.set(on.ball.seat, this.seenOf(on.ball.seat) + 1);
    on.ball = null;
  }
  /**
   * Watching a match with friends (section 51, on real seats): the room is
   * the store's, moved on as balls arrive, so the seat watched is played back
   * from what the room has kept of it (`history`), a ball at a time on the
   * ground: a friend's from their latest ball, a sub's from the top of their
   * latest over, never the innings run through to catch up (`storyFrom`).
   * Caught up, the bowler waits at his mark for their next ball; a friend's are
   * a few seconds behind them, a sub's come an over at a time.
   */
  private watchStored() {
    const on = this.room!, room = this.knockout!, id = on.watching!, seat = room.seats[id];
    this.storySkip(id);
    const at = this.seenOf(id), play = room.history.get(id)?.[at], delivery = this.matchDelivery(at);
    if (at >= seat.played || play === undefined || !delivery) {
      if (on.endDue) { on.endDue = false; this.roomEnd(true); return; }
      // Nothing more of theirs to come: on to the next still batting, as stories go on, or back to the end screen.
      if (seat.out || seat.place !== null) {
        const next = this.batting().find(one => one.id !== id);
        if (next) { on.watching = next.id; on.idle = false; this.watchHeader(1); } else this.unwatch();
        return;
      }
      if (!on.idle) { on.idle = true; this.scene.reset(true); this.hud.knockoutWaiting(`WAITING FOR ${seat.name.toUpperCase()}’S NEXT BALL`); }
      return;
    }
    if (on.idle) { on.idle = false; this.hud.knockoutWaiting(null); }
    const none: BallNews = { gone: [], kind: null, over: null } as unknown as BallNews;
    on.ball = { start: 0, delivery: { ...delivery, releaseTimeMs: this.elapsed + WATCH_LEAD + GAME.runupMs }, news: none, seat: id, play: null,
      swung: false, struck: false, shown: false, told: true, presentAt: Infinity, endAt: Infinity, outcome: null };
    this.watchStage(on.ball, id);
    on.ball.play = play;
    // A friend's ball as their own phone told it, where it did: the stroke they played, not one made up to fit the figure.
    on.ball.how = seat.handle ? this.matchPlay?.told.get(seat.handle)?.get(at) ?? null : null;
    this.watchHeader(0);
  }
  /** The ball from the top, for this seat: dressed as their own, the bowler at his mark. */
  private watchStage(ball: RoomBall, id: number) {
    const room = this.knockout!;
    ball.seat = id; ball.play = room.plays.get(id) ?? null; ball.start = this.elapsed;
    ball.swung = false; ball.struck = false; ball.shown = false; ball.presentAt = Infinity; ball.endAt = Infinity; ball.outcome = null;
    // Dressed once for each seat watched, not every ball: dressing the batter deals the fielding side a kit afresh, so the
    // men in the field changed shirts between balls, which the owner saw (19 November 2026).
    if (this.room && this.room.dressed !== id) {
      this.room.dressed = id;
      const look = this.myLook(), kits = OUTFITS.filter(kit => kit.id !== look.outfit.id);
      this.scene.dressBatter(kits[(id * 3) % kits.length] ?? look.outfit, look.bat, look.guard);
    }
    this.scene.reset(true); this.scene.spinner(spun(ball.delivery));
    this.scene.express(!!ball.delivery.express, !!ball.delivery.death, false, !!ball.delivery.express && this.slingSecondIn(3)); this.scene.round(!!ball.delivery.round);
  }
  /** One frame of a watched ball, as `update` plays the player's: run-up, flight, their stroke, the ball away. */
  private watchFrame(ball: RoomBall) {
    const d = ball.delivery, since0 = this.elapsed - ball.start, lead = WATCH_LEAD + this.scene.bowlerLead, release = ball.start + lead + GAME.runupMs;
    if (since0 < WATCH_LEAD) return;
    if (this.elapsed < release) { this.scene.runup(Math.min(1, (since0 - lead) / GAME.runupMs)); return; }
    if (!ball.struck) {
      if (d.releaseTimeMs !== release) { d.releaseTimeMs = release; d.idealContactTimeMs = release + d.durationMs; }
      const since = this.elapsed - release, progress = flightProgress(d, since);
      this.scene.delivery(d, progress, since);
      const play = ball.play, how = ball.how ?? null;
      let outcome: ShotOutcome, shot: ShotType | undefined;
      if (how) {
        // Told by their own phone: the swing with every argument at the moment it came, and the ball resolved when
        // theirs was, as a replay tells the scene one's own ball again (`replayFrame`).
        const swing = how.swing;
        if (swing && !ball.swung && since >= how.swingAfter) {
          ball.swung = true;
          this.scene.swing(swing.shot, this.elapsed, d, swing.charging, swing.lofted, swing.sweeping, swing.levelled, swing.version, swing.meets, swing.cutting, swing.spinPulling, swing.helicopter);
        }
        if (since < how.resolveAfter) return;
        outcome = how.outcome; shot = swing?.shot;
      } else {
        const swingAt = play ? d.idealContactTimeMs + play.offset : Infinity;
        if (play && !ball.swung && this.elapsed >= swingAt) { ball.swung = true; this.scene.swing(play.shot, this.elapsed, d, false, false, false, false, play.shot === 'COVER_LONG_OFF' ? 1 : 2, 1); }
        // Met when the ball arrives and the bat has come down, or let go: as the game resolves the player's.
        if (this.elapsed < Math.max(d.idealContactTimeMs, Math.min(swingAt, d.idealContactTimeMs + this.swingWindow))) return;
        outcome = play?.outcome ?? { runs: 0 as const, isWicket: false, quality: 0, feedback: 'LEFT ALONE', timingGrade: 'MISS' as const, timingDeltaMs: null, compatibility: 0, madeBatContact: false, aerial: false };
        shot = play?.shot;
      }
      const flight = this.scene.hit(outcome, shot, d, this.elapsed);
      ball.struck = true; ball.outcome = outcome; ball.presentAt = flight.presentAt; ball.endAt = flight.endAt + WATCH_TAIL;
      if (outcome.madeBatContact && !outcome.aerial) this.audio.play(outcome.edged ? 'edge' : 'hit');
    }
    this.scene.result(this.elapsed);
    if (!ball.shown && this.elapsed >= ball.presentAt) {
      ball.shown = true;
      const outcome = ball.outcome!;
      this.hud.result(outcome);
      if (outcome.isWicket) { this.audio.groan(GROAN.out); this.scene.arenaCue('wicket', this.elapsed, outcome.wicketType === 'BOWLED' ? 'BOWLED' : 'OUT'); }
      else if (outcome.runs === 4 || outcome.runs === 6) { this.scene.cheer(outcome.runs === 6 ? 'hit-six' : 'hit-four', this.elapsed); this.audio.cheer(boundaryCheer(outcome.runs, 1, false)); }
      this.watchHeader(0);
      if (!ball.told) { ball.told = true; this.roomNews(ball.news, true); if (!this.room) return; }
    }
    if (this.elapsed < ball.endAt) return;
    const on = this.room!;
    // In a match the next ball of theirs, or the wait for it, is `watchStored`'s on the next frame.
    if (this.matchPlay) { on.seen!.set(ball.seat, this.seenOf(ball.seat) + 1); on.ball = null; return; }
    on.ball = null;
    // The room is over: the game holds on this ball under MATCH OVER, and goes nowhere else.
    if (on.ending) return;
    // Out, or taken by the cut: on to the next still batting, as stories go on; nobody left batting, back to the end screen.
    if (!this.batting().some(seat => seat.id === on.watching)) {
      const next = this.batting()[0];
      if (next) { on.watching = next.id; this.watchHeader(1); } else this.unwatch();
    }
  }
  /** KNOCKED OUT or WINNER, from the room as it stands once the player's match is over. */
  private knockoutView(): MomentView {
    const room = this.knockout!, seat = room.you, table = room.table();
    // Out in a match before the cut (`knockoutEnding`): no place yet, and the room may not have counted the
    // wicket's ball, which goes by the store, so the figures are this phone's own.
    const pending = !!this.matchPlay && seat.place === null;
    const you = pending ? { ...seat, runs: this.score.runs, balls: this.score.balls, out: true } : seat;
    const at = table.indexOf(seat), won = seat.place === 1;
    // The standings round the player, seven rows at most: two who stayed above the line (one, if a big cut needs the room), then those who went with them.
    // Before the cut the line is where the over's cut would fall as the room stands, or just over the player if it would pass them by.
    const line = Math.min(at, Math.max(0, room.alive.length - room.nextCut.count));
    const firstGone = pending ? line : table.findIndex(one => one.wentAt === seat.wentAt && one.place !== null && one.place !== 1);
    const start = won ? 0 : Math.max(0, Math.max(firstGone - 2, at - 6));
    const window = table.slice(start, start + 7);
    const rows = window.map(one => ({
      place: one.place ?? table.indexOf(one) + 1, name: one.name, runs: one === seat ? you.runs : one.runs, face: one.face,
      you: one === seat, out: one === seat ? you.out : one.out, sub: one.sub,
    }));
    const above = pending ? Math.max(0, line - start) : Math.max(0, window.findIndex(one => one.wentAt === seat.wentAt && one.place !== null && one.place !== 1));
    const over = Math.ceil((you.wentAt ?? (pending ? Math.max(1, you.balls) : room.bowled)) / KNOCKOUT.ballsPerOver);
    const final = (you.wentAt ?? 0) > KNOCKOUT.cuts.length * KNOCKOUT.ballsPerOver;
    const runner = room.seats.find(one => one.place === 2) ?? null;
    // How the player went, in the words K9 v2's line uses: bowled, caught, stumped.
    const how = you.out ? (this.score.history.at(-1)?.wicketType ?? 'out').toLowerCase().replace(/_/g, ' ') : null;
    const lastOne = final ? 'in the final' : `at the end of over ${over}`;
    const by = runner ? you.runs - runner.runs : 0;
    return {
      won, place: you.place ?? room.alive.length, of: room.seats.length,
      you: { name: you.name, face: you.face, runs: you.runs, balls: you.balls, sixes: you.sixes },
      pending,
      heading: final ? 'THE FINAL' : pending ? `OVER ${over} · OUT` : `END OF OVER ${over}`,
      line: won
        ? (runner ? `Outlasted ${runner.name}${by > 0 ? ` by ${by}` : ''} ${lastOne}.` : 'The room is yours.')
        : pending ? `${you.runs} off ${you.balls} · ${how} · your place comes with the cut`
        : how ? `${you.runs} off ${you.balls} · ${how} in over ${Math.ceil(you.balls / KNOCKOUT.ballsPerOver) || 1}` : `${you.runs} off ${you.balls} · cut ${lastOne}`,
      figures: `${you.runs} runs · ${you.balls} balls · ${you.sixes} ${you.sixes === 1 ? 'six' : 'sixes'}`,
      rows, above,
      other: won ? (runner && { name: runner.name, face: runner.face, runs: runner.runs }) : null,
      // A room of subs is practice: no points (PRODUCT.md). A match with friends says what the store paid, or until it
      // has answered what first place is worth as the room stood.
      points: this.matchPoints(won),
      origin: this.stumpsOnScreen(),
    };
  }
  /** Where the batter's stumps stand on the screen, as shares of it: where KNOCKED OUT's glass cracks from. */
  private stumpsOnScreen() {
    try {
      const at = this.scene.batterOnScreen();
      if (!at.width || !at.height) return undefined;
      const x = at.feet.x / at.width, y = (at.feet.y - (at.feet.y - at.head.y) * .3) / at.height;
      return { x: Math.min(.9, Math.max(.1, x)), y: Math.min(.9, Math.max(.2, y)) };
    } catch { return undefined; }
  }
  /** The Blast's innings is over: the balls or the wickets, a chase's target passed, or the knockout room done with the player. */
  private get blastOver() { return this.matchPlay ? !!this.knockout?.finished : this.score.ended || this.targetPassed || !!this.knockout?.finished; }
  private get targetPassed() { const target = this.challengeTarget; return target !== null && this.score.runs > target; }

  /** What a profile's foot offers between this player and that one; null when the list could not be had. */
  private footFor(handle: string): FootState | null {
    if (!this.player || !this.rooms) return null;
    return footState(this.allRooms(), this.player, handle);
  }

  /** CHALLENGE, from a profile or AGAIN: the mode first (B1), then the innings that sets the total. */
  private challengeFrom(them: { handle: string; name: string; avatar: number; profile: ProfilePayload | null }) {
    if (!this.player) return;
    if (!readPlayer()?.name) { this.hud.notice('Add your name first: open My profile from the cover.'); return; }
    track('challenge-open', 'Challenge sheet opened');
    this.hud.challengeConfirm({ name: them.name, avatar: them.avatar }, SUPER10_CHALLENGES, mode => { void this.sendChallenge(them, mode); });
  }

  /** The challenge made on the store, then the innings that sets the total, the card held in front of its first ball. */
  private async sendChallenge(them: { handle: string; name: string; avatar: number; profile: ProfilePayload | null }, mode: ChallengeMode) {
    const me = this.me;
    if (!me) return;
    const answer = await this.challenge.create(me, { to: them.handle, toName: them.name, toAvatar: them.avatar, mode });
    if (!answer.ok || !answer.challenge) { this.hud.notice(answer.reason ?? 'That challenge could not be made. Try again in a moment.'); return; }
    track(`challenge-made-${mode}`, 'Challenge made from a profile');
    const profile = them.profile ?? await fetchProfile(them.handle, null).catch(() => null);
    this.setting = { them, profile, mode };
    this.hud.closePlayer(); this.hud.closeBoard(); this.hud.closeList(); this.hud.closeModes();
    this.pinRoom(answer.challenge.code);
    this.startMatchInnings(false);
  }

  /**
   * The card before the first ball of a challenge (B3, C3): the setter's with
   * the record between the two and an aim, the chaser's with the total and
   * that leaving is a loss. The chaser joins on LET'S BAT, not before: backing
   * out of the card costs nothing.
   */
  private challengeCard(room: Challenge) {
    const me = this.player;
    const invite = room.invite;
    const host = room.players.find(one => one.host);
    if (!me || !invite || !host) return;
    const mode = room.mode ?? 'classic';
    const you = { avatar: readPlayer()?.avatar ?? null };
    this.bannerUntil = Number.POSITIVE_INFINITY;
    if (ownsHandle(host.handle, me)) {
      const career = this.setting?.profile?.modes[mode]?.career as { innings: number; runs: number } | null | undefined;
      const average = career && career.innings > 0 ? Math.round(career.runs / career.innings) : null;
      const myBest = mode === 'classic' ? this.best : (heldCareer('super10') as Super10Career).highest ?? null;
      this.hud.challengeIntro({ set: {
        mode, them: { name: invite.name, avatar: invite.avatar }, you,
        record: recordIn(rivalryEntries(), invite.to, mode), aim: aimFor(average, myBest || null, mode), average,
      } }, bat => {
        if (bat) { this.afterCard(); track('challenge-set-bat', 'Challenge: setting a total'); return; }
        void this.leaveChallenge(true);
      });
      return;
    }
    this.hud.challengeIntro({ chase: { mode, them: { name: host.name, avatar: host.avatar }, total: host.runs, you } }, async bat => {
      if (!bat) { void this.leaveChallenge(false); return; }
      const joined = await this.challenge.join(this.me!);
      if (!joined.ok) { this.hud.notice(joined.reason ?? 'That challenge could not be accepted.'); void this.leaveChallenge(false); return; }
      track('challenge-chase-bat', 'Challenge: chasing');
      this.inviteChase = { handle: host.handle, name: host.name, avatar: host.avatar, mode, target: host.runs };
      this.hud.chaseChip(this.inviteChase, 0, this.chaseBallsLeft);
      this.afterCard();
    });
  }

  /** The card put away for the first ball: the coachmarks it held back, if any are due, and then the bowler. */
  private afterCard() {
    this.cardFirst = false;
    this.bannerUntil = this.elapsed;
    this.teachShots();
  }

  /** The chaser's chip moved on after a ball, as any chase's is. */
  private inviteBall() {
    if (this.inviteChase && this.challenge.playing) this.hud.chaseChip(this.inviteChase, this.score.runs, this.chaseBallsLeft);
  }

  /**
   * Out of a challenge's innings, said: the setter's total never sent, the
   * chaser's chase a loss once it has begun. `walk` is whether the store is
   * told; backing out of the card before joining tells it nothing.
   */
  private async leaveChallenge(walk: boolean) {
    const me = this.me, room = this.challenge.room;
    this.inviteChase = null; this.setting = null; this.cardFirst = false; this.hud.chaseChip(null); this.hud.closeChaseIntro();
    const joined = !!room && !!me && room.players.some(one => ownsHandle(one.handle, me.playerId));
    if (me && room && (walk || joined)) await sendWalk(room.code, me.playerId, me.name, me.avatar).catch(() => null);
    this.challenge.clear(); this.pinRoom(null);
    this.markQuit();
    if (this.phase !== 'PAUSED') this.togglePause();
    this.modes();
    void this.syncChallenges();
  }

  /** A pause key that would leave a challenge's innings: what it costs, asked first (B7, D4). */
  private guardLeave(next: () => void) {
    const room = this.challenge.playing ? this.challenge.room : null;
    const host = room?.players.find(one => one.host);
    if (!room?.invite || !host || !this.player || this.phase === 'INNINGS_END') { next(); return; }
    const setter = ownsHandle(host.handle, this.player);
    this.hud.leaveSheet(setter ? 'set' : 'chase', setter ? room.invite.name : host.name, () => {
      track(setter ? 'challenge-set-left' : 'challenge-chase-left', 'Challenge innings left');
      void this.leaveChallenge(true);
    });
  }

  /** ANSWER: the invite sheet, or the one that ran out (C2, C6). */
  private answerInvite(code: string) {
    const room = this.allRooms().find(one => one.code === code);
    const host = room?.players.find(one => one.host);
    if (!room?.invite || !host) { void this.listAct('open', code); return; }
    const ranOut = room.invite.state === 'unanswered';
    if (room.invite.state !== 'waiting' && !ranOut) { void this.listAct('open', code); return; }
    const mode = room.mode ?? 'classic';
    const record = recordIn(rivalryEntries(), host.handle, mode);
    track('challenge-answer-open', 'Challenge invite opened');
    this.hud.closePlayer();
    this.hud.answerSheet({
      mode, them: { name: host.name, avatar: host.avatar }, total: host.runs, answerBy: room.invite.answerBy,
      nudged: !!room.invite.nudged, record: { won: record.won, lost: record.lost }, ranOut,
    }, {
      accept: () => {
        track('challenge-accept', 'Challenge accepted');
        this.hud.closeList(); this.hud.closeBoard(); this.hud.closeModes();
        this.challenge.room = room; this.pinRoom(room.code);
        this.startMatchInnings(false);
      },
      decline: () => this.declineInvite(room, host.name),
      back: () => this.challengeFrom({ handle: host.handle, name: host.name, avatar: host.avatar, profile: null }),
    });
  }

  /** DECLINE: gone from the cover at once, sent five seconds later unless UNDO is pressed. */
  private declineInvite(room: Challenge, name: string) {
    const me = this.me;
    if (!me) return;
    track('challenge-decline', 'Challenge declined');
    this.declining.add(room.code);
    this.refreshChallenges();
    const timer = window.setTimeout(() => {
      void sendDecline(room.code, me.playerId, me.name, me.avatar).finally(() => { this.declining.delete(room.code); void this.syncChallenges(); });
    }, DECLINE_UNDO_MS);
    this.hud.notice(`Declined. ${name} can’t challenge you again for a day.`, () => {
      window.clearTimeout(timer);
      this.declining.delete(room.code);
      this.refreshChallenges();
    }, DECLINE_UNDO_MS);
  }

  /** NUDGE: once, from three hours after it went. */
  private async nudgeInvite(code: string) {
    const me = this.me;
    const room = this.allRooms().find(one => one.code === code);
    if (!me || !room?.invite) return;
    const answer = await sendNudge(code, me.playerId, me.name, me.avatar);
    if (!answer.ok) { this.hud.notice(answer.reason ?? 'That nudge could not be sent.'); return; }
    track('challenge-nudge', 'Challenge nudged');
    this.hud.notice(`Nudged. ${room.invite.name} will see it at the top of their screen when they open the game.`);
    await this.syncChallenges();
  }

  /** AGAIN on a row: the same player, challenged afresh. */
  private againFrom(code: string, handle: string) {
    const room = this.allRooms().find(one => one.code === code);
    const invite = room?.invite;
    const host = room?.players.find(one => one.host);
    const them = invite && invite.to === handle ? { name: invite.name, avatar: invite.avatar } : host && host.handle === handle ? { name: host.name, avatar: host.avatar } : null;
    if (them) this.challengeFrom({ handle, ...them, profile: null });
  }

  /**
   * Everything that reads the list, after it moves: the cover's line, the
   * profile's foot, an innings left mid-way walked out on, and Rival Matches
   * if it is open.
   */
  private refreshChallenges() {
    const me = this.player;
    if (!me || NO_BOARD || !this.canRegister) return;
    const waiting = this.waitingOnMe();
    if (waiting.length && this.phase === 'START') {
      const first = waiting[0];
      const host = first.players.find(one => one.host)!;
      this.coverChallenge = true;
      this.hud.coverBoard({
        kind: 'challenge', name: host.name, total: host.runs, mode: MODE_WORD[first.mode ?? 'classic'],
        left: timeLeft((first.invite!.answerBy ?? Date.now()) - Date.now()), nudged: !!first.invite!.nudged, count: waiting.length,
      });
    } else if (this.coverChallenge) {
      this.coverChallenge = false;
      if (this.board.length) void this.quoteOnCover(this.board);
      else if (this.best > 0) this.hud.coverBoard({ kind: 'best', runs: this.best, rank: null });
    }
    this.hud.refreshPlayerFoot();
    this.refreshBell();
    this.bannerChallenge();
    if (this.hud.listOpen && this.rooms) {
      this.hud.challengeList(listSections(this.rooms, me), this.rooms.record, this.rivalsRanking(), { form: recentForm(), me: readPlayer()?.avatar ?? null });
    }
    // Closed or reloaded mid-innings: a chase is lost, a total never set is not sent.
    const left = leftBehind(this.allRooms(), me, this.challenge.playing ? this.challenge.code : null, readUnsent());
    const mine = this.me;
    if (left.length && mine) {
      void Promise.all(left.map(room => sendWalk(room.code, mine.playerId, mine.name, mine.avatar).catch(() => null)))
        .then(() => this.syncChallenges());
    }
  }

  /** What a row of the list does. */
  private async listAct(act: 'open' | 'rival' | 'drop' | 'accept' | 'decline', code: string, playerId?: string) {
    if (!this.player) return;
    if (act === 'decline') { await this.declineMatch(code); return; }
    if (act === 'drop') {
      hideChallenge(code);
      const shown = this.rooms ?? emptyList();
      const rest = (rows: Challenge[]) => rows.filter(room => room.code !== code);
      this.rooms = { yourMove: rest(shown.yourMove), waitingOnThem: rest(shown.waitingOnThem), done: rest(shown.done), unseen: shown.unseen, record: shown.record };
      this.hud.challengeList(listSections(this.rooms, this.player), this.rooms.record, this.rivalsRanking(), { form: recentForm(), me: readPlayer()?.avatar ?? null });
      return;
    }
    const room = [...(this.rooms?.yourMove ?? []), ...(this.rooms?.waitingOnThem ?? []), ...(this.rooms?.done ?? [])]
      .find(one => one.code === code) ?? null;
    if (act === 'rival' && playerId) {
      const row = room?.players.find(one => one.handle === playerId) ?? null;
      const view = rivalryView(playerId, row ? { name: row.name, avatar: row.avatar } : undefined);
      if (!view) return;
      this.rival = view.them;
      track('rivals-head-to-head', 'Head-to-head opened');
      this.hud.rivalry(view, readPlayer()?.avatar ?? null);
      return;
    }
    if (room) this.challenge.room = room;
    const answer = await this.challenge.open(code);
    if (!answer.ok && !room) { this.hud.offline(answer.reason ?? null); return; }
    this.pinRoom(code);
    this.showRoom();
  }
  private rival: { handle: string; name: string; avatar: number } | null = null;

  /** A fresh room aimed at the same person, with the message pre-addressed. */
  private async challengeRival() {
    const them = this.rival;
    if (!them) return;
    const tally = rivalryView(them.handle, them)?.tally ?? 'Fresh start';
    this.rematchLine = { them: them.name, tally };
    await this.createRoom();
  }

  private snapshot() {
    return { phase: this.phase, mode: this.mode, lesson: this.lesson, seed: this.seed, elapsed: Math.round(this.elapsed),
      // A stroke's film under its story: which, and how far into a go of it, on its own clock.
      reel: this.reel ? { shot: this.reel.shot, at: Math.round(this.elapsed - this.reel.start), struck: this.reel.struck } : null,
      // The cameras' stories (`CameraShow.ts`): which, which ball and through which camera, how far into it, and the ball met or past.
      show: this.show ? { kind: this.show.kind, beat: this.show.told, go: this.show.go, camera: this.scene.cameraId, at: Math.round(this.elapsed - this.show.start), passed: this.show.passed } : null,
      // The replay playing: its stroke, how far in (null while it wipes in), whether it is wiping out; and how many this innings.
      follow: this.scene.followShown,
      contact: this.contact ? { kind: this.contact.kind, ...this.scene.contactShown } : null,
      catchCam: this.catchCam ? { shot: this.catchCam.shot, on: this.catchCam.on, sinceTake: Math.round(this.elapsed - this.catchCam.take) } : null,
      kept: this.kept ? { stroke: this.kept.swing.stroke, runs: this.kept.outcome.runs, dropped: !!this.kept.outcome.dropped } : null, replayLog: { ...this.replayLog }, changed: this.changed, milestone: !!this.milestoneDue,
      // Which of the hundred's four ways the last hundred was played.
      hundred: this.hundredPlayed,
      replay: this.replay ? { stroke: this.replay.kept.swing.stroke, angle: this.replay.angle.id, at: this.replay.start === null ? null : Math.round(this.elapsed - this.replay.start), struck: this.replay.struck, ending: this.replay.ending !== null } : null,
      replays: this.replayLog.shown, balls: this.score.balls, runs: this.score.runs, wickets: this.score.wickets,
      line: this.delivery?.line ?? '—', dragged: !!this.delivery?.dragged, flighted: !!this.delivery?.flighted, full: !!this.delivery?.full, heli: this.outcome?.helicopter ? { runs: this.outcome.runs, out: this.outcome.isWicket } : null, spinPulled: !!this.outcome?.spinPulled, spinPulls: this.spinPulls, hooks: this.hooks, effectiveLine: this.delivery ? effectiveLine(this.delivery) : '—', style: this.delivery?.style ?? '—', speed: this.delivery?.speedKph ?? '—',
      baseX: this.delivery?.baseTargetX.toFixed(3) ?? '—', finalX: this.delivery?.finalTargetX.toFixed(3) ?? '—',
      contactAt: Math.round(this.delivery?.idealContactTimeMs ?? 0), timingDelta: this.outcome?.timingDeltaMs?.toFixed(0) ?? '—', timingGrade: this.outcome?.timingGrade ?? '—',
      compatibility: this.outcome?.compatibility ?? '—', quality: this.outcome?.quality.toFixed(2) ?? '—', outcome: this.outcome?.feedback ?? '—', shot: this.attempt?.shotType ?? '—',
      confidence: this.confidence.value, primed: this.isPrimed, chargeMiss: this.chargeMiss ?? '—', chargeable: this.delivery ? chargeable(this.delivery) : '—', advance: this.outcome?.advance ?? false, celebrating: this.celebrating > 0, muted: Math.round(this.scene.muted * 100) / 100,
      special: this.outcome ? landedSpecial(this.outcome) : false, burning: this.scene.burning, powerStyle: this.powerStyle,
      pulled: this.outcome && this.delivery ? pulledBouncer(this.delivery, this.attempt?.shotType, this.outcome) : false, swishing: this.scene.swishing, tail: this.scene.tailKind, streak: this.scene.streakShown, wicketFall: this.scene.wicketFall, pullPen: this.pullPen,
      mirrored: this.scene.mirrored, camera: this.scene.cameraId, firstPerson: this.scene.firstPerson, proBat: this.scene.proBat, ballLook: this.scene.ballLookShown, look: this.scene.wearing, shirt: this.scene.shirt, fieldingKit: this.scene.fieldingKit, chase: this.chase ? { handle: this.chase.handle, mode: this.chase.mode, target: this.chase.target } : null, marathon: this.marathon ? this.marathonState() : null,
      super10: this.super10 ? this.super10State() : null,
      standing: this.standing, ease: this.ease };
  }
  /** Where a Super10 innings stands, for `super10-check.mjs`. */
  private super10State() {
    const over = Math.floor(this.score.balls / SUPER10.ballsPerOver);
    return {
      over, batter: super10Batter(this.score.wickets).title, bowler: this.generator.overKind(over),
      express: !!this.delivery?.express, death: !!this.delivery?.death, action: this.scene.bowlerAction,
      speed: this.delivery?.speedKph ?? null, windows: this.windows, practising: this.practising,
      field: this.s10.field && { id: this.s10.field.id, change: this.s10.field.change, bowler: this.s10.field.bowler,
        deep: this.s10.field.men.filter(m => m.deep).map(m => m.angle) },
      surge: this.s10.surged, enlarged: this.fieldUi.enlargedOpen,
      fielder: this.outcome?.fielder ?? null, angle: this.outcome?.angle ?? null, signalling: this.scene.signalling, away: this.scene.fieldAway,
    };
  }
  /** Where a Marathon innings stands, for `marathon-check.mjs`. */
  private marathonState() {
    const marathon = this.marathon!;
    const over = Math.floor(this.score.balls / MARATHON.ballsPerOver);
    return {
      batter: marathon.current.batter.role, batters: marathon.batters.map(b => MarathonInnings.score(b)),
      left: marathon.current.left, mirrored: this.scene.mirrored, lefty: marathon.batters.findIndex(b => b.left),
      settle: marathon.current.settle, confidence: marathon.current.confidence, confident: marathon.confident,
      gone: marathon.gone, ending: marathon.ending, canDeclare: marathon.canDeclare,
      health: marathon.current.health.value, level: this.generator.levelAt(over)?.level ?? null,
      bowler: this.generator.overKind(over), express: !!this.delivery?.express, action: this.scene.bowlerAction,
      round: this.generator.roundAt(over), side: this.scene.bowlerSide,
      told: { ...this.told }, clouded: this.scene.clouded,
    };
  }
  /**
   * Who is around: a named player is checked in while the game is on screen
   * (batting while an innings is under way), and every face on the page that
   * names a player is marked. Never from a private window or a build with no
   * board, and never for a player with no name.
   */
  private startPresence() {
    if (this.presence || NO_BOARD || !this.canRegister || this.disposed) return;
    this.presence = new Presence(() => {
      const mine = readPlayer();
      return this.player && mine ? { playerId: this.player, name: mine.name, avatar: mine.avatar } : null;
    }, () => this.doing());
    this.presence.start();
    this.hud.ownHandle = () => (this.player ? handleOf(this.player) : null);
    const marks = watchLive(document.body, liveNow, () => (this.player ? handleOf(this.player) : null), () => this.slogger);
    const off = onLive(marks.repaint), unheard = onReign(marks.repaint);
    this.stopLive = () => { off(); unheard(); marks.stop(); };
  }
  /** What this player is up to, as the live list tells it: batting a real innings, or only here. */
  private doing(): Doing {
    const batting = !['START', 'INNINGS_END'].includes(this.phase) && this.lesson < 0 && !this.demoing;
    if (!batting) return { state: 'online', mode: null };
    return { state: 'batting', mode: this.surviving ? 'survive' : this.marathoning ? 'marathon' : this.super10 ? 'super10' : 'classic' };
  }
  dispose() {
    this.presence?.stop(); this.stopLive?.(); this.inningsStart.stop(); window.clearTimeout(this.weekTurnTimer);
    onPlayerWritten(null);
    this.stopDressingSends?.(); window.clearTimeout(this.dressingTimer);
    this.disposed = true; cancelAnimationFrame(this.frameId); this.input?.dispose(); this.scene?.dispose(); this.audio.dispose();
    window.removeEventListener('keydown', this.shortcuts); window.removeEventListener('beforeunload', this.leaving); window.removeEventListener('blur', this.blur); window.removeEventListener('pagehide', this.markQuit); document.removeEventListener('visibilitychange', this.visibility);
  }
}


/** How long the crowd keeps it up for each moment, in seconds; the clip is three and a half. */
/** A drawn Test Survival, as Choose a mode says it. */
const SURVIVED = 'Survived all 60 · drew';
/** `?rate=1`'s keys: the game, then each mode in the order the picker shows them. */
const RATE_KEYS: readonly { label: string; thing: RatedThing }[] = [
  { label: 'GAME', thing: 'game' }, { label: 'BLAST', thing: 'classic' }, { label: 'MARATHON', thing: 'marathon' },
  { label: 'SURVIVAL', thing: 'survive' }, { label: 'SUPER10', thing: 'super10' }, { label: 'RIVALS', thing: 'rivals' },
];
/** `?levelup=1`'s keys: each rung a player can climb to, in the Blast's card and in the Marathon's green. */
const LEVEL_UP_KEYS: readonly { label: string; tier: string; mode: CareerMode }[] = [
  { label: 'EMERGING', tier: 'emerging', mode: 'classic' }, { label: 'STAR', tier: 'star', mode: 'classic' },
  { label: 'HITMAN', tier: 'hitman', mode: 'classic' }, { label: 'TEST STAR', tier: 'star', mode: 'marathon' },
  { label: 'TEST HITMAN', tier: 'hitman', mode: 'marathon' },
];
/** A way `?welcome=1` puts the welcome up. */
type WelcomeScenario = 'new' | 'back' | 'edit' | 'taken' | 'sibling' | 'month' | 'offline';
/** `?welcome=1`'s keys: the three ways in, then the store's four refusals. */
const WELCOME_KEYS: readonly { label: string; scenario: WelcomeScenario }[] = [
  { label: 'NEW', scenario: 'new' }, { label: 'BACK', scenario: 'back' }, { label: 'EDIT', scenario: 'edit' },
  { label: 'TAKEN', scenario: 'taken' }, { label: 'SIBLING', scenario: 'sibling' }, { label: 'MONTH', scenario: 'month' },
  { label: 'OFFLINE', scenario: 'offline' },
];
/** A way `?dressing=1` shows the Dressing Room: the room at three points in a career, or an unlock. */
type DressingScenario = 'new' | 'half' | 'all' | 'kit' | 'bat' | 'two' | 'weeks' | 'champion' | 'week' | 'monday';
const DRESSING_KEYS: readonly { label: string; scenario: DressingScenario }[] = [
  { label: 'NEW', scenario: 'new' }, { label: 'HALFWAY', scenario: 'half' }, { label: 'ALL', scenario: 'all' },
  { label: 'KIT UNLOCK', scenario: 'kit' }, { label: 'BAT UNLOCK', scenario: 'bat' }, { label: 'TWO', scenario: 'two' },
  { label: '6 WEEKS', scenario: 'weeks' }, { label: '3RD DAY', scenario: 'week' }, { label: 'MONDAY', scenario: 'monday' }, { label: 'CHAMPION', scenario: 'champion' },
];
/** The made-up careers `?dressing=1`'s room reads: nothing played, some of each shelf earned, and all of it. */
function previewRecord(scenario: 'new' | 'half' | 'all' | 'weeks' | 'champion'): DressingRecord {
  // The weekly rewards: six weeks batted and two days into the seventh, and the week's Slogger in their week.
  if (scenario === 'weeks') return { ...previewRecord('half'), weekly: { weeks: 6, top3: 0, crowns: 0, champion: false, days: 2 } };
  if (scenario === 'champion') return { ...previewRecord('half'), weekly: { weeks: 2, top3: 2, crowns: 1, champion: true, days: 1 } };
  const blast = emptyBlast(), survive = emptySurvive(), marathon = emptyMarathon();
  if (scenario === 'half') {
    Object.assign(blast, { innings: 30, runs: 4000, balls: 2500, sixes: 182, highest: 112, hundreds: 1 });
    Object.assign(survive, { innings: 20, runs: 900, balls: 640, sixes: 20, wins: 18, draws: 1, losses: 1 });
    Object.assign(marathon, { innings: 6, runs: 900, balls: 1100, sixes: 10, highest: 142, hundreds: 1 });
    return { careers: { classic: blast, survive, marathon, super10: emptySuper10() }, rivals: { won: 3, beaten: 2 }, launch: { classic: 4000, survive: 640, marathon: 900, super10: 0 }, welcomed: true };
  }
  if (scenario === 'all') {
    Object.assign(blast, { innings: 400, runs: 19000, balls: 12000, sixes: 900, highest: 160, hundreds: 20 });
    Object.assign(survive, { innings: 120, runs: 9000, balls: 5400, sixes: 100, wins: 60, draws: 20, losses: 40 });
    Object.assign(marathon, { innings: 40, runs: 9500, balls: 12000, sixes: 60, highest: 230, hundreds: 12, doubles: 2 });
    return { careers: { classic: blast, survive, marathon, super10: emptySuper10() }, rivals: { won: 14, beaten: 7 }, launch: { classic: 0, survive: 0, marathon: 0, super10: 0 }, welcomed: true };
  }
  // As a new player walks in: Boom waiting on the bat shelf for its key.
  return { careers: { classic: blast, survive, marathon, super10: emptySuper10() }, rivals: { won: 0, beaten: 0 }, launch: { classic: 0, survive: 0, marathon: 0, super10: 0 }, welcomed: false };
}
/** `?actions=1`'s keys. */
/** A `?actions=1` key: one of the things he does after a ball, or the retired-hurt fall. */
type ActionKey = AfterBall | 'fall';
/** The places FALL has him hit, in turn. */
const FALLS: readonly Hurt[] = ['HELMET', 'RIBS', 'GLOVES', 'THIGH'];
/** How long FALL holds the bowler: down, and a while on his knees. */
const FALL_SHOWN_MS = 3200;
const ACTION_KEYS: readonly { label: string; kind: ActionKey }[] = [
  { label: 'ADMIRE', kind: 'admire' }, { label: 'LEAN', kind: 'lean' }, { label: 'WATCH', kind: 'watch' }, { label: 'TWIRL', kind: 'twirl' },
  { label: 'BRUSH', kind: 'brush' }, { label: 'SHADOW', kind: 'shadow' }, { label: 'SCRUB', kind: 'scrub' }, { label: 'SKY', kind: 'sky' },
  { label: 'DOWN', kind: 'down' }, { label: 'RIBS', kind: 'ribs' }, { label: 'HAND', kind: 'sting' }, { label: 'HELMET', kind: 'dazed' },
  { label: 'FALL', kind: 'fall' },
];
/** `?moments=1`'s keys, in the order an innings reaches them, with the hundred's four ways after it. */
const MOMENT_KEYS: readonly { label: string; moment: Moment }[] = [
  { label: '50', moment: { kind: 'fifty', mark: 50 } }, { label: '100', moment: { kind: 'century', mark: 100 } },
  // The hundred's four ways by name; 100 draws one as a real hundred does.
  ...HUNDRED_STYLES.map(style => ({ label: style.toUpperCase(), moment: { kind: 'century', mark: 100, style } as Moment })),
  { label: '6\u00d76', moment: { kind: 'six-sixes', mark: 0 } }, { label: '150', moment: { kind: 'raise', mark: 150 } },
  { label: '200', moment: { kind: 'double', mark: 200 } }, { label: '250', moment: { kind: 'raise', mark: 250 } },
  { label: '300', moment: { kind: 'triple', mark: 300 } }, { label: '350', moment: { kind: 'raise', mark: 350 } },
  { label: '400', moment: { kind: 'four', mark: 400 } },
];
/**
 * How long the Blast's fireworks stay up: a special stroke's for one go of the
 * film, and a milestone's for at least that and as long as he celebrates.
 * The Test modes have none: a Test ground is not a T20 night. And the Blast
 * has them only after dark, which `GameScene.fireworks` sees to.
 */
const FIREWORKS_MS = { special: 3000, milestone: 3600 } as const;
/** The keys the star prompt answers itself: give a star, and walk between them. */
const STAR_KEYS = new Set(['Enter', ' ', 'Escape', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown']);
/** The games by name, as the pause sheet's chip says them. */
/** What a chase's moments and strip call each mode. */
const CHASE_MODE_NAMES: Record<CareerMode, string> = { classic: 'The Blast', marathon: 'Test Marathon', survive: 'Test Survival', super10: 'Super10' };
/** The board's name as the rank hero's eyebrow says it. */
const HERO_MODE: Record<CareerMode, string> = { classic: 'THE BLAST', marathon: 'TEST MARATHON', survive: 'TEST SURVIVAL', super10: 'SUPER10' };
/**
 * `?sunday=1`: a row of keys, one a moment of the week's last night — the card
 * before a Test Marathon at 11:20 PM and before a Super10 at 11:46, the chip
 * at 11:40, the closed board at 12:01 and the end card's widget at 12:04 —
 * each over a made-up week, for looking at on any day.
 */
/**
 * `?crown=1` puts the reigning Slogger's badge on the player's own face, and a count of weeks won on every profile,
 * for looking at them before anybody has won a week. Nothing is sent or kept.
 */
const CROWN_ASKED = new URLSearchParams(location.search).get('crown') === '1';
const CROWN_COUNT = { crowns: 2, top3: 5 };
/** `?weekbell=1`: a row of keys, the week's rows on Notifications by day and finish. */
const WEEK_BELL_ASKED = new URLSearchParams(location.search).get('weekbell') === '1';
const SUNDAY_ASKED = new URLSearchParams(location.search).get('sunday') === '1';
/** `?weekend=1`'s keys: a finish each, on a made-up week. */
const WEEK_OVER_KEYS = [
  { label: 'WINNER', place: 1, points: 454, of: 12 },
  { label: '2ND', place: 2, points: 423, of: 12 },
  { label: '3RD', place: 3, points: 269, of: 12 },
  { label: '4TH', place: 4, points: 248, of: 12 },
  { label: '23RD', place: 23, points: 96, of: 214 },
] as const;

/** `?topspot=1`'s keys: New #1 in each board's colours. */
const TOP_SPOT_KEYS: readonly { label: string; mode: CareerMode }[] = [
  { label: 'BLAST', mode: 'classic' }, { label: 'MARATHON', mode: 'marathon' }, { label: 'SURVIVAL', mode: 'survive' },
];

const PAUSE_NAMES: Record<GameMode, string> = { CLASSIC: 'The Blast', SURVIVE: 'Test Survival', MARATHON: 'Test Marathon', SUPER10: 'Super10' };
const CHEER: Record<Milestone, number> = { fifty: 2.3, raise: 2.3, century: 2.8, 'six-sixes': 2.8, double: 3.1, triple: 3.3, four: 3.5 };
const MOMENT_SAID: Record<Milestone, string> = {
  fifty: 'Reached fifty', raise: 'Reached another fifty', century: 'Reached a hundred', 'six-sixes': 'Six sixes in a row',
  double: 'Reached a double hundred', triple: 'Reached a triple hundred', four: 'Reached four hundred',
};

/**
 * What each row of the list says.
 *
 * A match is against a person, so the row leads with them — the other player,
 * or the leader of a group, or nobody yet — and says what it needs in a word:
 * your move, waiting, and how it went.
 */
function listSections(list: ListView, me: string): ListSections {
  const row = (room: Challenge): ListRowView => {
    const view = roomView(room, me, false);
    const others = room.players.filter(one => !ownsHandle(one.handle, me));
    const lead = view.result?.them ?? others.find(one => one.status === 'done' || one.status === 'batting') ?? others[0] ?? null;
    const host = room.players.find(one => one.host);
    const fromThem = !!host && !ownsHandle(host.handle, me);
    // A challenge from a profile is always about the other one of the two, joined or not.
    const them = room.invite
      ? fromThem && host ? { handle: host.handle, name: host.name, avatar: host.avatar } : { handle: room.invite.to, name: room.invite.name, avatar: room.invite.avatar }
      : lead ? { handle: lead.handle, name: lead.name, avatar: lead.avatar } : null;
    const moved = Math.max(room.at, ...room.players.map(one => one.at ?? 0));
    const base = { code: room.code, them, others: room.invite ? 1 : others.length, age: ageOf(moved) };
    const told = inviteRow(room, me);
    if (told) return { ...base, ...told };
    switch (view.kind) {
      case 'chase': {
        const batting = others.find(one => one.status === 'batting');
        return { ...base, actionable: true, note: batting ? `batting now \u00b7 ball ${batting.balls}` : fromThem ? 'challenged you' : 'batted \u00b7 your move' };
      }
      case 'lobby':
        return others.length
          ? { ...base, actionable: fromThem, note: fromThem ? 'challenged you' : 'in the room \u00b7 not batted' }
          : { ...base, note: 'nobody has joined yet' };
      case 'resume': return { ...base, note: `you were on ball ${view.mine?.balls ?? 0} \u00b7 resume` };
      case 'waiting': return { ...base, note: lead ? `Waiting for ${lead.name} to bat` : 'Waiting for a rival' };
      case 'spectate': return { ...base, note: `${view.live?.row.name} ${view.live?.needs}` };
      case 'result': {
        const result = view.result!;
        const margin = Math.abs((view.mine?.runs ?? 0) - (result.them?.runs ?? 0));
        // Said from where the player sits: "You won by 4 runs", "Riya won by 12 runs".
        const won = result.outcome === 'W' ? 'You won' : `${result.them?.name ?? 'They'} won`;
        // Level on runs and still decided: the tiebreak did it, and says so
        // rather than claiming a margin of nothing.
        const tiebreak = (view.mine?.sixes ?? 0) !== (result.them?.sixes ?? 0) ? 'sixes' : 'fours';
        const verdict = result.forfeit
          ? `${won} by forfeit`
          : result.outcome === 'D' ? `Drawn \u00b7 ${view.mine?.runs} each`
            : margin === 0 ? `${won} on ${tiebreak}` : `${won} by ${margin} run${margin === 1 ? '' : 's'}`;
        return { ...base, outcome: result.outcome, verdict, note: fromThem ? 'challenged you' : 'you challenged' };
      }
      case 'expired': return { ...base, outcome: '\u2014', verdict: 'Closed', note: view.mine && view.mine.status === 'done' ? `${lead?.name ?? 'nobody'} never batted` : 'nobody batted in the week' };
      case 'void': return { ...base, outcome: '\u2014', verdict: 'Void', note: 'made on an older version' };
      case 'declined': return { ...base, outcome: 'L', verdict: 'Declined', note: fromThem ? 'challenged you' : 'you challenged' };
      default: return { ...base, outcome: '\u2014', verdict: 'Over', note: 'you were not in this one' };
    }
  };
  return {
    received: list.yourMove.map(row),
    waiting: list.waitingOnThem.map(row),
    past: list.done.slice(0, 10).map(row),
  };
}
