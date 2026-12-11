import { KnockoutMoment, type MomentView, type MomentSound } from './KnockoutMoment';
import { WatchView, type MatchOverView, type RingView, type WatchHeader } from './KnockoutWatch';
import { KnockoutResults, type ResultsView } from './KnockoutResults';
import { oversWord, type Track } from '../game/knockout';
import { KnockoutBar, knockoutBarMarkup } from './KnockoutBar';
import { knockoutHomeMarkup, knockoutRulesMarkup, type KnockoutHomeCareer, type KnockoutTally } from './KnockoutHome';
import type { KnockoutSlide } from './KnockoutStats';
import { KnockoutPoster } from './KnockoutPoster';
import { limitsOf } from '../game/ball-string';
import { WIPE_MS, type ReplayLook } from '../game/replay';
import { chaseEndMarkup } from './MatchEnd';
import type { ChaseEnd } from '../game/match-end';
import { bellLabel, type Notice, type NoticeFilter } from '../game/notices';
import { noticesBodyMarkup, noticesMarkup, type NoticesView } from './Notices';
import { ownsHandle } from '../game/handle';
import { MarathonInnings } from '../game/Marathon';
import { GAME, SOLID_SHOT } from '../config/gameplay';
import { ScoreManager } from '../game/ScoreManager';
import {
  gameLink, shareFileName, shareFileType, shareText, statsFileName,
  statsStoryText, statsWhatsappLink, whatsappLink,
} from '../game/Share';
import { track, trackOnce } from '../game/analytics';
import { livePlayers, onLive, refreshLive } from '../game/live-api';
import { aroundCardMarkup, aroundOrder, aroundSheetMarkup, type AroundFilter } from './AroundNow';
import { chaseCardMarkup, confirmSheetMarkup, inviteSheetMarkup, leaveSheetMarkup, setCardMarkup, type InviteSheetView, type SetView, type Them } from './ChallengeCards';
import { INVITES_OPEN, left, type FootState } from '../game/invite';
import type { ChallengeMode } from '../game/challenge-api';
import { feedbackGiven } from '../game/feedback';
import { RATED_NAME, type RatedThing } from '../game/rating';
import { canShareImage, cardFacts, prepareShareAssets, scorecardImage } from '../game/ShareCard';
import { knockoutCardFile, knockoutCardImage, knockoutShareText, type KnockoutFinish } from '../game/KnockoutCard';
import type { ChallengeRow } from '../game/challenge-api';
import type { ResultView, RivalryView, RoomView } from '../game/Challenge';
import { animate, stagger } from 'animejs';
import { playFilm, type Film, type Playing } from './Lottie';
import { StoryStage } from './StoryStage';
import type { ReelBeat, ReelShot } from '../game/ShotReel';
import { readHand, type Hand, type Player } from '../game/player';
import type { CardFacts } from '../game/ShareCard';
import {
  BOARD_TABS, boardTabsMarkup, escape, flatTab, kitMarkup, peekMarkup, pickerMarkup,
  standingPeek,
  type BoardTab, type BoardView, type CardOffer, type SheetTab,
} from './Leaderboard';
import {
  surviveBest, survivePeekMarkup, surviveStandingPeek,
  type SurviveBoardView,
} from './SurviveBoard';
import type { BoardRow, Innings } from '../game/leaderboard';
import type { SurviveInnings, SurviveRow } from '../game/survive-board';
import {
  careerBoardOf, ladderTabsMarkup, laddersOf,
  type CareerBoardView, type LadderTab,
} from './CareerBoard';
import { statsSheetMarkup, type StatsSheetView, type StatsSlide } from './StatsSheet';
import { rivalsRankingMarkup, type RivalsBoardView } from './RivalsBoard';
import { INTRO_STEPS, introCardMarkup, introKeysMarkup, introStageMarkup, type IntroGame, type IntroStep } from './MarathonIntro';
import { LANE_ORDER, captionMarkup, laneFor } from './ShotsIntro';
import { fallsOf, marathonShareText, type CardBatter, type CardTotal } from './MarathonCard';
import { MARATHON_LADDERS, marathonBest, marathonLaddersMarkup, type MarathonBoardView, type MarathonLadder } from './MarathonBoard';
import type { SoloInnings, SoloRow, TeamRow } from '../game/marathon-board';
import { rivalsRecordMarkup, type RivalsRecord } from './Record';
import { coverBoardLines, coverMarkup, profileChip, type CoverBoard } from './Cover';
import { cta, fitLabels, icon as kitIcon } from './Kit';
import { CAMERAS, type CameraId } from '../game/camera';
import {
  answerSheetMarkup, entryProblem, insideAnApp, noQuestionMarkup, nudgeSheetMarkup, passwordCardMarkup, passwordDoneMarkup,
  passwordSheetMarkup, ruleStates, type NudgeFigures, type PasswordEntry, type PasswordMode, type PasswordSheetView,
} from './Password';
import {
  BOARD_MODES, MODE_ORDER, NO_CONTEXT, blastBody, blurbOf, boardScreenMarkup, careerBody, ladderSheetMarkup, marathonBody, menuRank, super10Body,
  super10SoloBody,
  modeMenuMarkup, rulesSheetMarkup, surviveBody, type BoardAlso, type BoardBody, type BoardContext, type BoardMode, type BoardScreen,
} from './Board';
import { battingCardMarkup, battingOf, injuryRingMarkup, injuryWord, overChartMarkup, super10ChartMarkup, wormChartMarkup } from './EndCard';
import { modeSelectMarkup, modeSelectParts, type ModeSelectView } from './ModeSelect';
import {
  coverPodiumMarkup, endWeekMarkup, pauseWeekMarkup, weekCardParts, weekChipMarkup, weekPopMarkup, weekRulesMarkup, weekScreenMarkup,
  yourWeekMarkup,
} from './WeekBoard';
import { showWeekEnd, type WeekEndHandlers } from './WeekEnd';
import {
  weekRules, type EndWeekView, type PauseWeekView, type WeekAgo, type WeekEndView, type WeekCardView, type WeekChip, type WeekScreenView, type YourWeekView,
} from '../game/week-view';
import { Super10Spark } from './Super10Card';
/** Each camera's own view, small, on its key on the pause sheet (`scripts/camera-thumbs.mjs` takes them). */
import { CAMERA_PICTURES, storiesMarkup, storyHolds, storyKeyMarkup, type StoriesWhere } from './WhatsNew';
import { playKnockoutStory } from './KnockoutStory';
import { fitRecapStory, recapEarlyMarkup, type EarlyKind } from './RecapStory';
import { applyNearing, endNearing, nearingMarkup } from './Nearing';
import type { Nearing, NearingEnd } from '../game/milestone';
import { milestoneDoodle, powerDoodle, pullDoodle, type BatterOnScreen, type PowerStyle, type PullPen } from './Milestone';
import type { Moment } from '../game/milestone';
import { STORIES, type Story } from '../game/whats-new';
import type { CamShow, ShowBeat } from '../game/CameraShow';
import {
  keyAboutMarkup, keyBarMarkup, keyModalMarkup, keyToastMarkup,
  type KeyView,
} from './CareerKey';
import {
  FIND_FROM, RESTORE_TAKEN, foundMarkup, restoreLinkMarkup, restoreMarkup, restorePanelMarkup,
  type LocalCareer, type RestoreView,
} from './Restore';
import type { FoundPlayer } from '../game/recovery-api';
import { bioCount, handWord, named, plateName, profileMarkup, type ProfileView } from './Profile';
import { BIO_MAX, bioChars, bioProblem } from '../server/bio-rules';
import {
  statsExplain, statsStoryImage, type StatsFacts,
} from '../game/StatsCard';
import { AVATARS, avatarSrc, kitDeal } from '../config/board';
import { heldMarkup, heldPanelMarkup, type Held } from './KnockoutHeld';
import type { WalkOnCard } from '../game/walk-on-card';
import { walkOnCardMarkup } from './WalkOnCard';
import type { TutorialStep } from '../game/Tutorial';
import type { Ending, GamePhase, ShotOutcome, ShotType } from '../game/types';
import type { NetsBowler } from '../game/DeliveryGenerator';

/** What each of the nets' keys says: the express bowler by the action people know him by. */
const NETS_LABEL: Record<NetsBowler, string> = { PACE: 'PACE', SWING: 'SWING', SPIN: 'SPIN', EXPRESS: 'SLING' };
import { HEALTH, SURVIVE } from '../config/survive';
import { BATTERS, type LevelBanner } from '../config/marathon';
import { BATTERS as SUPER10_BATTERS } from '../config/super10';
import type { BoardState, Super10Row } from '../game/board-api';
import type { Super10Innings } from '../game/super10-board';
import { resultOf, type Result } from '../game/Survive';
import type { SoundSetting } from '../game/Audio';
import type { CareerMode } from '../game/career';
import { chaseStanding, chaseTarget, playedMode, playerFootMarkup, playerSheetMarkup, playerTab, playerTabs, soloOf, type PlayerSeed, type PlayerSheetView, type PlayerTab } from './PlayerSheet';
import type { KnockoutStanding } from '../server/knockout-ledger';
import { cachedProfile, type ProfilePayload } from '../game/profile-api';
import { chipLine, surviveGoal, type Chase, type Mine } from '../game/chase';
import { chaseChipMarkup, chaseIntroMarkup, passedMarkup } from './ChaseUi';
import { fieldLine } from '../game/super10-field';
import { replayAnimation, replayClass } from './replay';
/** Super10's mark, on the band a replay is wiped in and out under. */
const REPLAY_MARK = new URL('../assets/super10/logo.svg', import.meta.url).href;
const REPLAY_TITLE = new URL('../assets/title.webp', import.meta.url).href;
import type { OwnActivity } from '../game/profile-api';
import wifiOff from '../assets/board/wifi-off.svg?raw';
/** Each poster on Choose a mode's rail, by its mode, to its dot in the pager under it. */
const POSTER_DOTS: Record<string, string> = { CLASSIC: 'blast', MARATHON: 'marathon', SUPER10: 'super10', KNOCKOUT: 'knockout', SURVIVE: 'survival' };
/** OPENER to Opener and NO. 3 to No. 3: the batters' titles as a scorecard writes them. */
const titleCase = (title: string) => title.charAt(0) + title.slice(1).toLowerCase();
/** 1st, 2nd, 3rd, 12th. The board sheet spells them the same way. */
const ordinal = (n: number) => {
  const tens = n % 100;
  const suffix = tens >= 11 && tens <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] ?? 'th';
  return `${n}${suffix}`;
};
/** What the game hands the board at each draw: see `onBoardFrame`. */
export interface BoardFrame {
  ctx: BoardContext;
  ranks: Partial<Record<BoardMode, number | null>>;
  play: 'again' | 'mode' | null;
}
/** The winner's crown, its base an arc on the face's own ring so it sits flush on the curve. */
const CROWN_ARC = `<svg class="verdict-crown" viewBox="0 0 40 40" aria-hidden="true"><path d="M9.83 0.04 L5.25 -8.96 L13.58 -6.74 L20.00 -15.50 L26.42 -6.74 L34.75 -8.96 L30.17 0.04 A22.4 22.4 0 0 0 9.83 0.04Z" fill="#F5B83D" stroke="#1a1204" stroke-width="1" stroke-linejoin="round"/><path d="M9.43 -2.66 A25.0 25.0 0 0 1 30.57 -2.66" fill="none" stroke="#c98a1e" stroke-width="1.2" stroke-linecap="round"/><g fill="#F5B83D" stroke="#1a1204" stroke-width=".8"><circle cx="4.75" cy="-9.94" r="1.5"/><circle cx="20.00" cy="-16.70" r="1.5"/><circle cx="35.25" cy="-9.94" r="1.5"/></g></svg>`;
const WIFI_OFF = wifiOff.replace(/stroke="#FFB08F"/g, 'stroke="currentColor"');
/** One design pixel, as `--u` works it out: the 402-wide phone, held between bounds. */
const introUnit = (width: number) => Math.min(Math.max(width / 402, .82), 1.2);
/**
 * HOW TO PLAY from the cover stands on a picture of the Blast before its first
 * ball (`howto-ground.webp`, the game's own screen on a 402 by 874 phone), so
 * the swipes are taught over the screen they are played on. Where the bat and
 * the confidence meter are in it, in its own pixels; it is laid over the
 * screen whole, as `background-size: contain` lays it — a wider screen, the
 * desktop column, filling its sides with the picture blurred — and so are these.
 */
const HOWTO_GROUND = {
  w: 402, h: 874,
  bat: { x: 200.1, y: 474.2 },
  spots: { confidence: { x: 17, y: 59, w: 176.5, h: 19.5 } } as Record<string, { x: number; y: number; w: number; h: number }>,
};
/** A point of the picture, where it lands on a screen `w` by `h`. */
const onGround = (w: number, h: number) => {
  const scale = Math.min(w / HOWTO_GROUND.w, h / HOWTO_GROUND.h);
  const dx = (w - HOWTO_GROUND.w * scale) / 2, dy = (h - HOWTO_GROUND.h * scale) / 2;
  return { scale, x: (x: number) => dx + x * scale, y: (y: number) => dy + y * scale };
};
/** How long the swipes card lights each lane. */
const LANE_BEAT = 1700;
/** The colour the pause sheet wears for the game it pauses: the Blast's blue, a Test's green, a Rival Match's orange. */
export type PauseTone = 'blast' | 'test' | 'rivals';
/** Each setting of the sound key: its picture, what it is, and what a press does. */
const SOUND_SETTINGS: Record<SoundSetting, [string, string, string]> = {
  on: ['sound', 'Sound on', 'Turn the music off'],
  effects: ['effects', 'Music off · game sounds on', 'Turn all sound off'],
  off: ['muted', 'All sound off', 'Turn sound on'],
};
const icon = (name: string) => {
  const paths: Record<string, string> = {
    sound: '<path d="m11 5-6 4H2v6h3l6 4V5Z"/><path d="M15 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
    muted: '<path d="m11 5-6 4H2v6h3l6 4V5Z"/><path d="m16 9 5 6m0-6-5 6"/>',
    // A note struck through: the game's music off, its sounds still on.
    effects: '<path d="M9 17V5l10-2v12"/><circle cx="6.5" cy="17.5" r="2.5"/><circle cx="16.5" cy="15" r="2.5"/><path d="m3 3 18 18"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 0 1 6 0c0 2-3 2-3 4m0 3h.01"/>',
    expand: '<path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5"/>',
    pause: '<path d="M8 5v14M16 5v14"/>',
    /* The Marathon's two meters, which have no room for their names. */
    hurt: '<path d="M12 5v14M5 12h14"/>',
    /* Getting his eye in, which is what the settle meter is counting. */
    settling: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
    flame: '<path d="M12 3c2 4 6 6 6 11a6 6 0 0 1-12 0c0-3 2-5 3-6 0 2 1 3 3 3-1-3-1-5 0-8Z"/>',
    arrow: '<path d="M4 12h16m-6-6 6 6-6 6"/>',
    back: '<path d="M20 12H4m6-6-6 6 6 6"/>',
    share: '<path d="M12 16V3m-4 4 4-4 4 4M5 12v8h14v-8"/>',
    story: '<rect x="4" y="3" width="16" height="18" rx="3"/><path d="M12 8v6m-3-3 3-3 3 3"/>',
    trophy: '<path d="M8 3h8v6a4 4 0 0 1-8 0V3Zm4 10v7m-4 1h8M8 5H4v3a4 4 0 0 0 4 4m8-7h4v3a4 4 0 0 1-4 4"/>',
    whatsapp: '<path d="M3.5 20.5 5 16a8 8 0 1 1 3 3l-4.5 1.5Z"/><path d="M9 9c0 3 3 6 6 6 1 0 1.5-1 1.5-1L15 13l-1.5 1S12 13.5 11 12t.5-2L10 8.5S9 9 9 9Z"/>',
    /* Drawn at the same stroke as the rest, so the list's remove key belongs to
       the same set as the sound and share keys rather than being a stray glyph. */
    close: '<path d="m7 7 10 10M17 7 7 17"/>',
    /* Two bats crossed: the mark of a match against somebody. */
    versus: '<path d="m5 19 5-5m-5 0 5 5M5 5l14 14M19 5 5 19"/>',
    /* Day and night, for the pause card's switch. */
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5Z"/>',
    /* The pause sheet's keys and settings. */
    restart: '<path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3"/><path d="M4.5 4.5v4h4"/>',
    modes: '<rect x="4" y="4" width="7" height="7" rx="1.6"/><rect x="13" y="4" width="7" height="7" rx="1.6"/><rect x="4" y="13" width="7" height="7" rx="1.6"/><rect x="13" y="13" width="7" height="7" rx="1.6"/>',
    flag: '<path d="M6 21V4m0 1h11l-2.5 4L17 13H6"/>',
    crowd: '<circle cx="9" cy="8.5" r="3"/><path d="M3.5 19.5a5.5 5.5 0 0 1 11 0"/><circle cx="17" cy="9.5" r="2.3"/><path d="M15.8 14.3a4.5 4.5 0 0 1 4.9 4.7"/>',
    /* The replays switch: the restart arrow round a play mark. */
    replay: '<path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3"/><path d="M4.5 4.5v4h4"/><path d="m10.5 9.3 4.2 2.7-4.2 2.7z"/>',
    /* The camera row: a television camera on its stand. */
    camera: '<rect x="3" y="6.5" width="12" height="9" rx="2"/><path d="m15 9.5 5.5-3v9l-5.5-3"/><path d="M9 15.5v3m-3 1.5h6"/>',
    /* The vibration switch: a phone with a buzz either side of it. */
    haptics: '<rect x="8" y="3.5" width="8" height="17" rx="2"/><path d="M4.5 9v6M2 10.5v3M19.5 9v6M22 10.5v3"/>',
    ambience: '<path d="M3 9.5c1.5-1.6 3-1.6 4.5 0s3 1.6 4.5 0 3-1.6 4.5 0 3 1.6 4.5 0"/><path d="M3 14.5c1.5-1.6 3-1.6 4.5 0s3 1.6 4.5 0 3-1.6 4.5 0 3 1.6 4.5 0"/>',
  };
  return `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]}</svg>`;
};
/* Ships in `public/` rather than `src/assets/`, so it is a bare relative path
   for the same reason the kits are: the browser resolves it against the page,
   which is right under a GitHub Pages subdirectory and at a domain root alike. */
const fireball = 'fireball.webp';
/* The three plates the result card stands on. The loss is used twice: a man
   carried off and a man bowled twelve short are the same picture of the same
   over, and what separates them is the line above it, not the art. */
const resultPlates: Record<Result, string> = {
  WON: new URL('../assets/result-won.webp', import.meta.url).href,
  DRAWN: new URL('../assets/result-drawn.webp', import.meta.url).href,
  HURT: new URL('../assets/result-hurt.webp', import.meta.url).href,
  ALMOST: new URL('../assets/result-lost.webp', import.meta.url).href,
  LOST: new URL('../assets/result-lost.webp', import.meta.url).href,
};
/* What each card says, and the word it puts on the result line. */
const RESULT_SAID: Record<Result, { title: string; line: string; stamp: string }> = {
  WON: { title: 'You did the impossible!', line: 'That\u2019s a legendary knock from a tailender', stamp: 'MATCH WON' },
  DRAWN: { title: 'That\u2019s warrior instincts!', line: 'Survived the fiery attack and saved the match', stamp: 'MATCH DRAWN' },
  HURT: { title: 'Ouch! That hurts', line: 'That\u2019s too many blows on the body', stamp: 'MATCH LOST' },
  ALMOST: { title: 'You almost did it', line: 'Few balls more and it would\u2019ve been legendary', stamp: 'MATCH LOST' },
  LOST: { title: 'They got you', line: 'One wicket was all they needed', stamp: 'MATCH LOST' },
};
/* The band's two chevrons, pointing on: a pale tint of the mode's colour. */
const BAND_CHEVRONS = `<svg class="ec-chevrons" viewBox="0 0 166 144" aria-hidden="true"><path d="M0 0H46L104 72L46 144H0L58 72Z" opacity=".18"/><path d="M62 0H108L166 72L108 144H62L120 72Z" opacity=".32"/></svg>`;
/* The board widget is the way onto the board from the cover, so it is always
   there. What it quotes is not: a best of nought is a sentence about nobody, so
   until there is one it quotes the board's leader instead — and the board is
   fetched, so until that arrives it says only where it leads. */
const coverBoardOf = (best: number): CoverBoard => best > 0 ? { kind: 'best', runs: best, rank: null } : { kind: 'none' };
/** Which special stroke the ball on its way is for, when the meter is full to play it. */
export type Primed = 'CHARGE' | 'SWEEP' | 'SCOOP' | 'REVERSE' | null;
/** The call for each, over the meter and down the pitch. */
/**
 * What the Marathon's two banners say. The swing's line is the rule the swing
 * bowler bowls by, in a batter's words: from off stump it comes back in, from
 * leg it goes away. The express bowler's is the warning a dressing room would
 * give — and says nothing of the slower ball, which is meant to be a surprise.
 */
const BANNERS: Record<LevelBanner, { eyebrow: string; title: string; line: string }> = {
  swing: { eyebrow: 'CLOUD COVER', title: 'THE BALL HAS STARTED TO SWING', line: 'Off stump swings in. Leg stump swings away.' },
};

const CUES: Record<NonNullable<Primed>, string> = {
  CHARGE: 'CHARGE IT — SWIPE UP', SWEEP: 'SWEEP IT — SWIPE TO LEG',
  SCOOP: 'SCOOP IT — SWIPE DOWN-LEFT', REVERSE: 'REVERSE IT — SWIPE DOWN-RIGHT',
};
/**
 * The swipe guide: the eight directions a thumb can go, as faint spokes over
 * the pitch in front of the crease, shown only while there is a meter to spend
 * and a ball on its way. Which spokes light up is the ball's business — the
 * charge's three drives, the sweep's two leg-side swipes, a scoop's diagonal —
 * and the rest stay dim, so the guide says where the special strokes are
 * without shouting about the ordinary ones. Degrees clockwise from straight up.
 */
const SWIPE_SPOKES: readonly { dir: string; angle: number }[] = [
  { dir: 'STRAIGHT', angle: 0 }, { dir: 'COVER', angle: 45 }, { dir: 'CUT', angle: 90 }, { dir: 'REVERSE', angle: 135 },
  { dir: 'DEFEND', angle: 180 }, { dir: 'SCOOP', angle: 225 }, { dir: 'LEG', angle: 270 }, { dir: 'LONG_ON', angle: 315 },
];
/** Which spokes each special stroke is played off. */
const SPECIAL_SPOKES: Record<NonNullable<Primed>, readonly string[]> = {
  CHARGE: ['STRAIGHT', 'LONG_ON', 'COVER'], SWEEP: ['LEG', 'LONG_ON'], SCOOP: ['SCOOP'], REVERSE: ['REVERSE'],
};

/**
 * A picture that failed to load asks again, three times, further apart each
 * time and past whatever the browser kept of the failure. Inline pictures
 * cannot fail that way and are left alone.
 */
function retryImage(img: HTMLImageElement) {
  const src = img.getAttribute('src') ?? '';
  if (!src || src.startsWith('data:')) return;
  img.onerror = () => {
    const tries = Number(img.dataset.tries ?? 0);
    if (tries >= 3 || !img.isConnected) return;
    img.dataset.tries = String(tries + 1);
    const plain = (img.getAttribute('src') ?? src).replace(/[?&]retry=\d+$/, '');
    window.setTimeout(() => {
      if (img.isConnected) img.src = `${plain}${plain.includes('?') ? '&' : '?'}retry=${tries + 1}`;
    }, 700 * (tries + 1));
  };
}

function swipeGuide() {
  const from = 22, to = 84;
  const gradients: string[] = [], spokes: string[] = [];
  for (const { dir, angle } of SWIPE_SPOKES) {
    const a = angle * Math.PI / 180, sin = Math.sin(a), cos = -Math.cos(a);
    const x1 = (sin * from).toFixed(1), y1 = (cos * from).toFixed(1), x2 = (sin * to).toFixed(1), y2 = (cos * to).toFixed(1);
    // A streak: nothing at the hub, brightest a third of the way out, gone by
    // the tip — light leaving the thumb, not a pointer. Two colours per
    // spoke, cream and gold, and the class picks which shows.
    for (const [tone, colour] of [['plain', '#ffffff'], ['gold', '#ffc766']] as const)
      gradients.push(`<linearGradient id="sg-${tone}-${dir}" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">`
        + `<stop offset="0" stop-color="${colour}" stop-opacity="0"/><stop offset=".32" stop-color="${colour}" stop-opacity="1"/><stop offset="1" stop-color="${colour}" stop-opacity="0"/></linearGradient>`);
    const line = (cls: string, tone: string) => `<line class="${cls}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="url(#sg-${tone}-${dir})"/>`;
    spokes.push(`<g class="spoke" data-dir="${dir}">${line('glow plain', 'plain')}${line('core plain', 'plain')}${line('glow gold', 'gold')}${line('core gold', 'gold')}`
      + `<line class="run" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/></g>`);
  }
  return `<svg id="swipe-guide" class="swipe-guide" viewBox="-100 -100 200 200" aria-hidden="true"><defs>`
    + `<filter id="sg-blur" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="1.8"/></filter>${gradients.join('')}</defs>`
    + `<circle class="hub" r="2.6"/>${spokes.join('')}</svg>`;
}
/** The What's New film's own shape, 1080 by 1920. */
const FILM_ASPECT = 1080 / 1920;

/** What the restore sheet hands the game: a name, and a password or a key. */
export type RestoreEntry = { name: string; password: string; key?: undefined } | { name: string; key: string; password?: undefined };


/** How long the challenge banner on Choose a mode stands. */
const ALERT_MS = 6000;

export class HUD {
  readonly viewport: HTMLElement;
  /** The innings the card is showing, for whatever the share buttons draw. */
  private shared: CardFacts | null = null;
  /** The kit the picker is on, and what this browser last batted under. */
  private kit = 0;
  private claimed: { name: string; avatar: number } | null = null;
  /**
   * How this player's five kits are dealt: the order they are laid out in and
   * the one the form opens on. Dealt off their id, so it is the same every time
   * they see it and different from the next player's.
   */
  private deal = kitDeal(null);
  /**
   * What the strip's one key does. The strip has two states and they want
   * opposite things of the same key: an innings worth registering opens the form,
   * and an innings already beaten by the player's own row has nothing to register
   * and opens the board instead.
   */
  private offer: CardOffer = { kind: 'silent' };
  /** Whether the player is on the board already, which the submit key says. */
  private onBoard = false;
  private $ = (id: string) => document.getElementById(id)!;
  constructor(root: HTMLElement, best: number, cover: { player?: Player | null } = {}) {
    document.documentElement.classList.toggle('touch-device', matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 0);
    // The cover fills the screen — on a desktop too, where the screen is the
    // phone-shaped column — so the scoreboard, the meter, the field labels and
    // the button row all wait until there is an innings to describe.
    document.body.classList.add('start-screen');
    // Around now on Rival Matches follows the live list as it moves.
    onLive(() => { this.drawAround(); this.drawAroundSheet(); });
    // Everything lives inside the field itself: the ground is the whole screen,
    // and every control the game needs sits on top of it.
    root.innerHTML = `
      <div id="viewport" class="stage">
        <div class="ko-edge" aria-hidden="true"></div>
        <div class="ko-fh-edge" aria-hidden="true"></div>
        ${knockoutBarMarkup()}
        ${heldPanelMarkup()}
        <div class="hud-top">
          <div class="hud-actions">
            <button id="sound" class="hud-button" aria-label="Sound on. Turn the music off" title="Sound (M)">${icon('sound')}</button>
            <span id="sound-note" class="sound-note" role="status"></span>
            <!--
              The row used to carry six, which over the top of the ground read
              as a menu bar rather than a game. Three of them were ways to a
              screen reachable from the cover or the innings card — the
              instructions, a share, fullscreen — and those are gone.

              The board and the pause stay, but only while a ball is actually
              being bowled: they are the two things a player wants *mid*-over
              and the two that have no other door on a phone, where there is no
              Escape key. The is-playing class is what decides, in styles.css.

              The three retired keys are hidden rather than deleted, because
              the game drives them by id from a dozen places and a hidden key
              answers a click exactly the way a visible one does.
            -->
            <button id="board" class="hud-button is-playing" aria-label="Top 50 board" title="Top 50 (B)">${icon('trophy')}</button>
            <button id="pause" class="hud-button is-playing" aria-label="Pause innings" title="Pause (Esc)" disabled>${icon('pause')}</button>
            <button id="help" class="hud-button is-retired" aria-label="How to play" title="How to play" tabindex="-1" aria-hidden="true">${icon('help')}</button>
            <button id="share" class="hud-button is-retired" aria-label="Share game" title="Share game" tabindex="-1" aria-hidden="true">${icon('share')}</button>
            <button id="fullscreen" class="hud-button is-retired" aria-label="Enter fullscreen" title="Fullscreen" tabindex="-1" aria-hidden="true">${icon('expand')}</button>
          </div>
        </div>
        <div class="score-stack">
        <!--
          One bar: the score across the top, the meter along its foot, and in a
          Test match the situation in the score's place. See styles.css.
        -->
        <div class="score-bug">
        <div id="scoreboard" class="scoreboard" role="group" aria-label="Scoreboard">
          <span class="bug-tag" aria-hidden="true">HITMAN<br>OVAL</span>
          <span class="bug-total" id="total" role="img"><span id="runs"></span><span class="bug-slash">/</span><span class="bug-wkts" id="wickets"></span></span>
          <span class="bug-cell" id="overs-cell"><b id="overs"></b><i id="overs-label">OVERS</i></span>
          <span class="bug-cell bug-last-cell"><b id="last" class="bug-last" role="img"></b><i>LAST</i></span>
          <span class="bug-cell ko-cell" id="ko-cell" aria-live="polite" hidden><b id="ko-place"></b><i id="ko-line"></i></span>
        </div>
        <span class="ko-over" id="ko-over" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></span>
        <div id="survive-card" class="survive-card hidden" role="group" aria-label="Match situation">
          <span class="sc-cell sc-main"><b id="sc-score" aria-live="polite"></b><span class="sc-label">TARGET <em id="sc-target"></em></span></span>
          <span class="sc-cell"><b id="sc-need"></b><span class="sc-label">TO WIN</span></span>
          <span class="sc-cell"><b id="sc-balls"></b><span class="sc-label">BALLS<span class="sc-wide"> LEFT</span></span></span>
        </div>
        <div class="meters">
        <div id="confidence" class="confidence" role="meter" aria-label="Confidence" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
          <span class="confidence-inner">
            <span class="confidence-head">
              <span class="meter-icon" aria-hidden="true">${icon('hurt')}</span>
              <span class="confidence-label" id="confidence-label">CONFIDENCE</span>
              <span class="injury-cap" id="injury-cap" hidden></span>
            </span>
            <span class="confidence-track"><i id="confidence-fill"></i></span>
          </span>
        </div>
        <div id="settle" class="confidence settle-meter hidden" role="meter" aria-label="Focus" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
          <span class="confidence-inner">
            <span class="confidence-head">
              <span class="meter-icon" aria-hidden="true"><span class="icon-settling">${icon('settling')}</span><span class="icon-flame">${icon('flame')}</span></span>
              <span class="confidence-label" id="settle-label">FOCUS</span>
              <span class="injury-cap settle-cap" id="settle-cap"></span>
            </span>
            <span class="confidence-track"><i id="settle-fill"></i></span>
          </span>
        </div>
        </div>
        </div>
        <div id="nearing" class="nearing hidden" role="status" aria-live="polite"></div>
          <div id="chase-chip" class="chase-chip-slot hidden"></div>
          <div id="week-chip" class="week-chip-slot hidden"></div>
        </div>
        <div id="hit-burst" class="hit-burst" aria-hidden="true"><em id="hit-where"></em></div>
        <div id="result" class="result hidden" aria-live="polite"><strong id="result-text"></strong><span id="timing"></span></div>
        ${swipeGuide()}
        <div id="phase-label" class="phase-label hidden">TAKE YOUR GUARD</div>
        <div id="marathon-intro" class="mi-overlay hidden" role="dialog" aria-modal="true" aria-labelledby="mi-title"><svg id="mi-scrim" class="mi-scrim" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="mi-scrim-fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#05070a" stop-opacity=".72"/><stop offset=".55" stop-color="#05070a" stop-opacity=".6"/><stop offset="1" stop-color="#05070a" stop-opacity=".9"/></linearGradient></defs><path id="mi-scrim-path" fill="url(#mi-scrim-fill)" fill-rule="evenodd"/></svg><span id="mi-spot" class="mi-spot hidden" aria-hidden="true"></span><span id="mi-tag" class="mi-tag hidden" aria-hidden="true"></span><div id="mi-stage" class="mi-stage" aria-hidden="true"></div><div id="mi-card" class="mi-card"><div id="mi-words" class="mi-words"></div><div id="mi-keys" class="mi-keys"></div></div></div>
        <div id="level-banner" class="level-banner hidden" role="status" aria-live="polite"><span class="lb-eyebrow" id="lb-eyebrow"></span><strong id="lb-title"></strong><span class="lb-line" id="lb-line"></span></div>
        <div id="coach" class="coach hidden">
          <span class="coach-step" id="coach-step">BALL 1 OF 3</span>
          <p id="coach-brief">Drive it straight back past the bowler.</p>
          <div class="coach-cue" id="coach-cue">
            <svg viewBox="0 0 120 120" class="cue-track" aria-hidden="true"><path d="M60 102V30"/><path d="M40 50 60 30l20 20"/></svg>
            <span class="cue-dot"></span>
          </div>
          <span class="coach-how" id="coach-how">Swipe up</span>
          <button id="skip-tutorial" class="ghost-button">SKIP TO INNINGS</button>
        </div>
        <div id="tutorial-done" class="modal-overlay hidden" role="dialog" aria-modal="true" aria-labelledby="tutorial-done-title"><div class="panel"><span class="challenge-tag">TUTORIAL COMPLETE</span><h2 id="tutorial-done-title">Middle it every time.</h2><p>Straight, leg side, square cut. Read the line, swing as the ball reaches your bat, and the timing does the rest.</p><button id="tutorial-play" class="primary-button">START INNINGS ${icon('arrow')}</button></div></div>
        <div id="speed-gun" class="speed-gun" aria-hidden="true"><b id="speed"></b><i>KM/H</i></div><div class="arena-bottom"><span><span id="side-left">LEG SIDE</span> <span class="direction-line"></span></span><span><span class="direction-line"></span> <span id="side-right">OFF SIDE</span></span></div>
${coverMarkup({ player: cover.player ?? null, board: coverBoardOf(best) })}
        <div id="board-overlay" class="modal-overlay hidden" role="dialog" aria-modal="true" aria-labelledby="board-title"></div>
        <div id="stats-overlay" class="modal-overlay stats-overlay hidden" role="dialog" aria-modal="true" aria-label="Your career card"></div>
        <div id="whatsnew-overlay" class="modal-overlay whatsnew-overlay hidden" role="dialog" aria-modal="true" aria-label="What's new"></div>
        <div id="profile-overlay" class="hidden"></div>
        <div id="key-overlay" class="hidden"></div>
        <div id="restore-overlay" class="hidden"></div>
        <div id="password-overlay" class="hidden"></div>
        <div id="pause-overlay" class="modal-overlay pause-screen hidden" role="dialog" aria-modal="true" aria-labelledby="pause-title">
          <!--
            One card the height of the screen at most: PAUSED, the game and
            the score with the sound key at the top, the settings in the
            middle, which scrolls when the screen is short, and the keys
            pinned at the foot under the thumb, RESUME over RESTART and
            CHANGE MODE (the claude.ai design canvas "Pause Sheet Layouts",
            D2). It covers the score bar, so the sound key is on the card.
          -->
          <div id="pause-sheet" class="pause-sheet" data-tone="blast">
            <div class="pause-head">
              <div class="pause-head-say">
                <h2 id="pause-title" class="pause-title">PAUSED</h2>
                <p class="pause-line"><span id="pause-mode" class="pause-mode">The Blast</span><span id="pause-state" class="pause-state"></span></p>
              </div>
              <button id="pause-sound" class="pause-sound" type="button" aria-label="Sound">${icon('sound')}</button>
            </div>
            <div class="pause-body">
              <div id="pause-week" class="pause-week hidden"></div>
              <p class="pause-label" id="pause-settings">Sound &amp; feel</p>
              <div class="pause-tiles" role="group" aria-labelledby="pause-settings">
                <button id="crowd-switch" class="pause-tile" type="button" role="switch" aria-checked="true" title="Cheers and groans">${icon('crowd')}<b>Crowd</b><span class="pause-switch" aria-hidden="true"></span></button>
                <button id="ambience-switch" class="pause-tile" type="button" role="switch" aria-checked="true" title="The stadium in the background">${icon('ambience')}<b>Ambience</b><span class="pause-switch" aria-hidden="true"></span></button>
                <button id="replay-switch" class="pause-tile" type="button" role="switch" aria-checked="true" title="Your best strokes, played again">${icon('replay')}<b>Replays</b><span class="pause-switch" aria-hidden="true"></span></button>
                <button id="haptics-switch" class="pause-tile" type="button" role="switch" aria-checked="true" title="A buzz when the bat meets the ball">${icon('haptics')}<b>Vibration</b><span class="pause-switch" aria-hidden="true"></span></button>
              </div>
              <div id="lights-row" class="pause-tile is-wide hidden">
                <span class="pause-row-icon is-lights">${icon('moon')}</span>
                <b id="lights-label">Lights</b>
                <div id="lights-toggle" class="lights-toggle" role="radiogroup" aria-labelledby="lights-label"><button id="lights-day" class="lights-option" type="button" role="radio" aria-checked="false">${icon('sun')}<span>Day</span></button><button id="lights-night" class="lights-option" type="button" role="radio" aria-checked="true">${icon('moon')}<span>Night</span></button></div>
              </div>
              <p id="pause-sound-note" class="pause-note hidden">All sound is off. The speaker key at the top turns it back on.</p>
              <p class="pause-label" id="camera-label">Camera</p>
              <!-- As many cameras as there are: three fill the row, more scroll sideways. -->
              <div id="camera-row" class="camera-picks" role="radiogroup" aria-labelledby="camera-label">${CAMERAS.map(c => `<button id="camera-${c.id}" class="camera-pick" type="button" role="radio" aria-checked="${c.id === 'classic'}"><img src="${CAMERA_PICTURES[c.id]}" alt="" loading="lazy" decoding="async"><span>${c.name}</span></button>`).join('')}</div>
              <p class="pause-counts">Only finished innings count toward your career.</p>
              <button id="feedback-pause" class="ghost-link hidden" type="button">Tell me what you think</button>
              <span class="start-hint keyboard-only"><kbd>Esc</kbd> to resume · <kbd>R</kbd> to restart</span>
              <p class="pause-credit">Crowd sounds by <a href="https://gregor-quendel.itch.io/free-crowd-cheering-sounds" target="_blank" rel="noopener">Gregor Quendel</a>, <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a></p>
            </div>
            <div class="pause-dock">
              <button id="resume" class="k-cta k-cta--primary is-wide pause-resume" type="button"><span class="k-cta-face"><span>RESUME INNINGS</span></span></button>
              <div class="pause-keys">
                <button id="restart" class="k-cta k-cta--secondary pause-key" type="button"><span class="k-cta-face"><span>RESTART</span></span></button>
                <button id="change-mode" class="k-cta k-cta--secondary pause-key" type="button"><span class="k-cta-face"><span>CHANGE MODE</span></span></button>
              </div>
              <button id="declare" class="pause-key pause-declare hidden" type="button" aria-describedby="declare-line"><span class="pause-declare-name">${icon('flag')}<span>Declare the innings</span></span><small id="declare-line" class="pause-declare-line hidden">Ends the innings here and keeps your score</small></button>
            </div>
          </div>
        </div>
        <div id="end" class="modal-overlay ec-screen hidden" role="dialog" aria-modal="true" aria-labelledby="end-title">
          <span class="ec-bloom" aria-hidden="true"></span>
          <div class="scorecard ec-content">
            <section class="ec-hero">
              <div class="k-pit ec-pit">
                <span id="end-mode" class="k-pit-mode">THE BLAST</span>
                <span id="end-label" class="k-pit-label">5 OVERS</span>
                <button id="end-sound" class="k-pit-sound" type="button" aria-label="Sound">${kitIcon('volume')}</button>
              </div>
              <div class="ec-band">
                ${BAND_CHEVRONS}
                <div class="ec-score">
                  <h2 id="end-title" class="ec-word">Innings complete</h2>
                  <p class="card-runs ec-total" id="final-score" role="img"></p>
                </div>
                <p class="card-overs ec-overs"><span id="final-overs"></span><small>OVERS</small></p>
              </div>
              <div class="ec-body">
                <div class="card-balls ec-chart" id="final-balls" aria-hidden="true"></div>
                <div id="mcard-worm" class="mcard-worm"></div>
                <p id="end-message" class="card-line"></p>
                <dl class="card-stats ec-stats">
                  <div><dd id="final-fours"></dd><dt>Fours</dt></div>
                  <div><dd id="final-sixes"></dd><dt>Sixes</dt></div>
                  <div><dd id="final-rate"></dd><dt>Strike rate</dt></div>
                  <div class="ec-wickets"><dd id="final-wickets"></dd><dt>Wickets</dt></div>
                </dl>
              </div>
            </section>
            <div id="mcard-score" class="mcard-score"></div>
            <div id="chase-strip" class="chase-strip-slot hidden"></div>
            <div id="week-end" class="week-end-slot hidden"></div>
            <div id="card-password" class="card-password hidden"></div>
            <section class="ec-player">
              <div id="card-hero" class="card-hero hidden"></div>
              <div id="card-board" class="card-board hidden">
                <div class="ec-rank">
                  <span id="card-board-face" class="ec-face"></span>
                  <div class="k-rank-text">
                    <div class="k-rank-who k-t-overline"><span id="card-board-who"></span><span id="card-board-first" class="k-rank-first k-t-tag hidden">First innings</span></div>
                    <p class="card-board-head k-rank-line k-t-lead" id="card-board-head"></p>
                    <p id="card-board-sub" class="k-rank-best k-t-small hidden"></p>
                    <p id="card-board-passed" class="k-rank-passed hidden"></p>
                    <div id="card-peek"></div>
                  </div>
                </div>
                <div id="card-around" class="card-around hidden"></div>
                <p id="claim-why" class="claim-why">Registering is also how your career survives a new phone.</p>
                <form id="card-claim" class="card-claim hidden">
                  <div id="claim-picker"></div>
                  <label class="claim-field"><span>Name</span><input id="claim-name" name="name" type="text" maxlength="14" autocomplete="nickname" enterkeyhint="done" placeholder="Up to 14 characters" required></label>
                  <p id="claim-error" class="claim-error hidden" role="alert"></p>
                  <p id="claim-back" class="claim-back hidden"></p>
                  <button id="claim-send" type="submit" class="key-button claim-key">PUT ME ON THE BOARD</button>
                  <button id="claim-cancel" type="button" class="ghost-link">Not now</button>
                </form>
              </div>
              <div class="k-actions ec-doors">
                <button id="claim" class="k-action is-board claim-key" type="button">REGISTER SCORE ON LEADERBOARD</button>
                <button id="card-career" class="k-action is-career career-widget hidden" type="button">
                  ${kitIcon('user')}<span class="career-words">My profile</span>${kitIcon('chevron-right', 'is-chevron')}
                  <span id="career-kit" class="career-kit hidden"></span>
                </button>
              </div>
            </section>
            <div id="card-key" class="card-key hidden"></div>
            <button id="feedback-card" class="ghost-link ec-feedback hidden" type="button">Tell me what you think</button>
            <span class="start-hint keyboard-only">Press <kbd>R</kbd> to play again</span>
          </div>
          <div class="card-keys ec-keys">
              ${cta({ kind: 'mode', label: 'MODE', id: 'card-change' })}
              ${cta({ kind: 'mode', label: 'MODE', id: 'mcard-modes' })}
              ${cta({ kind: 'primary', label: 'PLAY AGAIN', id: 'again', moving: true })}
              ${cta({ kind: 'mode', label: 'MODE', id: 'card-modes' })}
              <button id="card-result" class="key-button card-match-key" type="button">BACK TO RESULT</button>
              ${cta({ kind: 'challenge', label: 'Challenge a friend with this innings', id: 'challenge-set' })}
              ${cta({ kind: 'share', label: 'Share on WhatsApp', id: 'mcard-share' })}
            </div>
        </div>
${modeSelectMarkup()}
${knockoutHomeMarkup()}
${knockoutRulesMarkup()}
        <div id="challenge-room" class="modal-overlay room-screen hidden" role="dialog" aria-modal="true" aria-labelledby="room-title">
          <div class="room-sheet">
            <div class="mode-top room-top">
              <button id="room-back" class="k-icon-button" aria-label="Back" title="Back">${kitIcon('arrow-left')}</button>
              <h2 id="room-title" class="mode-heading">Match Room</h2>
              <button id="room-card" class="room-card-link hidden" type="button">Scorecard</button>
            </div>
            <div class="room-stage">
              <div id="room-hero" class="room-hero hidden" aria-hidden="true"><div id="room-anim" class="room-anim"></div><span id="room-hero-kit" class="room-hero-kit"></span></div>
              <span id="room-tag" class="challenge-tag hidden"></span>
              <h3 id="room-lead" class="room-lead"></h3>
              <p id="room-sub" class="room-sub"></p>
              <div id="room-players" class="room-grid"></div>
              <div id="room-scoreline" class="room-results hidden"></div>
              <p id="room-note" class="room-note"></p>
              <div id="room-week" class="week-end-slot is-room hidden"></div>
            </div>
            <div id="room-keys" class="room-keys"></div>
          </div>
        </div>
        <div id="challenge-share" class="modal-overlay sheet-overlay hidden" role="dialog" aria-modal="true" aria-labelledby="challenge-share-title">
          <div class="rival-sheet rv-sheet is-invite">
            <i class="rv-grab" aria-hidden="true"></i>
            <h2 id="challenge-share-title" class="rv-sheet-title">CHALLENGE A FRIEND</h2>
            <ol class="rival-steps rv-steps">
              <li><b>Share the link</b><small>Send it in any chat.</small></li>
              <li><b>Bat now or later</b><small>You'll see their runs on every ball once both have batted.</small></li>
              <li><b>Most runs wins</b><small>Tied? Most sixes, then most fours.</small></li>
            </ol>
            <div class="rv-link"><span id="challenge-link" class="rv-link-text"></span><button id="challenge-copy" class="rv-copy" type="button">Copy</button></div>
            <div class="rival-sheet-keys">
              <button id="challenge-more" class="k-cta k-cta--share-wide is-wide" type="button"><span class="k-cta-face">${kitIcon('share')}<span>SHARE THE LINK</span></span></button>
            </div>
            <p id="challenge-preview" class="rival-sheet-copied" aria-live="polite"></p>
            <button id="challenge-share-done" class="ks-close rv-close" type="button" aria-label="Close">${kitIcon('close')}</button>
          </div>
        </div>
        <div id="challenge-join" class="modal-overlay sheet-overlay hidden" role="dialog" aria-modal="true" aria-labelledby="challenge-join-title">
          <div class="rival-sheet is-received"><img class="rival-sheet-ball" src="${fireball}" alt="" decoding="async" />
            <span id="challenge-from-kit" class="rival-sheet-kit hidden"></span>
            <h2 id="challenge-join-title" class="rival-sheet-title is-centred"><b id="challenge-from-name"></b><span id="challenge-join-verb">challenged you</span></h2>
            <p id="challenge-join-copy" class="rival-sheet-sub"></p>
            <p id="challenge-as" class="challenge-as hidden"><span id="challenge-as-kit" class="board-kit"></span><span class="challenge-as-who">Batting as <b id="challenge-as-name"></b></span><button id="challenge-rename" type="button" class="ghost-link">Not you?</button></p>
            <label id="challenge-name-field" class="rival-field hidden"><span>YOUR NAME</span><input id="challenge-name" name="challenge-name" type="text" maxlength="14" autocomplete="nickname" enterkeyhint="go" placeholder=""></label>
            <p id="challenge-join-error" class="claim-error hidden" role="alert"></p>
            <div class="rival-sheet-keys">
              <button id="challenge-bat" class="k-cta k-cta--primary is-wide" type="button"><span class="k-cta-face"><span>LET'S GO</span></span></button>
              <button id="challenge-solo" class="ghost-link rv-decline" type="button">Decline and accept defeat</button>
            </div>
          </div>
        </div>
        <div id="challenge-list" class="modal-overlay room-screen hidden" role="dialog" aria-modal="true" aria-labelledby="challenge-list-title">
          <div class="room-sheet">
            <div class="mode-top room-top">
              <button id="challenge-list-done" class="k-icon-button" type="button" aria-label="Back" title="Back">${kitIcon('arrow-left')}</button>
              <h2 id="challenge-list-title" class="mode-heading">Rival Matches</h2>
              <button id="challenge-list-ranking" class="k-icon-button rival-rank-key" type="button" aria-label="Rivals ranking" title="Rivals ranking">${kitIcon('trophy')}</button>
            </div>
            <div id="challenge-sections" class="rival-sections"></div>
            <p id="challenge-list-copy" class="room-note"></p>
            <div class="room-keys"><button id="challenge-list-new" class="k-cta k-cta--primary is-wide" type="button"><span class="k-cta-face"><span>START A NEW MATCH</span></span></button></div>
          </div>
        </div>
        <div id="rivals-ranking" class="modal-overlay sheet-overlay hidden" role="dialog" aria-modal="true" aria-labelledby="rivals-ranking-title">
          <div id="rivals-ranking-sheet" class="ranking-sheet"></div>
        </div>
        <div id="notices" class="modal-overlay nt-overlay hidden" role="dialog" aria-modal="true" aria-labelledby="notices-title"></div>
        <div id="rivals-around" class="modal-overlay sheet-overlay hidden" role="dialog" aria-modal="true" aria-labelledby="around-title">
          <div id="rivals-around-sheet" class="ranking-sheet ar-sheet"></div>
        </div>
        <div id="challenge-rivalry" class="modal-overlay sheet-overlay hidden" role="dialog" aria-modal="true" aria-labelledby="rivalry-tally">
          <div class="rival-sheet rv-sheet is-h2h">
            <i class="rv-grab" aria-hidden="true"></i>
            <div class="rv-h2h-head">
              <span id="rivalry-me" class="rv-h2h-face is-you"></span>
              <div class="rv-h2h-mid"><h2 id="rivalry-tally" class="rv-tally"></h2><p id="rivalry-who" class="rv-count"></p></div>
              <span id="rivalry-them" class="rv-h2h-face is-them"></span>
            </div>
            <p id="rivalry-sub" class="rival-sheet-sub rv-say"></p>
            <div id="rivalry-form" class="rivalry-form" aria-label="Last five"></div>
            <dl id="rivalry-facts" class="rivalry-facts rv-facts"></dl>
            <div class="rival-sheet-keys">
              <button id="rivalry-again" class="k-cta k-cta--primary is-wide" type="button"><span class="k-cta-face"><span>CHALLENGE AGAIN</span></span></button>
            </div>
            <button id="rivalry-back" class="ks-close rv-close" type="button" aria-label="Close">${kitIcon('close')}</button>
          </div>
        </div>
        <div id="challenge-offline" class="modal-overlay sheet-overlay hidden" role="dialog" aria-modal="true" aria-labelledby="challenge-offline-title">
          <div class="rival-sheet rv-offline">
            <span class="rv-offline-icon" aria-hidden="true">${WIFI_OFF}</span>
            <h2 id="challenge-offline-title" class="rv-sheet-title">CAN\u2019T REACH THE MATCH</h2>
            <p id="challenge-offline-copy" class="rival-sheet-sub">No signal. The match is saved; try again when you\u2019re back online, or bat solo meanwhile.</p>
            <div class="rival-sheet-keys rv-offline-keys">
              <button id="challenge-offline-solo" class="k-cta k-cta--secondary" type="button"><span class="k-cta-face"><span>BAT SOLO</span></span></button>
              <button id="challenge-offline-retry" class="k-cta k-cta--primary" type="button"><span class="k-cta-face"><span>TRY AGAIN</span></span></button>
            </div>
          </div>
        </div>
        <div id="end-survive" class="modal-overlay ec-screen is-survive hidden" role="dialog" aria-modal="true" aria-labelledby="survive-title">
          <span class="ec-bloom" aria-hidden="true"></span>
          <div class="ec-content">
            <section class="ec-hero">
              <div class="k-pit ec-pit">
                <span class="k-pit-mode">SURVIVAL</span>
                <span id="survive-stamp" class="k-pit-label ec-stamp"></span>
                <button id="survive-sound" class="k-pit-sound" type="button" aria-label="Sound">${kitIcon('volume')}</button>
              </div>
              <div class="ec-photo">
                <img id="survive-plate" class="ec-photo-art" src="" alt="" decoding="async" />
                <div class="ec-chips"><span id="survive-score" class="ec-chip is-score" role="img"></span><span id="survive-overs" class="ec-chip is-info"></span></div>
                <h2 id="survive-title" class="ec-headline"></h2>
                <p id="survive-message" class="ec-subline"></p>
              </div>
              <dl class="ec-innings">
                <div><dd id="survive-runs"></dd><dt>Runs</dt></div>
                <div><dd id="survive-blows"></dd><dt>Blows taken</dt></div>
                <div class="ec-injury"><dd id="survive-ring"></dd><dt id="survive-health"></dt></div>
              </dl>
            </section>
            <div id="survive-strip" class="survive-strip"></div>
            <span class="start-hint keyboard-only">Press <kbd>R</kbd> to bat again</span>
          </div>
            <div class="ec-keys">
              ${cta({ kind: 'mode', label: 'MODE', id: 'survive-modes' })}
              ${cta({ kind: 'primary', label: 'PLAY AGAIN', id: 'survive-again', moving: true })}
              ${cta({ kind: 'share', label: 'Share on WhatsApp', id: 'survive-share' })}
            </div>
        </div>
        <div id="ghost-flash" class="ghost-flash hidden" role="status" aria-live="polite"></div>
        <div id="hurt-note" class="hurt-note hidden" role="alertdialog" aria-labelledby="hurt-note-title">
          <div class="hurt-note-card">
            <div class="hurt-note-head">
              <span id="hurt-note-ring" class="hurt-note-ring" aria-hidden="true"></span>
              <span class="hurt-note-say"><b class="hurt-note-eyebrow">PHYSIO ON</b><small id="hurt-note-injury">One more blow retires you</small></span>
            </div>
            <h2 id="hurt-note-title">BATSMAN CRITICALLY INJURED</h2>
            <p class="hurt-note-line">Block and the ball keeps hitting you. Play at it and you risk the edge. There's no safe option left &mdash; pick which way you'd rather go out.</p>
            <button id="hurt-note-done" class="k-cta k-cta--primary is-wide" type="button"><span class="k-cta-face"><span>BAT ON</span></span></button>
          </div>
        </div>
        <div id="share-status" class="share-status hidden" role="status"></div>
        <pre id="debug" class="debug hidden"></pre>
      </div>
      <dialog id="help-dialog"><button class="close-help hud-button" aria-label="Close instructions">×</button><p class="eyebrow">WELCOME TO HITMAN OVAL</p><h2>Make every ball count.</h2><p>Face 30 balls, with three wickets to spare. Read the ball's position as it approaches the crease and press a shot key just as it reaches your bat.</p><div class="touch-only"><p>Swipe directly on the field when the ball reaches your bat. A short, decisive swipe is enough.</p><ul><li>← Left: leg-side shot</li><li>↖ Up-left: long-on drive</li><li>↑ Up: straight drive</li><li>↗ Up-right: cover drive</li><li>→ Right: square cut, behind point</li><li>↓ Down: forward defensive</li><li>↙ Down-left: the scoop, over the keeper (meter full)</li><li>↘ Down-right: the reverse scoop, over the slips (meter full)</li></ul><p>One swipe per ball. A tap plays no shot. The same timing and wicket rules apply.</p></div><ul class="keyboard-only"><li><kbd>A</kbd> plays left to leg; <kbd>D</kbd> cuts it square off the back foot.</li><li><kbd>W</kbd> drives straight back toward the bowler.</li><li>Press <kbd>A</kbd> + <kbd>W</kbd> or <kbd>W</kbd> + <kbd>D</kbd> within 100 ms for a diagonal drive.</li><li><kbd>S</kbd> blocks it: bat down, no runs, and nothing can be caught off it. With the meter full, <kbd>S</kbd> + <kbd>A</kbd> scoops it over the keeper and <kbd>S</kbd> + <kbd>D</kbd> reverse-scoops it over the slips.</li><li>The arrow keys play the same shots: <kbd>←</kbd> <kbd>↑</kbd> <kbd>→</kbd> <kbd>↓</kbd>, and pair up the same way.</li><li>One swing per ball. Wait for the ball to come to you.</li><li>Perfect timing can score four or six. Mistimed contact can be caught; missing the stumps' line can mean Bowled or LBW.</li></ul><p class="help-note"><b>The square cut.</b> Swipe out to the off (or press <kbd>D</kbd>) and he rocks onto the back foot and cuts square of the wicket, behind point. It wants width: the further outside off the ball is, the better it plays, and there is nothing in it against a ball at the stumps. It is also the one stroke that answers a bouncer outside off — the ball sits up with room to free the arms at it. Middled, it goes behind point for six or four. Anything else feathers the edge through to the keeper, and a bouncer outside off is exactly where that happens.</p><p class="help-note"><b>Defending.</b> Swipe down (or press <kbd>S</kbd>) and the batter blocks it: the ball dies at his feet for a dot, and a dead bat cannot be caught. Leave it too late, though, and the ball goes past — on the stumps, that bowls you. Blocking costs your confidence nothing, but go three balls without scoring and you will hear about it from the field.</p><p class="help-note"><b>The confidence meter.</b> Boundaries, twos and threes fill it; a ball that beats the bat drains it, a single or a block leaves it where it stands, and a wicket empties it. Full, it pulses — and when a ball you can walk at is coming, the whole field lights up gold from the bowler's run-up. Drive that one — straight, or either diagonal — and time it well, and you charge down the pitch and hit it out of the ground. Miss it and the call tells you which half you got wrong, with the meter still charged.</p><p class="help-note"><b>The scoops.</b> With the meter full, swipe down and to the left (or press <kbd>S</kbd> + <kbd>A</kbd>) at a ball on middle or leg and he crouches, gets the face under it and ramps it over the keeper's shoulder; swipe down and to the right (<kbd>S</kbd> + <kbd>D</kbd>) at one on or outside off and he kneels and reverses it over the slips. Timed perfectly it is six, a shade under is four, held back is ones and twos. Poor timing is a top edge to the keeper, and a ball missed altogether has only your pads between it and the stumps. Neither works on a bouncer, and playing one at the wrong line is playing at air. Either way the meter is spent.</p><p class="help-note">Play with swipes on a phone, or A, W, D, S — or the arrow keys — on a keyboard. Use Pause to take a break or restart.</p><button id="help-done" class="primary-button">GOT IT ${icon('arrow')}</button></dialog>`;
    this.viewport = this.$('viewport'); this.score(new ScoreManager());
    this.wireRail();
    this.super10Spark = new Super10Spark(this.$('mode-super10'));
    if (!document.fullscreenEnabled) this.$('fullscreen').classList.add('hidden');
    this.$('card-career').addEventListener('click', () => this.onStatsOpen?.());
    const dialog = this.$('help-dialog') as HTMLDialogElement;
    this.$('help-done').onclick = () => dialog.close();
    dialog.querySelector<HTMLButtonElement>('.close-help')!.onclick = () => dialog.close();
  }
  on(id: string, fn: () => void) { this.$(id).addEventListener('click', fn); }
  help() { (this.$('help-dialog') as HTMLDialogElement).showModal(); }
  get helpOpen() { return (this.$('help-dialog') as HTMLDialogElement).open; }
  /**
   * The board, drawn whole every time it is opened. Fifty rows is a few
   * thousand nodes and it is opened between innings rather than during one, so
   * there is nothing to be gained by keeping them around and patching them:
   * a fresh sheet is always the rows it was handed.
   */
  board(view: BoardView) {
    this.drawBoard('classic', 'best', ctx => blastBody(view.rows, view.youId ?? null, view.yours ?? null, ctx, view.atMs), view.state ?? 'ready', !!view.actions);
  }

  /** The Test board: the same screen, its rows read for a result and a margin. */
  surviveBoard(view: SurviveBoardView) {
    this.drawBoard('survive', 'best', ctx => surviveBody(view.rows, view.youId ?? null, view.yours ?? null, ctx, view.atMs), view.state ?? 'ready', !!view.actions);
  }

  /** Super10's board: the best team totals, each with its wickets and sixes. */
  super10Board(view: { rows: readonly Super10Row[]; youId?: string | null; yours?: Super10Innings | null; atMs?: number; state?: BoardState; actions?: boolean }) {
    this.drawBoard('super10', 'best', ctx => super10Body(view.rows, view.youId ?? null, view.yours ?? null, ctx, view.atMs), view.state ?? 'ready', !!view.actions);
  }

  /** Super10's Batters: the best innings by one of the five. */
  super10SoloBoard(view: { rows: readonly SoloRow[]; youId?: string | null; yours?: SoloInnings | null; atMs?: number; state?: BoardState; actions?: boolean }) {
    this.drawBoard('super10', 'solo', ctx => super10SoloBody(view.rows, view.youId ?? null, view.yours ?? null, ctx, view.atMs), view.state ?? 'ready', !!view.actions);
  }

  /** A career board: one big figure a row, and the rest under the name. */
  careerBoard(view: CareerBoardView & { actions?: boolean }) {
    this.drawBoard(view.mode, view.board.key, ctx => careerBody(view.board, view.rows, view.youId ?? null, ctx, view.size), view.state ?? 'ready', !!view.actions);
  }

  /** A menu or sheet laid over a board's screen, put away by its scrim or Escape. */
  private boardPopup(shell: HTMLElement, markup: string, pill: HTMLElement | null) {
    shell.querySelector('.lb-pop')?.remove();
    const layer = document.createElement('div');
    layer.className = 'lb-pop';
    layer.innerHTML = markup;
    shell.append(layer);
    pill?.setAttribute('aria-expanded', 'true');
    pill?.classList.add('is-open');
    // Escape puts the menu away and not the board, wherever the focus is:
    // caught on the way down, before the game's own keys hear it.
    const escape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.stopPropagation();
      event.preventDefault();
      shut();
    };
    const shut = () => {
      document.removeEventListener('keydown', escape, true);
      layer.remove();
      pill?.setAttribute('aria-expanded', 'false');
      pill?.classList.remove('is-open');
      pill?.focus({ preventScroll: true });
    };
    document.addEventListener('keydown', escape, true);
    layer.querySelector<HTMLElement>('[data-close]')!.onclick = shut;
    (layer.querySelector<HTMLElement>('.is-on') ?? layer.querySelector<HTMLElement>('button') ?? layer.querySelector<HTMLElement>('[tabindex]'))?.focus({ preventScroll: true });
    return { layer, shut };
  }

  /** The Weekly Slogger Leaderboard's keys: a week's tab, PLAY, CLAIM A NAME, and the player's own week. */
  onWeekTab: ((ago: WeekAgo) => void) | null = null;
  onWeekPlay: (() => void) | null = null;
  onWeekClaim: (() => void) | null = null;
  onWeekYours: (() => YourWeekView | null) | null = null;
  /** Which week is on screen, while the board's overlay holds the weekly board. */
  private weekShown: WeekAgo | null = null;
  get weekOpen() { return this.weekShown !== null && this.boardOpen; }

  /**
   * The Weekly Slogger Leaderboard (`WeekBoard.ts`), in the boards' own
   * overlay, so a profile rises over a row of it as over any board's.
   */
  weekBoard(view: WeekScreenView) {
    const overlay = this.$('board-overlay');
    const same = this.weekShown === view.ago && this.boardOpen;
    const kept = same ? document.getElementById('board-body')?.scrollTop ?? 0 : null;
    overlay.className = 'modal-overlay lb-overlay';
    overlay.innerHTML = weekScreenMarkup(view);
    if (this.playerOpen) overlay.querySelector('.lb-screen')!.append(this.playerOpen.layer);
    this.viewport.classList.add('modal-open');
    this.boardShown = null;
    this.weekShown = view.ago;
    this.wireWeek(view);
    if (kept !== null) this.$('board-body').scrollTop = kept;
    this.foldBoard();
    if (!same) document.getElementById('board-close')?.focus({ preventScroll: true });
  }

  private wireWeek(view: WeekScreenView) {
    const overlay = this.$('board-overlay');
    const shell = overlay.querySelector<HTMLElement>('.lb-screen')!;
    const close = () => this.closeBoard();
    this.$('board-close').onclick = close;
    overlay.onclick = event => { if (event.target === overlay) close(); };
    const sound = this.$('board-sound');
    const mirror = () => {
      sound.innerHTML = this.$('sound').innerHTML;
      sound.setAttribute('aria-label', this.$('sound').getAttribute('aria-label') ?? 'Sound');
    };
    mirror();
    sound.onclick = () => { this.$('sound').click(); mirror(); };
    const info = this.$('board-info');
    info.setAttribute('aria-label', 'How points work');
    const rules = () => this.boardPopup(shell, weekRulesMarkup(weekRules()), info);
    info.onclick = () => { track('week-rules', 'How the week’s points work, opened'); rules(); };
    const yours = () => {
      const mine = this.onWeekYours?.();
      if (!mine) return;
      track('week-yours', 'The player’s own week opened');
      const { layer, shut } = this.boardPopup(shell, yourWeekMarkup(mine), null);
      layer.querySelector<HTMLElement>('#week-how')!.onclick = () => { shut(); rules(); };
    };
    for (const tab of shell.querySelectorAll<HTMLElement>('[data-ago]')) {
      tab.onclick = () => { const ago = Number(tab.dataset.ago) as WeekAgo; if (ago !== view.ago) this.onWeekTab?.(ago); };
    }
    document.getElementById('week-play')?.addEventListener('click', () => this.onWeekPlay?.());
    document.getElementById('week-claim')?.addEventListener('click', () => { close(); this.onWeekClaim?.(); });
    this.$('board-body').onscroll = () => this.foldBoard();
    // A row opens that player's profile, the player's own row and card their week.
    const open = (from: HTMLElement) => {
      if (from.dataset.mine || from.id === 'board-you') { yours(); return; }
      const row = view.rows.find(one => one.handle === from.dataset.handle);
      if (!row) return;
      track('profile-open-week', 'A player’s profile opened off the weekly board');
      this.openPlayer({ handle: row.handle, name: row.name, avatar: row.avatar, mode: 'classic', place: null, best: null }, from);
    };
    const opener = (target: EventTarget | null) => (target as HTMLElement | null)?.closest<HTMLElement>('[data-handle],[data-mine],#board-you.is-open') ?? null;
    shell.onclick = event => {
      const from = opener(event.target);
      if (!from || shell.querySelector('.lb-pop')) return;
      open(from);
    };
    shell.onkeydown = event => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      const from = opener(event.target);
      if (!from || event.target !== from || shell.querySelector('.lb-pop')) return;
      event.preventDefault();
      event.stopPropagation();
      open(from);
    };
  }

  /** The week's card on Choose a mode, drawn into its ids (`weekCardParts`). */
  modesWeek(view: WeekCardView, avatar: number | null) {
    const card = document.getElementById('modes-week');
    if (!card) return;
    const { parts, cls, fill } = weekCardParts(view, avatar);
    for (const [id, html] of Object.entries(parts)) {
      const at = document.getElementById(id);
      if (at) at.innerHTML = html;
    }
    card.className = cls;
    card.style.setProperty('--fill', fill.toFixed(3));
    this.$('modes-week-new').classList.toggle('hidden', !view.fresh);
  }

  /** The Test Marathon's board, on its Team or Batters ladder. */
  marathonBoard(view: MarathonBoardView & { actions?: boolean }) {
    const ladder = view.ladder === 'solo' ? 'solo' : 'team';
    this.drawBoard('marathon', ladder, ctx => marathonBody(ladder, view.team, view.solo, view.youId ?? null, view.yours ?? null, ctx, view.atMs), view.state ?? 'ready', !!view.actions);
  }

  /**
   * What the game knows that the rows do not: who is looking, where the store
   * has them, the innings just posted, and which key the foot carries. Asked
   * at every draw, so the screen is never a beat behind the game.
   */
  onBoardFrame: ((mode: BoardMode, ladder: string) => BoardFrame) | null = null;
  /** PLAY THE BLAST and its kind: the board opened away from an innings of that mode. */
  onBoardPlay: ((mode: BoardMode) => void) | null = null;
  /** TRY AGAIN, on a board that could not be reached. */
  onBoardRetry: (() => void) | null = null;
  /** Add name, from a guest's dock with no innings card to go back to. */
  onBoardName: (() => void) | null = null;
  /** Which board is drawn, so a redraw of the same one keeps its scroll. */
  private boardShown: { mode: BoardMode; ladder: string } | null = null;

  /** The ladders a mode offers, with the picker's short lines. */
  private laddersFor(mode: BoardMode): BoardScreen['ladders'] {
    if (mode === 'marathon') {
      return [{ key: 'team', name: 'Team' }, { key: 'solo', name: 'Batters' }, { key: 'runs', name: 'Runs' }]
        .map(one => ({ ...one, blurb: blurbOf('marathon', one.key) }));
    }
    const ladders = laddersOf(mode);
    // Super10's Batters stands beside its Top score: an innings ladder, not a career's.
    if (mode === 'super10') ladders.splice(1, 0, { key: 'solo', name: 'Batters' });
    return ladders.map(one => ({ ...one, blurb: blurbOf(mode, one.key, careerBoardOf(mode, one.key)?.blurb ?? '') }));
  }

  /** The modes this build plays, in the pager's order, and always the one on screen. */
  private boardModes(current: BoardMode): BoardMode[] {
    return MODE_ORDER.filter(mode => mode === current
      || (mode === 'marathon' ? this.marathonTab : mode === 'super10' ? this.super10Tab : this.bothModes || mode === this.lastGame));
  }

  private drawBoard(
    mode: BoardMode, ladder: string, body: (ctx: BoardContext) => BoardBody, state: BoardScreen['state'], actions: boolean,
  ) {
    const overlay = this.$('board-overlay');
    if (mode === 'classic' || mode === 'survive') this.lastGame = mode;
    const frame = this.onBoardFrame?.(mode, ladder)
      ?? { ctx: { ...NO_CONTEXT, modeName: BOARD_MODES[mode].name }, ranks: {}, play: actions ? 'again' as const : null };
    const ctx = { ...frame.ctx, restore: this.offerRestoreOnBoard && !frame.ctx.you };
    const drawn = body(ctx);
    const play = actions || frame.play === 'again'
      ? { id: 'board-again' as const, label: 'PLAY AGAIN' }
      : frame.play === 'mode' ? { id: 'board-play' as const, label: BOARD_MODES[mode].play } : null;
    const screen: BoardScreen = {
      mode, ladder, ladders: this.laddersFor(mode), state, play,
      // The board on screen knows the player's place better than the last answer
      // about it: a row is a row.
      modes: this.boardModes(mode).map(one => ({
        mode: one,
        rank: menuRank(one === mode ? drawn.rows.find(row => row.you)?.place ?? frame.ranks[one] : frame.ranks[one], !!ctx.you),
      })),
      rows: drawn.rows, banner: drawn.banner, dock: drawn.dock, focus: drawn.focus, rules: drawn.rules,
      extra: this.keyPending ? keyToastMarkup(this.keyPending) : '',
    };
    const same = this.boardShown?.mode === mode && this.boardShown.ladder === ladder && this.boardOpen;
    const kept = same ? document.getElementById('board-body')?.scrollTop ?? 0 : null;
    overlay.className = 'modal-overlay lb-overlay';
    overlay.innerHTML = boardScreenMarkup(screen);
    this.weekShown = null;
    // A profile open over the board stays open over it: the board redraws
    // under it (its place, the store's answer) and the sheet is put back on top.
    if (this.playerOpen) overlay.querySelector('.lb-screen')!.append(this.playerOpen.layer);
    this.viewport.classList.add('modal-open');
    this.boardShown = { mode, ladder };
    this.wireBoard(screen);
    const scroller = this.$('board-body');
    if (kept !== null) scroller.scrollTop = kept;
    else if (screen.focus === 'you') {
      const row = overlay.querySelector<HTMLElement>('.lb-row.is-you, .lb-row.is-ghost');
      if (row) scroller.scrollTop = Math.max(0, row.offsetTop - scroller.clientHeight / 2 + row.offsetHeight / 2);
    }
    this.foldBoard();
    if (!same) document.getElementById('board-close')?.focus({ preventScroll: true });
  }

  /** The screen's keys, its menus, its swipe, and the podium folding as the list scrolls. */
  private wireBoard(screen: BoardScreen) {
    const overlay = this.$('board-overlay');
    const shell = overlay.querySelector<HTMLElement>('.lb-screen')!;
    const close = () => this.closeBoard();
    this.$('board-close').onclick = close;
    overlay.onclick = event => { if (event.target === overlay) close(); };
    // The sound key is the game's own, pressed from here, wearing its picture.
    const sound = this.$('board-sound');
    const mirror = () => {
      sound.innerHTML = this.$('sound').innerHTML;
      sound.setAttribute('aria-label', this.$('sound').getAttribute('aria-label') ?? 'Sound');
    };
    mirror();
    sound.onclick = () => { this.$('sound').click(); mirror(); };
    const popup = (markup: string, pill: HTMLElement | null) => this.boardPopup(shell, markup, pill);
    const modePill = this.$('board-mode');
    modePill.onclick = () => {
      const { layer, shut } = popup(modeMenuMarkup(screen.mode, screen.modes, this.boardAlso), modePill);
      for (const item of layer.querySelectorAll<HTMLElement>('[data-mode]')) {
        item.onclick = () => { shut(); const to = item.dataset.mode as BoardMode; if (to !== screen.mode) this.onBoardTab?.(to); };
      }
      // A board that is a screen of its own (Super Knockout's) opens over this one.
      for (const item of layer.querySelectorAll<HTMLElement>('[data-also]')) item.onclick = () => { shut(); this.onBoardAlso?.(item.dataset.also!); };
    };
    const ladderPill = this.$('board-ladder');
    ladderPill.onclick = () => {
      const { layer, shut } = popup(ladderSheetMarkup(screen.mode, screen.ladder, screen.ladders), ladderPill);
      for (const item of layer.querySelectorAll<HTMLElement>('[data-ladder]')) {
        item.onclick = () => { shut(); const to = item.dataset.ladder!; if (to !== screen.ladder) this.onLadderTab?.(to); };
      }
    };
    // How ranking works, and under it the way back into the update's stories,
    // which had a key of its own beside the old board's close key.
    this.$('board-info').onclick = () => {
      const { layer, shut } = popup(rulesSheetMarkup(screen.rules), this.$('board-info'));
      layer.querySelector<HTMLElement>('#board-new')!.onclick = () => { shut(); this.onBoardStories?.(); };
    };
    document.getElementById('board-retry')?.addEventListener('click', () => this.onBoardRetry?.());
    const again = document.getElementById('board-again');
    if (again) again.onclick = () => { close(); this.$(screen.mode === 'survive' ? 'survive-again' : 'again').click(); };
    const play = document.getElementById('board-play');
    if (play) play.onclick = () => this.onBoardPlay?.(screen.mode);
    const claim = document.getElementById('board-claim');
    if (claim) {
      claim.onclick = () => {
        close();
        const key = document.getElementById('claim');
        if (key && key.offsetParent && /REGISTER|CLAIM/.test(key.textContent ?? '')) key.click();
        else this.onBoardName?.();
      };
    }
    const backGo = document.getElementById('board-restore-go');
    if (backGo) backGo.onclick = () => this.onRestoreOpen?.('board');
    const keySave = document.getElementById('key-toast-save');
    if (keySave) keySave.onclick = () => this.openKeySheet(false, 'toast');
    const keyShut = document.getElementById('key-toast-close');
    if (keyShut) keyShut.onclick = () => this.keyToast(null);
    // Swiped sideways, the next mode along; held to the vertical, the list scrolls.
    const body = this.$('board-body');
    const modes = screen.modes.map(one => one.mode);
    let from: { x: number; y: number; id: number } | null = null;
    let sideways = false;
    body.onpointerdown = event => { from = { x: event.clientX, y: event.clientY, id: event.pointerId }; sideways = false; event.stopPropagation(); };
    body.onpointermove = event => {
      if (!from || event.pointerId !== from.id) return;
      const dx = event.clientX - from.x, dy = event.clientY - from.y;
      if (!sideways && Math.abs(dx) > 12 && Math.abs(dx) > Math.abs(dy) * 1.5 && modes.length > 1) sideways = true;
      if (sideways) shell.style.setProperty('--drag', `${Math.round(dx * 0.4)}px`);
      event.stopPropagation();
    };
    const end = (event: PointerEvent) => {
      if (!from || event.pointerId !== from.id) return;
      const dx = event.clientX - from.x;
      from = null;
      shell.style.removeProperty('--drag');
      event.stopPropagation();
      if (!sideways || Math.abs(dx) < 64) return;
      const at = modes.indexOf(screen.mode);
      const to = modes[at + (dx < 0 ? 1 : -1)];
      if (to) this.onBoardTab?.(to);
    };
    body.onpointerup = end;
    body.onpointercancel = end;
    body.onscroll = () => this.foldBoard();
    // A named row, a step of the podium or a folded chip opens that player's
    // profile; the player's own opens My profile. Not at the end of a swipe
    // sideways, which ends on whatever row the thumb happened to lift over.
    const opener = (target: EventTarget | null) => (target as HTMLElement | null)?.closest<HTMLElement>('[data-handle],[data-mine]') ?? null;
    const open = (from: HTMLElement) => {
      if (from.dataset.mine) { this.onStatsOpen?.(); return; }
      const entry = screen.rows.find(row => row.handle === from.dataset.handle);
      if (!entry?.handle) return;
      // Off an innings board the row's figure is their best, and what CHASE aims at.
      const innings = screen.ladder === 'best' || screen.ladder === 'team';
      const best = innings ? Number.parseInt(entry.score.replace(/,/g, ''), 10) : NaN;
      // Which of the three ways in: against `chase-start`, how often a look becomes a chase.
      const where = from.closest('.lb-podium') ? 'podium' : from.closest('.lb-chips') ? 'chip' : 'row';
      track(`profile-open-${where}`, 'A player’s profile opened');
      this.openPlayer({
        handle: entry.handle, name: entry.name, avatar: entry.avatar, mode: screen.mode,
        place: innings ? entry.place : null, best: Number.isFinite(best) ? best : null,
      }, from);
    };
    shell.onclick = event => {
      const from = opener(event.target);
      if (!from || sideways || shell.querySelector('.lb-pop')) return;
      open(from);
    };
    shell.addEventListener('keydown', event => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      const from = opener(event.target);
      if (!from || event.target !== from || shell.querySelector('.lb-pop')) return;
      event.preventDefault();
      event.stopPropagation();
      open(from);
    });
    shell.onkeydown = event => {
      if (shell.querySelector('.lb-pop') || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
      const at = modes.indexOf(screen.mode);
      const to = modes[at + (event.key === 'ArrowRight' ? 1 : -1)];
      event.stopPropagation();
      if (to) { event.preventDefault(); this.onBoardTab?.(to); }
    };
  }

  /**
   * The podium folds to three chips once the list has scrolled up under it,
   * and the player's card in the dock steps aside while their own row is on
   * the screen — it would be saying the same thing twice.
   */
  private foldBoard() {
    const shell = document.querySelector<HTMLElement>('#board-overlay .lb-screen');
    const body = document.getElementById('board-body');
    if (!shell || !body) return;
    const podium = shell.querySelector<HTMLElement>('.lb-podium');
    shell.classList.toggle('is-folded', !!podium && body.scrollTop > podium.offsetHeight - 56);
    // The blurred art behind the podium goes down to the page colour as the
    // list rises, so what scrolls up meets a plain ground rather than a picture.
    const reach = podium ? Math.max(1, podium.offsetHeight - 56) : 1;
    shell.style.setProperty('--fade', Math.min(1, body.scrollTop / reach).toFixed(3));
    // The chips stand over the top of the list, wherever the header ends.
    shell.style.setProperty('--head', `${shell.querySelector<HTMLElement>('.lb-head')?.offsetHeight ?? 0}px`);
    const row = shell.querySelector<HTMLElement>('.lb-row.is-you');
    const dock = shell.querySelector<HTMLElement>('.lb-dock');
    if (!row || !dock) { shell.classList.remove('is-you-seen'); return; }
    const box = body.getBoundingClientRect(), mine = row.getBoundingClientRect(), foot = dock.getBoundingClientRect();
    shell.classList.toggle('is-you-seen', mine.top >= box.top && mine.bottom <= Math.min(box.bottom, foot.top + 60));
  }

  /** Asks the store for a profile: the game knows who is looking. */
  onPlayerFetch: ((handle: string) => Promise<ProfilePayload | null>) | null = null;
  /** CHASE on a profile: bat this mode with their best as the target. */
  onPlayerChase: ((chase: Chase) => void) | null = null;
  /** The profile over the board, while one is open. */
  private playerOpen: { layer: HTMLElement; view: PlayerSheetView; from: HTMLElement | null; shut: () => void } | null = null;
  /** Bumped at every open, so an answer for a sheet already put away draws nothing. */
  private playerAsk = 0;

  /**
   * Another player's profile, risen over the board (section 14, lane A). The
   * row's face flies up into the hero while the sheet rises on a soft spring
   * and the board dims behind it; what the row knew is drawn at once and the
   * rest arrives from the store. The face goes back to its row on the way out.
   */
  openPlayer(seed: PlayerSeed, from: HTMLElement | null) {
    const shell = this.playerHost();
    if (!shell) return;
    this.dropPlayer();
    const held = cachedProfile(seed.handle);
    const view: PlayerSheetView = {
      seed, mode: seed.mode, modes: this.boardModes(seed.mode),
      state: held ? 'ready' : 'loading', profile: held,
      challenge: this.onChallengeFoot ? { foot: this.onChallengeFoot(seed.handle) } : null,
      // Super Knockout's tab, where matches with friends are played: asked for as the sheet opens.
      knockout: this.onPlayerKnockout ? { standing: null, state: 'loading', invite: !!this.onPlayerInvite } : null,
    };
    if (held) view.mode = playedMode(held, view);
    if (this.onPlayerKnockout) {
      void this.onPlayerKnockout(seed.handle).then(standing => {
        if (this.playerOpen?.view !== view || !view.knockout) return;
        view.knockout = { ...view.knockout, standing, state: standing ? 'ready' : 'offline' };
        if (view.onKnockout) this.drawPlayer('data');
      });
    }
    const layer = document.createElement('div');
    layer.className = 'lb-pop ps-layer';
    shell.append(layer);
    const escapeKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.stopPropagation();
      event.preventDefault();
      this.closePlayer();
    };
    document.addEventListener('keydown', escapeKey, true);
    // The row's face stays hidden behind the sheet while its copy is the hero.
    const rowFace = from?.querySelector<HTMLElement>('.board-kit') ?? null;
    this.playerOpen = {
      layer, view, from,
      shut: () => { document.removeEventListener('keydown', escapeKey, true); if (rowFace) rowFace.style.visibility = ''; },
    };
    this.drawPlayer('open');
    this.flyFace(from, layer.querySelector<HTMLElement>('.ps-face'), false);
    this.askPlayer();
  }

  /** Where a profile rises: over the board, or over Rival Matches when that is what is open. */
  private playerHost(): HTMLElement | null {
    const notices = this.$('notices');
    if (!notices.classList.contains('hidden')) return notices.querySelector<HTMLElement>('.nt-screen') ?? notices;
    // Super Knockout's own leaderboard, a screen of its own over its home.
    const knockout = document.querySelector<HTMLElement>('#ko-board .lb-screen');
    if (knockout) return knockout;
    const board = document.querySelector<HTMLElement>('#board-overlay .lb-screen');
    if (board && !this.$('board-overlay').classList.contains('hidden')) return board;
    const list = this.$('challenge-list');
    return list.classList.contains('hidden') ? board : list;
  }

  /** The profile, asked for; drawn in when it comes if the same sheet is still up. */
  private askPlayer() {
    const open = this.playerOpen;
    if (!open || !this.onPlayerFetch) return;
    const ask = ++this.playerAsk;
    this.onPlayerFetch(open.view.seed.handle).then(profile => {
      if (ask !== this.playerAsk || this.playerOpen !== open) return;
      if (!profile) {
        open.view.state = open.view.profile ? 'ready' : 'offline';
        if (open.view.state === 'offline') track('profile-failed', 'A profile the store did not answer for');
        this.drawPlayer('data');
        return;
      }
      const first = !open.view.profile;
      open.view.profile = profile;
      open.view.state = 'ready';
      if (first) open.view.mode = playedMode(profile, open.view);
      this.drawPlayer('data');
    }, () => {
      if (ask !== this.playerAsk || this.playerOpen !== open) return;
      if (open.view.state !== 'ready') {
        open.view.state = 'offline';
        track('profile-failed', 'A profile the store did not answer for');
        this.drawPlayer('data');
      }
    });
  }

  /**
   * The sheet drawn from its view. `open` rises it; `data` lets the figures
   * that just arrived come in, the tiles thirty milliseconds apart; `next` and
   * `prev` slide the mode's figures across. The rung's ground is crossfaded
   * rather than cut whenever it changes: the old one is kept on top and faded.
   */
  private drawPlayer(how: 'open' | 'data' | 'next' | 'prev') {
    const open = this.playerOpen;
    if (!open) return;
    const { layer, view } = open;
    const before = layer.querySelector<HTMLElement>('#player-sheet');
    const scrolled = before?.querySelector<HTMLElement>('.ps-scroll')?.scrollTop ?? 0;
    const oldStage = before?.querySelector<HTMLElement>('.ps-stage') ?? null;
    const oldTier = before ? [...before.classList].find(one => one.startsWith('tier-')) ?? null : null;
    const oldMode = before ? [...before.classList].find(one => /^is-(classic|marathon|survive|knockout)$/.test(one)) ?? null : null;
    layer.innerHTML = playerSheetMarkup(view);
    const sheet = layer.querySelector<HTMLElement>('#player-sheet')!;
    sheet.classList.add(how === 'open' ? 'is-rising' : how === 'data' ? 'is-arriving' : `is-${how}`);
    sheet.querySelector<HTMLElement>('.ps-scroll')!.scrollTop = scrolled;
    if (oldStage && oldTier && (!sheet.classList.contains(oldTier) || (oldMode && !sheet.classList.contains(oldMode)))) {
      // The old ground, under its old classes, kept over the new and faded out.
      const leaving = document.createElement('div');
      leaving.className = `ps-was ${oldTier} ${oldMode ?? ''}`;
      leaving.append(oldStage);
      sheet.querySelector('.ps-stage')!.after(leaving);
      leaving.addEventListener('animationend', () => leaving.remove(), { once: true });
    }
    this.wirePlayer(sheet);
    // A long name would run the key off its face: then it says CHASE THEIR 187.
    // Again once the display face is in, which is what it is measured in.
    fitLabels(sheet);
    void document.fonts?.ready.then(() => fitLabels(sheet));
    if (how === 'open') sheet.querySelector<HTMLElement>('#player-close')?.focus({ preventScroll: true });
  }

  private wirePlayer(sheet: HTMLElement) {
    const open = this.playerOpen!;
    open.layer.querySelector<HTMLElement>('.ps-scrim')!.onclick = () => this.closePlayer();
    sheet.querySelector<HTMLElement>('#player-close')!.onclick = () => this.closePlayer();
    sheet.querySelector<HTMLElement>('#player-retry')?.addEventListener('click', () => {
      open.view.state = 'loading';
      this.drawPlayer('data');
      this.askPlayer();
    });
    for (const tab of sheet.querySelectorAll<HTMLElement>('.ps-tab')) {
      tab.onclick = () => this.playerMode(tab.dataset.mode as PlayerTab);
    }
    // Five tabs run past a narrow sheet: the picked one is brought into the row (only the row moves).
    const row = sheet.querySelector<HTMLElement>('.ps-switch'), picked = row?.querySelector<HTMLElement>('.ps-tab.is-on');
    if (row && picked) {
      const left = picked.offsetLeft - row.offsetLeft;
      if (left < row.scrollLeft) row.scrollLeft = left;
      else if (left + picked.offsetWidth > row.scrollLeft + row.clientWidth) row.scrollLeft = left + picked.offsetWidth - row.clientWidth;
    }
    // Super Knockout's own key: a match hosted with them asked into it.
    sheet.querySelector<HTMLElement>('#player-invite')?.addEventListener('click', () => {
      this.onPlayerInvite?.({ handle: open.view.seed.handle, name: open.view.profile?.name ?? open.view.seed.name });
    });
    sheet.querySelector<HTMLElement>('#player-chase')?.addEventListener('click', () => {
      const target = chaseTarget(open.view);
      if (target === null) return;
      const { handle, name, avatar } = open.view.seed;
      this.onPlayerChase?.({
        handle, name: open.view.profile?.name ?? name, avatar: open.view.profile?.avatar ?? avatar, mode: open.view.mode, target,
        ...chaseStanding(open.view),
        // Survival chases their result; everything else their runs.
        result: open.view.mode === 'survive' ? open.view.profile?.modes.survive.best?.result ?? null : null,
      });
    });
    sheet.querySelector<HTMLElement>('#player-chase-solo')?.addEventListener('click', () => {
      const solo = soloOf(open.view);
      if (!solo) return;
      const { handle, name, avatar } = open.view.seed;
      this.onPlayerChase?.({
        handle, name: open.view.profile?.name ?? name, avatar: open.view.profile?.avatar ?? avatar, mode: 'marathon', target: solo.runs,
        ladder: 'solo', theirPlace: open.view.profile?.modes.marathon.solo?.place ?? null, theirRung: chaseStanding(open.view).theirRung,
      });
    });
    this.wireFoot(sheet);
    // Swiped across, the next mode; pulled down by the top half, put away.
    let from: { x: number; y: number; id: number; top: boolean } | null = null;
    sheet.onpointerdown = event => {
      const onTop = !!(event.target as HTMLElement).closest('.ps-grab,.ps-hero');
      from = { x: event.clientX, y: event.clientY, id: event.pointerId, top: onTop && sheet.querySelector<HTMLElement>('.ps-scroll')!.scrollTop <= 0 };
      event.stopPropagation();
    };
    sheet.onpointermove = event => {
      if (!from || event.pointerId !== from.id) return;
      const dy = event.clientY - from.y;
      if (from.top && dy > 0 && dy > Math.abs(event.clientX - from.x)) sheet.style.setProperty('--pull', `${Math.round(dy)}px`);
      event.stopPropagation();
    };
    const end = (event: PointerEvent) => {
      if (!from || event.pointerId !== from.id) return;
      const dx = event.clientX - from.x, dy = event.clientY - from.y;
      const top = from.top;
      from = null;
      sheet.style.removeProperty('--pull');
      event.stopPropagation();
      if (top && dy > 90) { this.closePlayer(); return; }
      if (Math.abs(dx) > 64 && Math.abs(dx) > Math.abs(dy) * 1.5) this.playerStep(dx < 0 ? 1 : -1);
    };
    sheet.onpointerup = end;
    sheet.onpointercancel = end;
    sheet.onclick = event => event.stopPropagation();
    sheet.onkeydown = event => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      event.stopPropagation();
      event.preventDefault();
      this.playerStep(event.key === 'ArrowRight' ? 1 : -1);
    };
  }

  /** The foot's challenge keys (Figma 23, D3). */
  private wireFoot(sheet: HTMLElement) {
    const open = this.playerOpen!;
    const foot = open.view.challenge?.foot ?? null;
    const them = () => ({
      handle: open.view.seed.handle, name: open.view.profile?.name ?? open.view.seed.name,
      avatar: open.view.profile?.avatar ?? open.view.seed.avatar ?? 0, profile: open.view.profile, mode: open.view.mode,
    });
    const key = sheet.querySelector<HTMLElement>('#player-challenge');
    if (key) key.onclick = () => {
      if (!foot) { this.notice('Can’t reach the game right now. Try again in a moment.'); return; }
      if (foot.kind === 'full') { this.notice(`You have ${INVITES_OPEN} challenges out. Wait for one to finish.`); return; }
      this.onPlayerChallenge?.(them());
    };
    if (foot && 'room' in foot) {
      const code = foot.room.code;
      sheet.querySelector<HTMLElement>('#player-answer')?.addEventListener('click', () => this.onInviteAnswer?.(code));
      sheet.querySelector<HTMLElement>('#player-nudge')?.addEventListener('click', () => this.onInviteNudge?.(code));
      sheet.querySelector<HTMLElement>('#player-room')?.addEventListener('click', () => this.onInviteRoom?.(code));
    }
  }

  /** Another player's Super Knockout record, by their handle; null where matches with friends are not played. */
  onPlayerKnockout: ((handle: string) => Promise<KnockoutStanding | null>) | null = null;
  /** INVITE TO A MATCH on Super Knockout's tab of a profile. */
  onPlayerInvite: ((them: { handle: string; name: string }) => void) | null = null;
  /** What the foot offers between this player and the one on show, from the game's list of matches. */
  onChallengeFoot: ((handle: string) => FootState | null) | null = null;
  /** CHALLENGE on a profile. */
  onPlayerChallenge: ((them: { handle: string; name: string; avatar: number; profile: ProfilePayload | null; mode: CareerMode }) => void) | null = null;
  /** ANSWER, NUDGE and OPEN on a challenge, wherever they stand. */
  onInviteAnswer: ((code: string) => void) | null = null;
  onInviteNudge: ((code: string) => void) | null = null;
  onInviteRoom: ((code: string) => void) | null = null;

  /** The profile's foot drawn again, when the challenge between the two has moved. */
  refreshPlayerFoot() {
    const open = this.playerOpen;
    if (!open || !this.onChallengeFoot) return;
    open.view.challenge = { foot: this.onChallengeFoot(open.view.seed.handle) };
    const foot = open.layer.querySelector<HTMLElement>('.ps-foot');
    if (!foot) return;
    foot.outerHTML = playerFootMarkup(open.view);
    const sheet = open.layer.querySelector<HTMLElement>('#player-sheet');
    if (sheet) { this.wireFoot(sheet); fitLabels(sheet); }
  }

  /** A line at the foot of the screen for a few seconds, with UNDO where it can be taken back. */
  notice(text: string, undo?: () => void, ms = 4000) {
    document.getElementById('hud-notice')?.remove();
    const note = document.createElement('div');
    note.id = 'hud-notice';
    note.className = 'hud-notice';
    note.setAttribute('role', 'status');
    note.innerHTML = `<span>${escape(text)}</span>${undo ? '<button type="button" class="hud-notice-undo">UNDO</button>' : ''}`;
    this.viewport.append(note);
    const timer = window.setTimeout(() => note.remove(), ms);
    const back = note.querySelector<HTMLElement>('.hud-notice-undo');
    if (back && undo) back.onclick = () => { window.clearTimeout(timer); note.remove(); undo(); };
  }

  /**
   * A sheet over whatever is open: the confirm (B1), the invite (C2) and the
   * leave sheets (B7, D4) are the same piece, a scrim and a sheet from the foot.
   */
  private sheetLayer(id: string, markup: string, host: HTMLElement): HTMLElement {
    document.getElementById(id)?.remove();
    const layer = document.createElement('div');
    layer.id = id;
    layer.className = 'cc-layer';
    layer.innerHTML = markup;
    host.append(layer);
    const close = () => { layer.remove(); document.removeEventListener('keydown', escapeKey, true); };
    const escapeKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || !layer.isConnected) return;
      event.stopPropagation(); event.preventDefault(); close();
    };
    document.addEventListener('keydown', escapeKey, true);
    layer.querySelector<HTMLElement>('[data-close]')!.onclick = close;
    (layer as HTMLElement & { close?: () => void }).close = close;
    fitLabels(layer);
    return layer;
  }
  private shutLayer(layer: HTMLElement) { (layer as HTMLElement & { close?: () => void }).close?.(); }

  /** CHALLENGE: the mode, and BAT FIRST (B1, B2). */
  challengeConfirm(them: Them, super10: boolean, done: (mode: ChallengeMode) => void) {
    let picked: ChallengeMode = 'classic';
    const around = this.$('rivals-around');
    // Over the room when it is up (WIN IT BACK from a defeat), else over whatever the profile is on.
    const room = this.$('challenge-room');
    const host = !room.classList.contains('hidden') ? room : around.classList.contains('hidden') ? this.playerHost() ?? this.viewport : around;
    const draw = () => {
      const layer = this.sheetLayer('cc-confirm', confirmSheetMarkup(them, picked, super10), host);
      for (const tile of layer.querySelectorAll<HTMLElement>('.cc-mode:not([disabled])')) {
        tile.onclick = () => { picked = tile.dataset.mode as ChallengeMode; draw(); };
      }
      layer.querySelector<HTMLElement>('#cc-go')!.onclick = () => { this.shutLayer(layer); done(picked); };
    };
    draw();
  }

  /** The invite (C2), or the one that ran out (C6). */
  answerSheet(view: InviteSheetView, on: { accept?: () => void; decline?: () => void; back?: () => void }) {
    const layer = this.sheetLayer('cc-invite', inviteSheetMarkup(view), this.viewport);
    const go = (id: string, act?: () => void) => {
      const key = layer.querySelector<HTMLElement>(id);
      if (key) key.onclick = () => { this.shutLayer(layer); act?.(); };
    };
    go('#iv-accept', on.accept); go('#iv-decline', on.decline); go('#iv-later'); go('#iv-back', on.back); go('#iv-close');
  }

  /**
   * CHANGE MODE under a match's end screen while the match is still on (section 59): leaving lets the seat go, so it
   * asks first, in the challenges' leave sheet. The place stands and pays; only the room's next match goes on without
   * them. STAY is the big key, as KEEP BATTING is there.
   */
  knockoutLeave(place: string | null, leave: () => void) {
    const line = place
      ? `You finished ${escape(place)}, and that stands. The room plays on, and its next match goes on without you.`
      : 'Your place comes with the cut, and it stands. The room plays on, and its next match goes on without you.';
    const layer = this.sheetLayer('ko-leave', `<div class="cc-scrim" data-close></div>
      <section class="cc-sheet" role="dialog" aria-modal="true" aria-labelledby="ko-leave-title">
        <i class="cc-grab" aria-hidden="true"></i>
        <h2 id="ko-leave-title" class="cc-title">LEAVE THE ROOM?</h2>
        <p class="cc-line">${line}</p>
        ${cta({ kind: 'primary', label: 'STAY', id: 'ko-leave-stay', wide: true })}
        <button id="ko-leave-go" type="button" class="cc-link is-loss">Leave the room</button>
      </section>`, this.viewport);
    layer.querySelector<HTMLElement>('#ko-leave-stay')!.onclick = () => this.shutLayer(layer);
    layer.querySelector<HTMLElement>('#ko-leave-go')!.onclick = () => { this.shutLayer(layer); leave(); };
  }

  /** Leaving an innings that is part of a challenge (B7, D4): what it costs, asked first. */
  leaveSheet(kind: 'set' | 'chase', name: string, leave: () => void) {
    const layer = this.sheetLayer('cc-leave', leaveSheetMarkup(kind, name), this.viewport);
    layer.querySelector<HTMLElement>('#lv-stay')!.onclick = () => this.shutLayer(layer);
    layer.querySelector<HTMLElement>('#lv-go')!.onclick = () => { this.shutLayer(layer); leave(); };
  }

  /**
   * The card before the first ball of a challenge (B3, C3), held in front of
   * it as the chase card is: LET'S BAT drops it, BACK lets the innings go.
   */
  challengeIntro(view: { set: SetView } | { chase: { mode: ChallengeMode; them: Them; total: number; you: { avatar: number | null } } }, done: (bat: boolean) => void) {
    this.closeChaseIntro();
    const layer = document.createElement('div');
    layer.className = 'ch-layer';
    layer.id = 'chase-intro';
    layer.innerHTML = 'set' in view ? setCardMarkup(view.set) : chaseCardMarkup(view.chase.mode, view.chase.them, view.chase.total, view.chase.you);
    this.viewport.append(layer);
    fitLabels(layer);
    const finish = (bat: boolean) => {
      if (!layer.isConnected) return;
      layer.classList.add('is-leaving');
      setTimeout(() => layer.remove(), matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 200);
      done(bat);
    };
    layer.querySelector<HTMLElement>('#cs-bat')!.onclick = () => finish(true);
    layer.querySelector<HTMLElement>('#cs-back')!.onclick = () => finish(false);
    layer.querySelector<HTMLElement>('#cs-bat')!.focus({ preventScroll: true });
  }

  /** The mode beside the one on show, either way. */
  private playerStep(by: 1 | -1) {
    const open = this.playerOpen;
    if (!open) return;
    const tabs = playerTabs(open.view);
    const to = tabs[tabs.indexOf(playerTab(open.view)) + by];
    if (to) this.playerMode(to);
  }

  /** Another mode's figures, slid in from the side it lies on. */
  private playerMode(mode: PlayerTab) {
    const open = this.playerOpen;
    if (!open || mode === playerTab(open.view)) return;
    const tabs = playerTabs(open.view);
    const dir = tabs.indexOf(mode) > tabs.indexOf(playerTab(open.view)) ? 'next' : 'prev';
    // Super Knockout's tab is no career's mode: the mode on show is kept for the way back.
    open.view.onKnockout = mode === 'knockout';
    if (mode !== 'knockout') open.view.mode = mode;
    else track('profile-knockout-tab', 'Super Knockout opened on a player’s profile');
    this.drawPlayer(dir);
    open.layer.querySelector<HTMLElement>(`.ps-tab[data-mode="${mode}"]`)?.focus({ preventScroll: true });
  }

  /** The sheet put away: it drops, the board comes back up, and the face goes home to its row. */
  closePlayer() {
    const open = this.playerOpen;
    if (!open) return;
    this.playerOpen = null;
    this.playerAsk++;
    open.shut();
    const { layer, from } = open;
    layer.classList.add('is-leaving');
    if (from?.isConnected) {
      this.flyFace(layer.querySelector<HTMLElement>('.ps-face'), from, true);
      from.focus({ preventScroll: true });
    }
    setTimeout(() => layer.remove(), matchMedia('(prefers-reduced-motion: reduce)').matches ? 150 : 240);
  }

  /** Put away at once, with no motion: the board closing, or another profile opening. */
  private dropPlayer() {
    const open = this.playerOpen;
    if (!open) return;
    this.playerOpen = null;
    this.playerAsk++;
    open.shut();
    open.layer.remove();
  }

  /**
   * The shared element: a copy of the face flown from one place to the other
   * on the sheet's spring, the real one hidden until it lands. Nothing flies
   * under reduced motion, where the sheet only fades.
   */
  private flyFace(from: HTMLElement | null, to: HTMLElement | null, home: boolean) {
    const shell = this.playerHost();
    const source = from?.querySelector<HTMLElement>('.board-kit') ?? null;
    const target = to?.querySelector<HTMLElement>('.board-kit') ?? null;
    if (!shell || !source || !target || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const a = source.getBoundingClientRect(), b = target.getBoundingClientRect(), box = shell.getBoundingClientRect();
    if (!a.width || !b.width) return;
    const copy = source.cloneNode(true) as HTMLElement;
    copy.classList.add('ps-flyer');
    // Laid where it lands, and flown from where it starts by a transform.
    Object.assign(copy.style, { left: `${b.left - box.left}px`, top: `${b.top - box.top}px`, width: `${b.width}px`, height: `${b.height}px` });
    shell.append(copy);
    const hidden = [source, target];
    for (const one of hidden) one.style.visibility = 'hidden';
    const flight = copy.animate(
      [{ transform: `translate(${a.left - b.left}px, ${a.top - b.top}px) scale(${a.width / b.width})` }, { transform: 'none' }],
      { duration: home ? 220 : 420, easing: home ? 'cubic-bezier(.4,0,.2,1)' : 'cubic-bezier(.2,.9,.25,1.12)', fill: 'both' },
    );
    const land = () => {
      // Home, the row's face shows again; out, the hero's does, and the row's
      // stays hidden behind the sheet until the sheet goes.
      target.style.visibility = '';
      if (home) source.style.visibility = '';
      copy.remove();
    };
    flight.onfinish = land;
    flight.oncancel = land;
  }

  /**
   * The chip under the scoreboard while a chase is on (section 14, lane B2),
   * or nothing. `beat` is what the ball just did to it: the wanted figure rolls
   * to its new value on a scoring ball, and the chip beats on a boundary and on
   * every ball inside ten to go.
   */
  chaseChip(chase: Chase | null, runs = 0, ballsLeft: number | null = null, place: number | null = null, beat: 'none' | 'scored' | 'boundary' = 'none', balls = 0) {
    const slot = this.$('chase-chip');
    if (!chase) { slot.innerHTML = ''; slot.classList.add('hidden'); this.pauseChase = null; return; }
    slot.innerHTML = chaseChipMarkup(chase, runs, ballsLeft, place, balls);
    slot.classList.remove('hidden');
    fitLabels(slot);
    const chip = slot.querySelector<HTMLElement>('.ch-chip')!;
    if (beat !== 'none') chip.classList.add('is-rolled', 'is-beat');
    if (beat === 'boundary') chip.classList.add('is-boundary');
    const line = chipLine(chase, runs, ballsLeft);
    this.pauseChase = chase.result ? surviveGoal(chase.name, chase.result).key.toLowerCase().replace(/^./, c => c.toUpperCase())
      : line.done ? `Surpassed ${chase.name}` : `${line.need} to beat ${chase.name}`;
  }
  /** The chase's word on the pause sheet, beside the score. */
  private pauseChase: string | null = null;

  /**
   * The Weekly Slogger's live chip under the scoreboard (Figma R4, R6), or
   * nothing. Under a chase's chip where one is up, in the slot after it. A
   * band crossed (R5) fills it gold once with what it added, then it settles
   * back to the line it was showing.
   */
  weekChip(chip: WeekChip | null) {
    const slot = this.$('week-chip');
    this.weekChipNow = chip;
    if (!chip) { window.clearTimeout(this.weekPopTimer); this.weekPopTimer = 0; slot.innerHTML = ''; slot.classList.add('hidden'); return; }
    slot.classList.remove('hidden');
    if (!this.weekPopTimer) slot.innerHTML = weekChipMarkup(chip);
  }
  weekPop(text: string, ms = 2200) {
    const slot = this.$('week-chip');
    if (!this.weekChipNow) return;
    window.clearTimeout(this.weekPopTimer);
    slot.innerHTML = weekPopMarkup(text);
    this.weekPopTimer = window.setTimeout(() => {
      this.weekPopTimer = 0;
      if (this.weekChipNow) slot.innerHTML = weekChipMarkup(this.weekChipNow);
    }, ms);
  }
  private weekChipNow: WeekChip | null = null;
  private weekPopTimer = 0;
  /** The end card's widget (Figma R7, R8): what the innings did to the week, or nothing. */
  onWeekEndClaim: (() => void) | null = null;
  /** The widget tapped: the weekly board. */
  onWeekEndOpen: (() => void) | null = null;
  weekEnd(view: EndWeekView | null, where: 'card' | 'room' = 'card') {
    const slot = this.$(where === 'room' ? 'room-week' : 'week-end');
    if (!view) { slot.innerHTML = ''; slot.classList.add('hidden'); return; }
    slot.innerHTML = endWeekMarkup(view);
    slot.classList.remove('hidden');
    slot.querySelector('#week-end-claim')?.addEventListener('click', () => this.onWeekEndClaim?.());
    const card = slot.querySelector<HTMLElement>('.ew:not(.is-guest):not(.is-sending)');
    if (card) {
      card.setAttribute('role', 'button'); card.tabIndex = 0; card.setAttribute('aria-label', 'Weekly Slogger leaderboard');
      card.addEventListener('click', () => this.onWeekEndOpen?.());
    }
  }
  /** The pause card's widget (Figma R9): what finishing banks against walking out, or nothing. */
  pauseWeek(view: PauseWeekView | null) {
    const slot = this.$('pause-week');
    slot.innerHTML = view ? pauseWeekMarkup(view) : '';
    slot.classList.toggle('hidden', !view);
  }

  /**
   * The card before the first ball of a chase (B1): it rises with an
   * overshoot, the two faces come in from their sides, and the target counts
   * up from nought. Nothing is bowled until it is put away: LET'S BAT drops
   * it, BACK lets the chase go.
   */
  chaseIntro(chase: Chase, mine: Mine, you: { avatar: number | null }, done: (bat: boolean) => void) {
    this.closeChaseIntro();
    const layer = document.createElement('div');
    layer.className = 'ch-layer';
    layer.id = 'chase-intro';
    layer.innerHTML = chaseIntroMarkup(chase, mine, you);
    this.viewport.append(layer);
    // Measured with the figure whole, before it counts up to it.
    fitLabels(layer);
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const count = layer.querySelector<HTMLElement>('.ch-count');
    if (count && !still) {
      const to = Number(count.dataset.to) || chase.target, began = performance.now() + 220;
      const step = (now: number) => {
        if (!count.isConnected) return;
        const t = Math.min(1, Math.max(0, (now - began) / 500));
        count.textContent = Math.round(to * (1 - (1 - t) ** 3)).toLocaleString('en-US');
        if (t < 1) requestAnimationFrame(step);
      };
      count.textContent = '0';
      requestAnimationFrame(step);
    }
    const finish = (bat: boolean) => {
      if (!layer.isConnected) return;
      layer.classList.add('is-leaving');
      setTimeout(() => layer.remove(), still ? 0 : 200);
      done(bat);
    };
    layer.querySelector<HTMLElement>('#chase-bat')!.onclick = () => finish(true);
    layer.querySelector<HTMLElement>('#chase-back')!.onclick = () => finish(false);
    layer.querySelector<HTMLElement>('#chase-bat')!.focus({ preventScroll: true });
  }
  closeChaseIntro() { document.getElementById('chase-intro')?.remove(); }
  get chaseIntroOpen() { return !!document.getElementById('chase-intro'); }

  /** The target passed (B3), held between balls for `lasts` ms, as a milestone is. */
  chasePassed(chase: Chase, runs: number, you: { avatar: number | null }, place: number | null, modeName: string, lasts: number) {
    document.getElementById('chase-passed')?.remove();
    const layer = document.createElement('div');
    layer.id = 'chase-passed';
    layer.innerHTML = passedMarkup(chase, runs, you, place, modeName);
    const moment = layer.firstElementChild as HTMLElement;
    moment.id = 'chase-passed';
    this.viewport.append(moment);
    setTimeout(() => moment.classList.add('is-leaving'), Math.max(0, lasts - 200));
    setTimeout(() => moment.remove(), lasts);
  }

  /**
   * The ball a challenge's chase ends on, said on the gameplay screen: TARGET
   * CHASED, FELL SHORT or SCORES LEVEL, held for `lasts` ms and then gone.
   */
  chaseEnd(end: ChaseEnd, mode: 'classic' | 'super10', lasts: number): Promise<void> {
    document.getElementById('chase-end')?.remove();
    const holder = document.createElement('div');
    holder.innerHTML = chaseEndMarkup(end, mode);
    const moment = holder.firstElementChild as HTMLElement;
    this.viewport.append(moment);
    return new Promise(done => {
      setTimeout(() => moment.classList.add('is-leaving'), Math.max(0, lasts - 240));
      setTimeout(() => { moment.remove(); done(); }, lasts);
    });
  }
  closeChaseEnd() { document.getElementById('chase-end')?.remove(); }

  /** The chase's strip on the end card (B4, B5), or nothing. */
  chaseStrip(markup: string | null, standsInForPlace = false) {
    const slot = this.$('chase-strip');
    slot.innerHTML = markup ?? '';
    slot.classList.toggle('hidden', !markup);
    // For a named player the strip says the place and carries the doors, so
    // the player card under it would only say them again.
    slot.classList.toggle('is-place', !!markup && standsInForPlace);
  }

  /**
   * Who the innings went past and who stands next (section 14, C3), under the
   * place on the end card; nothing for an innings that moved nobody.
   */
  cardAround(around: { passed: { name: string; avatar: number }[]; passedCount: number; next: { name: string; avatar: number; runs: number; place: number } | null } | null) {
    const slot = this.$('card-around');
    const line = this.$('card-board-passed');
    const passed = around && around.passedCount > 0 ? around.passed : [];
    const next = around?.next ?? null;
    // Who it went past is part of what changed, so it is a quiet line under
    // the place rather than a row of its own.
    const others = passed.length ? around!.passedCount - passed.length : 0;
    const names = passed.map(one => `<b>${escape(one.name)}</b>`);
    line.innerHTML = !passed.length ? ''
      : `Surpassed ${others > 0 ? `${names.join(', ')} and ${others} other${others === 1 ? '' : 's'}` : names.join(' and ')}`;
    line.classList.toggle('hidden', !passed.length);
    // Who is next is the one thing on the card to act on: a row of its own.
    slot.innerHTML = next ? `<button id="card-next" type="button" class="ca-next">
        <span class="ca-next-face">${kitMarkup(next.avatar, next.name)}</span>
        <span class="ca-next-text"><small>NEXT UP · #${next.place}</small><b>${escape(next.name)}</b></span>
        <span class="ca-next-goal"><small>BEAT</small><b>${next.runs.toLocaleString('en-US')}</b></span>${kitIcon('chevron-right')}</button>` : '';
    slot.classList.toggle('hidden', !next);
    document.getElementById('card-next')?.addEventListener('click', () => document.getElementById('claim')?.click());
  }

  /** The innings the rank hero last arrived for, and what it last drew: it arrives once, and a redraw that changes nothing is left alone. */
  private heroFor = -1;
  private heroDrawn = '';
  /**
   * The rank hero (Figma 14E, `src/ui/RankHero.ts`): the player card for a
   * named player once the store has placed them, standing in for the rank
   * header, the line of who it surpassed, the Next row and the chase's strip.
   * The first draw of an innings arrives — the place counting down from where
   * it was, the chip, the faces, and a chase won's paper — and later redraws
   * only change what changed.
   */
  rankHero(markup: string | null, arrive: { innings: number; from: number | null; confetti: boolean } | null) {
    const slot = this.$('card-hero');
    this.viewport.querySelectorAll('.ec-player').forEach(one => one.classList.toggle('has-hero', !!markup));
    if (!markup) { slot.innerHTML = ''; slot.classList.add('hidden'); this.heroDrawn = ''; return; }
    if (markup === this.heroDrawn) return;
    this.heroDrawn = markup;
    slot.innerHTML = markup;
    slot.classList.remove('hidden');
    document.getElementById('rh-next')?.addEventListener('click', () => document.getElementById('claim')?.click());
    if (!arrive || this.heroFor === arrive.innings) return;
    this.heroFor = arrive.innings;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const hero = slot.querySelector<HTMLElement>('.rh');
    hero?.classList.add('is-arriving');
    if (arrive.confetti) hero?.classList.add('is-confetti');
    // The place counts from where it was, a tick a place.
    const place = slot.querySelector<HTMLElement>('.rh-place');
    const to = Number(place?.dataset.place);
    if (!place || arrive.from === null || !(arrive.from > to) || arrive.from - to > 60) return;
    const from = arrive.from, step = Math.max(30, Math.min(90, 700 / (from - to)));
    let at = from;
    place.textContent = `#${at}`;
    const tick = () => {
      if (!place.isConnected) return;
      at -= 1;
      place.textContent = `#${at}`;
      if (at > to) setTimeout(tick, step);
    };
    setTimeout(tick, 260);
  }

  /** The end card's key: PLAY AGAIN, or CHASE 187 AGAIN while a chase is still to be won. */
  againLabel(label: string | null) {
    for (const id of ['again', 'survive-again']) {
      const face = this.$(id).querySelector<HTMLElement>('.k-cta-face>span');
      if (face) face.textContent = label ?? 'PLAY AGAIN';
    }
  }

  /**
   * Whether the board should carry the offer under its rows. The game decides:
   * it knows whether a name is claimed and whether the offer has been waved
   * away. Not counted against the innings-end cap — the board is a screen
   * somebody chose to open, not a card pushed in front of them.
   */
  offerRestoreOnBoard = false;

  /** What the card key does. The game decides: the figures are the game's. */
  onStatsOpen: (() => void) | null = null;
  /** PLAY YOUR FIRST INNINGS on My Stats, for the mode in front. */
  onStatsPlay: ((mode: CareerMode) => void) | null = null;

  /**
   * The Career stats door under the innings card, and whose career it is.
   * No NEW pill: the redrawn card keeps its doors to a word and a chevron.
   */
  career(show: boolean, kit: number | null) {
    const widget = this.$('card-career');
    widget.classList.toggle('hidden', !show);
    if (!show) return;
    this.$('career-kit').innerHTML = kit === null ? '' : kitMarkup(kit, '');
  }
  /** The facts the card on screen was drawn from, held for the share keys. */
  private statsShown: StatsFacts | null = null;
  /** The object URLs of the drawn cards, revoked when the sheet is put away. */
  private statsPictures = new Set<string>();

  /**
   * The career card, over everything else.
   *
   * Drawn whole each time it is opened, the same way the board is, and for a
   * better reason: the picture in it *is* the picture that gets shared, so
   * there is nothing to keep around and patch — either the card is current or
   * it is the wrong card to be sending anybody.
   */
  /**
   * The card, under the My Stats tab of the board sheet. Same markup and same
   * keys as the page below; what differs is that a tab has no way out of its
   * own — the row above it is the way out.
   */
  /**
   * Which card of the rail is in front.
   *
   * Held on the HUD rather than read off the rail, because the rail is rebuilt
   * every time either card finishes painting — and a player who has already
   * swiped to their Test figures must not be carried back to the Blast because
   * a picture landed. It is the screen's memory of where they are, and the
   * scroll is put back to match it after every redraw.
   */
  private statsAt = 0;
  private statsCards: StatsSlide[] = [];

  /**
   * The card, under the My Stats tab of the board sheet. Same markup and same
   * keys as the page below; what differs is that a tab has no way out of its
   * own — the row above it is the way out.
   */
  statsTab(view: StatsSheetView) {
    this.holdStats(view);
    this.sheet(statsSheetMarkup({
      ...view, careerKey: this.keyView, who: this.whoNow?.() ?? null, at: this.statsAt, where: 'sheet', offerRestore: this.offerRestore,
      password: this.passwordNow?.() ?? null,
    }), 'mine', 'best');
    this.wireRestoreLink();
    this.wirePasswordCards();
    this.wireStatsKeys();
  }

  stats(view: StatsSheetView) {
    const overlay = this.$('stats-overlay');
    // The page goes up before the picture exists and is drawn again when it
    // lands, so only the first of those may take the focus — the second would
    // pull it back off whichever key the player had already reached for.
    const opening = overlay.classList.contains('hidden');
    this.holdStats(view);
    overlay.innerHTML = statsSheetMarkup({
      ...view, careerKey: this.keyView, who: this.whoNow?.() ?? null, at: this.statsAt, where: 'page', offerRestore: this.offerRestore,
      password: this.passwordNow?.() ?? null, activity: this.activity, knockout: this.koSlide,
    });
    this.wireActivity();
    // Seen, once an opening: against `password-open-stats`, how many tap it.
    if (opening && overlay.querySelector('.pw-card')) track('password-card-stats', 'Password card on My Stats');
    overlay.classList.remove('hidden');
    this.wirePasswordCards();
    this.viewport.classList.add('modal-open');
    this.wireStatsKeys();
    // The page is the way to the card now that the board has no My Stats tab,
    // and its "Played before?" link was only ever wired on the tab.
    this.wireRestoreLink();
    const back = this.$('stats-back');
    back.onclick = () => this.closeStats();
    if (opening) back.focus();
  }

  /**
   * Takes the cards in, and keeps the player where they were standing.
   *
   * A rail that has changed length — a second card arriving, or a build that
   * only plays one game — starts again at the front. A rail of the same cards
   * being redrawn does not.
   */
  private holdStats(view: StatsSheetView) {
    if (view.cards.length !== this.statsCards.length) this.statsAt = view.at ?? 0;
    // Super Knockout's tab, where there is one, is the slide after the careers'.
    this.statsAt = Math.min(Math.max(0, this.statsAt), Math.max(0, view.cards.length - 1 + (this.koSlide ? 1 : 0)));
    this.statsCards = view.cards;
    this.statsShown = view.cards[this.statsAt]?.facts ?? null;
    this.statsView = view;
  }
  /** The page's last view, drawn again when the activity arrives. */
  private statsView: StatsSheetView | null = null;
  /** Super Knockout's tab on the page (`KnockoutStats.ts`): null where matches with friends are not played, or for a player with no name. */
  private koSlide: KnockoutSlide | null = null;
  /** The tab's figures, set as the page opens and again when the store has answered: drawn in where the page is up. */
  statsKnockout(slide: KnockoutSlide | null) {
    this.koSlide = slide;
    if (this.statsView && !this.$('stats-overlay').classList.contains('hidden')) this.stats(this.statsView);
  }
  /** PLAY SUPER KNOCKOUT at the foot of the page, with its tab in front. */
  onStatsKnockout: (() => void) | null = null;
  /** What the player's profile has collected, once the store has said; null before, and for a player with no name. */
  private activity: OwnActivity | null = null;

  /** The activity, arrived: the page drawn again with it where it is up. */
  statsActivity(activity: OwnActivity | null) {
    this.activity = activity;
    if (this.statsView && !this.$('stats-overlay').classList.contains('hidden')) this.stats(this.statsView);
  }

  /** The headline on My profile, pressed: Notifications on Board where there is one. */
  onActivityOpen: (() => void) | null = null;

  /** WIN IT BACK on the Your profile sheet: chase what was taken. */
  onWinBack: ((event: OwnActivity['events'][number]) => void) | null = null;

  /** The headline, the bio's way in, and the Your profile sheet behind them. */
  private wireActivity() {
    const page = this.$('stats-overlay');
    for (const add of page.querySelectorAll<HTMLElement>('[data-bio-add]')) add.onclick = () => this.onProfileEdit?.();
    const open = document.getElementById('mp-activity-open');
    if (!open || !this.activity) return;
    open.onclick = () => {
      // Notifications on Board holds what a sheet here once held (Figma 23, E3).
      track('activity-open', 'Rank down opened Notifications');
      this.onActivityOpen?.();
    };
  }

  /**
   * The two share keys, wired the same wherever the card is standing. Both
   * presentations draw the same markup, so both get the same behaviour from
   * one place rather than each remembering to do it.
   */
  private wireStatsKeys() {
    // SHARE MY CARD once there is a card worth sending; before the first
    // innings the foot is PLAY YOUR FIRST INNINGS, for the mode in front.
    const brag = document.getElementById('stats-brag');
    if (brag) brag.onclick = () => void this.shareStats();
    const play = document.getElementById('stats-play');
    if (play) play.onclick = () => this.onStatsPlay?.(this.statsCards[this.statsAt]?.facts.mode ?? 'classic');
    const knockout = document.getElementById('stats-knockout');
    if (knockout) knockout.onclick = () => this.onStatsKnockout?.();
    for (const pencil of document.querySelectorAll<HTMLElement>('.st-edit')) pencil.onclick = () => this.onProfileEdit?.();
    // The key card is only on the sheet where the player has one.
    const save = document.getElementById('key-save');
    // On `lost` that one key asks for a new one instead of saving a key this
    // browser does not hold — the card says so in the same breath, so the key
    // under it has to mean what the card just said.
    if (save) save.onclick = () => (this.keyView?.state === 'lost' ? this.onNewKey?.() : this.openKeySheet(false, 'stats'));
    const about = document.getElementById('key-info');
    if (about) about.onclick = () => this.openKeySheet(true);
    const fresh = document.getElementById('key-new');
    if (fresh) fresh.onclick = () => this.onNewKey?.();
    this.wireStatsRail();
    // Every figure on the card, and every figure in the text fallback under it.
    // One selector for both, because what a tap does is the same either way and
    // the fallback is the presentation least likely to be tried by hand.
    for (const tap of document.querySelectorAll<HTMLElement>('[data-stat]')) {
      const label = tap.dataset.stat ?? '';
      tap.onclick = () => this.explainStat(label);
      // The fallback's cells are not buttons, so they need the keys spelled out.
      if (tap.tagName !== 'BUTTON') {
        tap.onkeydown = event => {
          if (event.key !== 'Enter' && event.key !== ' ') return;
          event.preventDefault();
          this.explainStat(label);
        };
      }
    }
  }

  /** The toast under the card, and the handle that takes it away again. */
  private statsToast = 0;

  /**
   * What a figure counts, said from the bottom of the screen.
   *
   * A career card is a dozen numbers and about half of them are counting
   * something with a rule inside it — a hundred needs the wicket still
   * standing, a draw is not a loss, the highest score and the best unbeaten one
   * are different figures. None of that fits on the card, and a player who
   * cannot find out is left to infer it from a number that will not move.
   *
   * It goes away on its own because it is an aside, not a dialogue: nothing is
   * being asked, so nothing should have to be dismissed.
   */
  private explainStat(label: string) {
    const says = statsExplain(label);
    const toast = document.getElementById('stats-toast');
    if (!says || !toast) return;
    // Once per label per session. Counted per tap, one player prodding the same
    // figure six times would read as six players not understanding it; what is
    // worth knowing is how many sessions reached for an explanation at all, and
    // which figure they reached for. A label everybody taps is a label that is
    // not doing its job.
    trackOnce(`stats-tap-${label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`,
      `Asked what ${label} counts`);
    toast.innerHTML = `<b>${escape(label)}</b><span>${escape(says)}</span>`;
    // Off and on again, so a second tap while the first is still up replays the
    // rise rather than swapping the words inside a toast that is already there.
    toast.classList.remove('is-up');
    void toast.offsetWidth;
    toast.classList.add('is-up');
    window.clearTimeout(this.statsToast);
    this.statsToast = window.setTimeout(() => toast.classList.remove('is-up'), 4600);
  }

  /**
   * The rail: where it is put back to, what a swipe changes, and the dots.
   *
   * The keys under the cards send whichever card is in front, so what "in
   * front" means has to be a fact the screen keeps rather than something the
   * share key works out at the moment it is pressed — by then the rail may
   * have been redrawn twice.
   */
  private wireStatsRail() {
    const rail = document.getElementById('stats-rail');
    if (!rail || !rail.classList.contains('is-rail')) return;
    // No animation on the way back: this is not the player moving, it is the
    // screen being rebuilt underneath them, and it should look like nothing
    // happened at all.
    this.railTo(rail, this.statsAt, 'auto');
    rail.onscroll = () => {
      // Whichever card's middle is nearest the rail's middle. Dividing the
      // scroll by the rail's width would be the same thing only if a card were
      // as wide as the rail — and a card exactly as wide as the rail is a card
      // with nothing peeking past it, which is the one thing this must not be.
      const at = this.railAt(rail);
      if (at === this.statsAt || at < 0 || at >= this.statsCards.length + (this.koSlide ? 1 : 0)) return;
      // The rail was built so the card behind peeks past the edge, on the
      // argument that a player who can see there is something there will go and
      // look. That is a claim about behaviour and this is the only thing that
      // can say whether it was true.
      trackOnce('stats-swipe', 'Swiped to the other card');
      this.statsAt = at;
      this.statsShown = this.statsCards[at]?.facts ?? this.statsShown;
      // With Super Knockout's tab in front the foot's key plays it: there is no card of it to send.
      rail.closest('.mp-page')?.classList.toggle('on-knockout', at >= this.statsCards.length);
      for (const one of document.querySelectorAll<HTMLElement>('.mp-stage, .mp-hero')) {
        const on = Number(one.dataset.slide) === at;
        one.classList.toggle('is-on', on);
        if (one.classList.contains('mp-hero')) one.toggleAttribute('aria-hidden', !on);
      }
      for (const dot of document.querySelectorAll<HTMLElement>('.stats-dot')) {
        const on = Number(dot.dataset.slide) === at;
        dot.classList.toggle('is-on', on);
        dot.setAttribute('aria-selected', String(on));
        // Four modes scroll on one line: the picked tab is brought into the row.
        // Only the row moves: scrollIntoView would also scroll the page up to it.
        const row = dot.parentElement;
        if (on && row) {
          const left = dot.getBoundingClientRect().left - row.getBoundingClientRect().left + row.scrollLeft;
          if (left < row.scrollLeft) row.scrollTo({ left, behavior: 'smooth' });
          else if (left + dot.offsetWidth > row.scrollLeft + row.clientWidth) row.scrollTo({ left: left + dot.offsetWidth - row.clientWidth, behavior: 'smooth' });
        }
      }
    };
    for (const dot of document.querySelectorAll<HTMLButtonElement>('.stats-dot')) {
      dot.onclick = () => this.railTo(rail, Number(dot.dataset.slide), 'smooth');
    }
  }

  /** Which card is in front of the rail right now. */
  private railAt(rail: HTMLElement) {
    const middle = rail.scrollLeft + rail.clientWidth / 2;
    const slides = [...rail.querySelectorAll<HTMLElement>('.stats-slide')];
    let at = 0;
    let nearest = Infinity;
    slides.forEach((slide, i) => {
      const gap = Math.abs(slide.offsetLeft - rail.offsetLeft + slide.offsetWidth / 2 - middle);
      if (gap < nearest) { nearest = gap; at = i; }
    });
    return at;
  }

  /**
   * Puts a card in front. The scroll listener above does the rest.
   *
   * The last card is scrolled to its right edge rather than its left, because
   * that is where its snap point is: a rail only as long as its cards cannot
   * bring the last one's left edge to the left of the screen.
   */
  private railTo(rail: HTMLElement, at: number, behavior: ScrollBehavior) {
    const slides = [...rail.querySelectorAll<HTMLElement>('.stats-slide')];
    const slide = slides[at];
    if (!slide) return;
    const left = slide.offsetLeft - rail.offsetLeft;
    const end = at === slides.length - 1;
    rail.scrollTo({ left: end ? left + slide.offsetWidth - rail.clientWidth : left, behavior });
  }

  /** Hands the drawn picture to the sheet once it has been painted. */
  holdStatsPicture(url: string | null) {
    if (url) this.statsPictures.add(url);
  }

  /**
   * Lets go of every picture the cards minted — once nothing is still showing
   * one.
   *
   * The card has two homes and they can both be up at once: the page opened
   * from the innings card, with the board's own My Stats tab underneath it. A
   * picture revoked while the tab behind is still pointing at it leaves that
   * tab holding a broken image the moment the page comes down, so whichever of
   * the two closes second is the one that clears up.
   */
  private dropStatsPictures() {
    const showing = !this.$('stats-overlay').classList.contains('hidden')
      || !this.$('board-overlay').classList.contains('hidden');
    if (showing) return;
    for (const url of this.statsPictures) URL.revokeObjectURL(url);
    this.statsPictures.clear();
  }

  /**
   * What's new, over everything.
   *
   * The whole screen is redrawn on every card rather than the contents being
   * swapped, which is what restarts the bar's animation without a second
   * mechanism for restarting it: the bar is a CSS animation on an element that
   * did not exist a moment ago, so it always runs from the start.
   */
  private storyAt = 0;
  private storyWhere: StoriesWhere = 'intro';
  private storyHold = 0;
  /** The film playing in a story that is one, taken down with the story. */
  private storyFilm: Playing | null = null;
  /** The Dressing Room's stage, for the stories played on it: one for the run of them, put away with them. */
  private storyStage: StoryStage | null = null;
  /** What stops the card of Super Knockout's story now up (`playKnockoutStory`). */
  private storyScene: (() => void) | null = null;
  /**
   * A stroke's story asks the game to film it under the card (`Story.reel`),
   * and is told whether it can: only off the cover or after an innings, never
   * over one being played. `beat` hears the swipe, the ball met and each go
   * beginning again. Null stops it.
   */
  onStoryReel: ((shot: ReelShot | null, beat: (beat: ReelBeat) => void) => boolean) | null = null;
  /** The cameras' stories ask the game to film them the same way (`Story.show`), and are told whether it can. */
  onStoryShow: ((kind: CamShow | null, beat: (beat: ShowBeat) => void) => boolean) | null = null;
  /** What to do when the stories are finished with. The game decides. */
  onStoriesDone: (() => void) | null = null;
  /**
   * The way into what the stories are about (`Story.opens`). It is handed the
   * putting away of the stories and calls it once the room is up over them:
   * put away first, they would show whatever they close onto — Choose a mode —
   * for as long as the room takes to load.
   */
  onStoriesOpen: ((what: NonNullable<Story['opens']>, shown: () => void) => void) | null = null;

  /** How long one card holds before it moves on by itself. */
  static readonly STORY_MS = 7000;
  /** How long a film's still (reduced motion) stands, off the cover, before the stories go on to Choose a mode. */
  static readonly STILL_LEAVE_MS = 4000;
  /** A story's film fetched whole while the cover is up (`warmStories`), played from memory when it opens. */
  private storyVideo: { src: string; url: string | null } | null = null;

  private storyLocked = false;

  /** The cards this run plays: the whole update unless the caller says otherwise. */
  private storyRun: readonly Story[] = STORIES;

  stories(where: StoriesWhere, locked = false, run: readonly Story[] = STORIES) {
    this.storyWhere = where;
    this.storyLocked = locked;
    this.storyRun = run.length ? run : STORIES;
    this.storyAt = 0;
    // The recap's story told: against `recap-story-open` and `recap-story-later`.
    if (this.storyRun.some(one => one.sunset)) track('recap-story-shown', 'Told the year recap\u2019s story');
    this.drawStory();
  }

  private drawStory() {
    const overlay = this.$('whatsnew-overlay');
    this.storyFilm?.destroy(); this.storyFilm = null;
    overlay.innerHTML = storiesMarkup({
      at: this.storyAt, where: this.storyWhere, holdMs: HUD.STORY_MS, locked: this.storyLocked,
      careerKey: this.keyView, stories: this.storyRun,
    });
    overlay.classList.remove('hidden');
    this.viewport.classList.add('modal-open');
    this.$('whatsnew-next').onclick = () => this.stepStory(1);
    this.$('whatsnew-back').onclick = () => this.stepStory(-1);
    this.$('whatsnew-done').onclick = () => this.closeStories();
    this.$('whatsnew-done').focus();
    this.wireStoryKey();
    window.clearTimeout(this.storyHold);
    // A story carrying the key holds until it is left: one that moved itself
    // on would take the key away from under a thumb on its way to it.
    const story = this.storyRun[this.storyAt];
    // Always as wide as the screen. Where the room is taller than the film, it
    // is set down on the way out and the spare height goes above it, into the
    // dark it fades from. Where the room is wider — a phone with the browser's
    // bars on it — it is cut at the top and the foot instead, which are its
    // margins, never at the sides, where its words run nearly edge to edge.
    const film = document.getElementById('whatsnew-film');
    if ((story?.film || story?.video) && film) {
      const wide = film.clientWidth / Math.max(1, film.clientHeight) > FILM_ASPECT;
      // Measured across the whole room first; then cut to fill it, or shrunk to
      // the film's own shape so its fades land on its own edges.
      film.classList.add(wide ? 'is-cut' : 'is-fit');
      if (story.film) this.storyFilm = playFilm(film, story.film, { fit: wide ? 'xMidYMid slice' : 'xMidYMax meet' });
      else if (film instanceof HTMLVideoElement) {
        // Played once and held on its last frame; under reduced motion, that frame and nothing played.
        const still = matchMedia('(prefers-reduced-motion: reduce)').matches && !!story.still;
        // The film warmed on the cover (`warmStories`) plays from memory, with nothing to wait for.
        const warmed = this.storyVideo?.src === story.video ? this.storyVideo?.url : null;
        if (!still && warmed) film.src = warmed;
        if (still) { film.removeAttribute('src'); film.poster = story.still!; film.load(); }
        else void film.play().catch(() => { if (story.still) film.poster = story.still; });
        // Off the cover, the last card's film goes on to Choose a mode the moment it ends
        // (its still, under reduced motion, after a few seconds' look). From the board,
        // where there is nowhere to go on to, it plays round again until it is closed.
        if (this.storyWhere === 'intro' && storyHolds(this.storyAt, this.storyRun)) {
          const leave = () => { window.clearTimeout(this.storyHold); if (this.storiesOpen) this.closeStories(); };
          if (still) this.storyHold = window.setTimeout(leave, HUD.STILL_LEAVE_MS);
          else film.addEventListener('ended', leave, { once: true });
        } else if (!still) film.loop = true;
      }
    }
    const stage = document.getElementById('whatsnew-stage');
    const room = document.getElementById('whatsnew-room');
    if (story?.stage && stage && room) (this.storyStage ??= new StoryStage()).play(stage, room, story.stage);
    else { this.storyStage?.stop(); this.storyStage = null; }
    // A stroke's film is the game's own ground: everything else on it is put
    // out of sight while it plays, the card standing over the bare ground.
    const filmed = !!story?.reel && !!this.onStoryReel?.(story.reel, beat => {
      const sheet = overlay.querySelector('.whatsnew-sheet');
      if (!sheet) return;
      // Each put up afresh, so its animation runs again on every go.
      const up = (name: string) => { sheet.classList.remove(name); void (sheet as HTMLElement).offsetWidth; sheet.classList.add(name); };
      if (beat === 'cue') up('is-cueing');
      else if (beat === 'hit') up('is-hit');
      else sheet.classList.remove('is-cueing', 'is-hit');
    });
    if (!story?.reel) this.onStoryReel?.(null, () => {});
    // The batting cams' card, filmed the same way: the card follows the beat the show is on (`camsBeat`).
    const shown = !!story?.show && !!this.onStoryShow?.(story.show, beat => this.camsBeat(beat));
    if (!story?.show) this.onStoryShow?.(null, () => {});
    if (story?.show) this.camsSetUp(shown);
    this.viewport.classList.toggle('reel-on', filmed || shown);
    const sheet = overlay.querySelector('.whatsnew-sheet');
    sheet?.classList.toggle('is-filmed', filmed || shown);
    // The swipe and the call drawn the way round the game draws them for a left-hander.
    if (filmed) sheet?.classList.toggle('is-left', readHand() === 'left');
    // A card of Super Knockout's story: its piece fitted to the room it has and set going, stopped when it is left.
    this.storyScene?.(); this.storyScene = null;
    if (story?.scene && sheet instanceof HTMLElement) this.storyScene = playKnockoutStory(sheet, story.scene);
    // The year recap's card: its sky scaled as one to the room the screen leaves.
    else if (story?.sunset && sheet instanceof HTMLElement) this.storyScene = fitRecapStory(sheet);
    const later = document.getElementById('whatsnew-later');
    if (later) later.onclick = () => this.closeStories();
    const open = document.getElementById('whatsnew-open');
    if (open) open.onclick = () => {
      const go = this.onStoriesOpen;
      if (!go) { this.closeStories(); return; }
      // Held where it is while the room loads: no moving on, and no second press.
      window.clearTimeout(this.storyHold);
      (open as HTMLButtonElement).disabled = true;
      let shown = false;
      go(story!.opens!, () => { if (!shown && this.storiesOpen) { shown = true; this.closeStories('open'); } });
    };
    if (storyHolds(this.storyAt, this.storyRun)) return;
    this.storyHold = window.setTimeout(() => this.stepStory(1), story?.holdMs ?? HUD.STORY_MS);
  }

  /**
   * The batting cams' card made ready (`camsMarkup`): the pause menu copied in
   * from the real one, its Camera row lit and every other part dimmed, and
   * GOT IT wired. Where the game cannot film it — a story opened from the
   * board mid-innings, or less motion asked for — it opens on its last beat.
   */
  private camsSetUp(filmed: boolean) {
    const sheet = this.$('whatsnew-overlay').querySelector<HTMLElement>('.is-cams');
    if (!sheet) return;
    const got = document.getElementById('whatsnew-got');
    if (got) got.onclick = () => this.closeStories('got');
    const host = sheet.querySelector<HTMLElement>('.cams-pause')!;
    const copy = this.$('pause-sheet').cloneNode(true) as HTMLElement;
    for (const node of [copy, ...copy.querySelectorAll<HTMLElement>('[id]')]) node.removeAttribute('id');
    copy.setAttribute('inert', '');
    copy.classList.add('cams-sheet');
    copy.querySelector('.pause-mode')!.textContent = 'The Blast';
    copy.querySelector('.pause-state')!.textContent = '42/1 · 3.2 overs';
    copy.dataset.tone = 'blast';
    // The Camera row and its label lit together, in the coachmarks' outline.
    const picks = copy.querySelector('.camera-picks');
    if (picks) {
      const lit = document.createElement('div');
      lit.className = 'cams-lit';
      const label = picks.previousElementSibling;
      picks.before(lit);
      if (label?.classList.contains('pause-label')) lit.append(label);
      lit.append(picks);
      const tag = document.createElement('span');
      tag.className = 'cams-pause-tag';
      tag.innerHTML = `NEW · ${CAMERAS.length} CAMS<i></i>`;
      lit.append(tag);
    }
    host.replaceChildren(copy);
    if (!filmed) this.camsBeat({ beat: 'where' });
  }
  /** The beat the batting cams' show is on, put on the card. */
  private camsBeat(beat: ShowBeat) {
    const sheet = this.$('whatsnew-overlay').querySelector<HTMLElement>('.is-cams');
    if (!sheet) return;
    if (sheet.dataset.beat !== beat.beat) sheet.dataset.beat = beat.beat;
    if (beat.box) {
      // In the canvas's pixels; the card may stand off the canvas's left edge in the desktop column.
      const canvas = this.viewport.querySelector('canvas')?.getBoundingClientRect(), card = sheet.getBoundingClientRect();
      const dx = canvas ? canvas.left - card.left : 0, dy = canvas ? canvas.top - card.top : 0;
      sheet.style.setProperty('--spot-x', `${beat.box.x + dx}px`);
      sheet.style.setProperty('--spot-y', `${beat.box.y + dy}px`);
      sheet.style.setProperty('--spot-w', `${beat.box.w}px`);
      sheet.style.setProperty('--spot-h', `${beat.box.h}px`);
      sheet.classList.add('has-spot');
    }
    if (beat.kph !== undefined) {
      const gauge = sheet.querySelector<HTMLElement>('.cams-gauge')!;
      const was = gauge.querySelector('.cams-kph')!.textContent;
      // The last reading steps down into the log as the next comes up.
      if (beat.go && was && was !== '0') {
        const chip = document.createElement('span');
        chip.textContent = was;
        sheet.querySelector('.cams-log')!.append(chip);
      }
      gauge.querySelector('.cams-kph')!.textContent = String(beat.kph);
      gauge.style.setProperty('--to', String(Math.min(1, beat.kph / 170)));
      replayClass(gauge, 'is-reading');
    }
    if (beat.beat === 'where') {
      // The pause menu fitted to the room between the eyebrow and the words.
      requestAnimationFrame(() => {
        const host = sheet.querySelector<HTMLElement>('.cams-pause'), copy = host?.firstElementChild as HTMLElement | null;
        if (!host || !copy) return;
        const scale = Math.min(1, host.clientHeight / Math.max(1, copy.scrollHeight), host.clientWidth / Math.max(1, copy.offsetWidth));
        copy.style.setProperty('--fit', String(scale));
      });
      document.getElementById('whatsnew-got')?.focus({ preventScroll: true });
    }
  }

  /** The key under the picture, which ends where every other one does. */
  private wireStoryKey() {
    const save = document.getElementById('whatsnew-key-save');
    if (save) save.onclick = () => this.openKeySheet(false, 'story');
    const make = document.getElementById('whatsnew-key-make');
    if (make) make.onclick = () => this.onNewKey?.();
  }

  /**
   * The key under the picture, redrawn from what is true now.
   *
   * Making a key or bringing a record back happens in a sheet standing over
   * the story, and the story underneath would otherwise still be offering to
   * make the key that was just made.
   */
  redrawStoryKey() {
    const slot = document.getElementById('whatsnew-keyslot');
    if (!slot || !this.storiesOpen) return;
    slot.innerHTML = storyKeyMarkup(this.keyView);
    this.wireStoryKey();
  }

  /** Forward off the last card is the way out, the same as the key under it. */
  private stepStory(by: number) {
    const next = this.storyAt + by;
    if (next >= this.storyRun.length) return this.closeStories();
    this.storyAt = Math.max(0, next);
    this.drawStory();
  }

  get storiesOpen() { return !this.$('whatsnew-overlay').classList.contains('hidden'); }

  /**
   * The wait for a moment, under the score bar: see Nearing.ts. `next` is the
   * wait after the ball just played, `end` how the one before it came off.
   * A card coming off is given its moment — filled and burst, or crossed out —
   * before whatever comes next goes up in its place.
   */
  private nearingUp: Nearing | null = null;
  private nearingNext = 0;
  nearing(next: Nearing | null, end: NearingEnd | null) {
    const card = this.$('nearing');
    window.clearTimeout(this.nearingNext);
    const up = (n: Nearing | null) => {
      this.nearingUp = n;
      if (!n) { card.className = 'nearing hidden'; card.innerHTML = ''; return; }
      card.className = `nearing is-${n.kind}`;
      card.removeAttribute('style');
      card.innerHTML = nearingMarkup(n);
      applyNearing(card, n, null);
      void card.getBoundingClientRect();
      card.classList.add('is-in');
    };
    const was = this.nearingUp;
    if (end && was) {
      this.nearingUp = null;
      endNearing(card, was, end);
      this.nearingNext = window.setTimeout(() => up(next), end.how === 'reached' ? 900 : 1500);
      return;
    }
    if (next && was?.kind === next.kind && !card.classList.contains('hidden')) {
      applyNearing(card, next, was);
      this.nearingUp = next;
      return;
    }
    up(next);
  }


  /** The stories' stage made ahead, while the cover is up, so the first story does not open on an empty room. */
  /** Only for an update told on the room's stage: building it for nothing costs a phone its first seconds. */
  warmStories() {
    if (STORIES.some(one => one.stage)) (this.storyStage ??= new StoryStage()).warm();
    // A film is fetched whole into memory, so it opens playing rather than buffering.
    const video = STORIES.find(one => one.video)?.video;
    if (!video || this.storyVideo) return;
    const held = this.storyVideo = { src: video, url: null as string | null };
    void fetch(video).then(r => (r.ok ? r.blob() : null)).then(blob => { if (blob) held.url = URL.createObjectURL(blob); }).catch(() => { /* Then it streams, as before. */ });
  }

  /** `open` when the way in put them away, which is counted apart from leaving. */
  closeStories(how: 'leave' | 'open' | 'got' = 'leave') {
    window.clearTimeout(this.storyHold);
    this.storyFilm?.destroy(); this.storyFilm = null;
    this.storyStage?.stop(); this.storyStage = null;
    this.storyScene?.(); this.storyScene = null;
    this.onStoryReel?.(null, () => {}); this.onStoryShow?.(null, () => {}); this.viewport.classList.remove('reel-on');
    // Which card they were standing on when they left. Opening was already
    // counted and answers nothing on its own: three cards read to the end and
    // three cards abandoned on the first look identical from the other side,
    // and they mean opposite things about whether the update introduced itself.
    // `is-last` rather than a number, because the count will change and a
    // dashboard comparing "left on 3" across two updates would be comparing
    // the middle of one with the end of the other.
    // The way in is counted on its own, by the card it was taken from: it is
    // what the stories are for, and counted as leaving it would read as a skip.
    // The batting cams' card is one card, so the counts below cannot say how far into it a player got:
    // GOT IT at the end (`cams-got-it`), or the close key on the beat they were on (`cams-left-speed`).
    const cams = this.$('whatsnew-overlay').querySelector<HTMLElement>('.is-cams');
    if (cams) track(how === 'got' ? 'cams-got-it' : `cams-left-${cams.dataset.beat}`, 'How far the batting cams story was watched');
    // The recap's story put away without opening it: LATER or the close key (`recap-story-open` is the other way off).
    if (how !== 'open' && this.storyRun[this.storyAt]?.sunset) track('recap-story-later', 'Put the year recap\u2019s story away');
    if (how === 'open') track(`whatsnew-open-${this.storyAt + 1}`, 'Took the way in from a What\u2019s new story');
    else track(this.storyAt >= this.storyRun.length - 1 ? 'whatsnew-read-all' : `whatsnew-left-${this.storyAt + 1}`,
      'How far the What\u2019s new stories were read');
    this.$('whatsnew-overlay').classList.add('hidden');
    this.$('whatsnew-overlay').innerHTML = '';
    const stacked = ['board-overlay', 'stats-overlay', 'end', 'end-survive', 'modes', 'pause-overlay']
      .some(id => !this.$(id).classList.contains('hidden'));
    this.viewport.classList.toggle('modal-open', stacked);
    const done = this.onStoriesDone;
    this.onStoriesDone = null;
    done?.();
  }

  get statsOpen() { return !this.$('stats-overlay').classList.contains('hidden'); }

  /** What the page's back key does. The game decides where back is. */
  onStatsBack: (() => void) | null = null;

  closeStats() {
    if (this.onStatsBack) return this.onStatsBack();
    this.dropStats();
  }

  /** Puts the page away and hands the screen back to whatever was under it. */
  dropStats() {
    window.clearTimeout(this.statsToast);
    this.$('stats-overlay').classList.add('hidden');
    this.$('stats-overlay').innerHTML = '';
    this.statsShown = null;
    this.statsCards = [];
    this.statsAt = 0;
    // The pictures were minted for this sheet and nothing else is holding them.
    this.dropStatsPictures();
    // The board is usually still underneath, and the darkened ground only lifts
    // when nothing is left standing on it.
    const stacked = ['board-overlay', 'end', 'end-survive', 'modes', 'pause-overlay', 'tutorial-done']
      .some(id => !this.$(id).classList.contains('hidden'));
    this.viewport.classList.toggle('modal-open', stacked);
    if (!this.$('board-overlay').classList.contains('hidden')) {
      document.getElementById('board-tab-mine')?.focus();
    } else if (this.$('end-survive').classList.contains('hidden')) {
      this.$('board').focus();
    }
  }

  /**
   * Sends the career out as a picture.
   *
   * Both keys draw the same card; the story one stands it on the cover art in a
   * 9:16 frame with the address painted on, because a picture in a story is a
   * picture and no text travels with it.
   *
   * The WhatsApp caption carries the playable link, which is the whole
   * difference between a brag and an invitation — a thread full of somebody's
   * numbers is a thread where nobody can go and beat them. Where the browser
   * will not hand a file to another app, the wa.me link still opens WhatsApp
   * with that text, so the link survives even when the picture cannot.
   */
  /**
   * One key, one picture, and the phone's own sheet to choose where it goes.
   *
   * It was two — one wearing WhatsApp's mark and one Instagram's — which named
   * two destinations out of the dozen the share sheet offers and made the card
   * look like it belonged to them. The sheet is already the chooser; a screen
   * that chooses first is a screen doing the sheet's job worse.
   *
   * The tall picture rather than the square one, because one asset has to work
   * in both places: nine by sixteen posts as a story untouched and still reads
   * in a chat, where a square card posted as a story is a square card with grey
   * above and below it.
   */
  private async shareStats() {
    const facts = this.statsShown;
    if (!facts) return;
    track('stats-brag', 'Bragged about the career card');
    await this.shareCareer(facts, this.$('stats-status'));
  }

  /**
   * One career card out as a picture, saying how it went in `status`: My
   * Stats' SHARE MY CARD, and Level Up's SHARE STATS CARD with the card the
   * innings has just turned.
   */
  async shareCareer(facts: StatsFacts, status: HTMLElement) {
    const url = gameLink();
    const lead = facts.hero[0] ?? { label: 'runs', value: 0 };
    const caption = statsStoryText(lead, facts.innings, url);
    if (!canShareImage()) {
      // No file can leave this browser, so the picture cannot go anywhere the
      // player chooses. WhatsApp's own link still carries the words and the
      // address, which is more use than a file in a downloads folder.
      window.open(statsWhatsappLink(lead, facts.innings, url), '_blank', 'noopener');
      return;
    }
    try {
      const picture = await statsStoryImage(facts, url);
      const file = new File([picture], statsFileName('story'), { type: 'image/jpeg' });
      await navigator.share({ files: [file], text: caption });
    } catch (error) {
      // A cancelled sheet is the player changing their mind, not a failure.
      if (error instanceof DOMException && error.name === 'AbortError') return;
      status.textContent = 'Could not open the share sheet. Saving the picture instead.';
      status.classList.remove('hidden');
      await this.saveStats(facts, url, caption, status);
    }
  }

  /** No share sheet: put the picture in the downloads folder and say so. */
  private async saveStats(facts: StatsFacts, url: string, caption: string, status: HTMLElement) {
    try {
      const picture = await statsStoryImage(facts, url);
      const href = URL.createObjectURL(picture);
      const link = document.createElement('a');
      link.href = href; link.download = statsFileName('story');
      link.click();
      setTimeout(() => URL.revokeObjectURL(href), 10_000);
      status.textContent = `Card saved. Post it with: ${caption}`;
    } catch {
      status.textContent = 'Could not build the picture on this browser.';
    }
    status.classList.remove('hidden');
  }

  /**
   * Whether this build plays both modes.
   *
   * It used to decide whether the tab row was drawn at all — one mode, one
   * board, and a row of tabs over it would be two names for one thing. The row
   * now carries the player's own card as well, which exists in every build, so
   * it is always drawn and this only decides whether the *other* game is on it.
   */
  private bothModes = false;
  showBoardTabs(on: boolean) { this.bothModes = on; }
  /**
   * Whether the Test Marathon's tab is on the row. Only where the mode can be
   * reached: until it launches that is a session that came in on
   * `?mode=marathon`, and a tab for a mode nobody can play would be a door
   * painted on a wall.
   */
  private marathonTab = false;
  showMarathonTab(on: boolean) { this.marathonTab = on; }
  /** Super10's tab on the boards and its PLAY card on Choose a mode, where the mode can be reached (`SUPER10_OPEN`). */
  private super10Tab = false;
  showSuper10Tab(on: boolean) {
    this.super10Tab = on;
    this.$('mode-super10').classList.toggle('hidden', !on);
    // Its poster on the rail goes with it, and its dot.
    this.$('mode-super10-poster').classList.toggle('hidden', !on);
    this.viewport.querySelector('.ms-pager .is-super10')?.classList.toggle('hidden', !on);
  }
  /**
   * The year recap's card under the rail (`#modes-recap`), in December once the
   * player has a year to look back on. It takes Super Knockout's card's slot:
   * Knockout is still on the rail as its poster, and two cards under the rail
   * pushed the recap's below the fold (the owner's word, 1 December 2026).
   * The same card for every player; one under the line finds out by opening
   * it (`openRecapEarly`).
   */
  showRecapCard(on: boolean) {
    this.recapCard = on;
    this.$('modes-recap-slot').classList.toggle('hidden', !on);
    this.$('mode-knockout-card').classList.toggle('hidden', on || !this.knockoutOpen);
    this.recapCardSeen();
  }
  /**
   * The recap's card on screen, once a visit: against `recap-card-open`, how
   * many who see it tap it. It can go up after Choose a mode has (the store
   * answering late), so both ask.
   */
  private recapCardSeen() {
    if (this.recapCard && !this.$('modes').classList.contains('hidden')) trackOnce('recap-card-seen', 'Saw the year recap\u2019s card');
  }
  /**
   * The screen behind the story and the card for a player under the line (`recapEarlyMarkup`):
   * over the page, with one key to play and LATER. Hands back what puts it away.
   */
  openRecapEarly(kind: EarlyKind, on: { play: () => void; close: () => void }): () => void {
    const layer = document.createElement('div');
    layer.className = 'recap-early';
    layer.innerHTML = recapEarlyMarkup(kind);
    this.viewport.append(layer);
    const sheet = layer.firstElementChild as HTMLElement;
    const unfit = fitRecapStory(sheet);
    let gone = false;
    const away = () => { if (gone) return; gone = true; unfit(); removeEventListener('keydown', key, true); layer.remove(); };
    const key = (event: KeyboardEvent) => { if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); away(); on.close(); } };
    addEventListener('keydown', key, true);
    layer.querySelector('#recap-early-play')?.addEventListener('click', () => { away(); on.play(); });
    for (const id of ['#recap-early-later', '#recap-early-x']) layer.querySelector(id)?.addEventListener('click', () => { away(); on.close(); });
    (layer.querySelector('#recap-early-play') as HTMLElement | null)?.focus({ preventScroll: true });
    return away;
  }
  /**
   * Super Knockout on Choose a mode (Figma "Super Knockout · Final", K1): its
   * poster on the rail between the Marathon and Survival, Super10's poster
   * moved to the front of the rail, and its card under the rail in Super10's
   * card's place. Where it is not open the screen is as it was.
   */
  private knockoutOpen = false;
  /** The year recap's card is up under the rail, in the Knockout card's slot. */
  private recapCard = false;
  showKnockout(on: boolean) {
    this.knockoutOpen = on;
    this.$('mode-knockout-poster').classList.toggle('hidden', !on);
    this.viewport.querySelector('.ms-pager .is-knockout')?.classList.toggle('hidden', !on);
    this.$('mode-knockout-card').classList.toggle('hidden', !on || this.recapCard);
    if (!on) return;
    this.$('mode-super10').classList.add('hidden');
    const rail = this.$('modes-rail'), pager = this.viewport.querySelector('.ms-pager');
    rail.prepend(this.$('mode-super10-poster'));
    const dot = pager?.querySelector('.is-super10');
    if (pager && dot) pager.prepend(dot);
  }
  /** Super Knockout's home (K2) over Choose a mode, with this browser's practice rooms; null puts it away. */
  private koPoster: KnockoutPoster | null = null;
  /** Super Knockout's home is up. */
  get knockoutHomeOpen() { return !this.$('knockout-home').classList.contains('hidden'); }
  knockoutHome(tally: KnockoutTally | null, career: KnockoutHomeCareer | null = null, board = false) {
    const home = this.$('knockout-home');
    const opening = !!tally && home.classList.contains('hidden');
    home.classList.toggle('hidden', !tally);
    this.koPoster ??= new KnockoutPoster(this.$('ko-home-air') as HTMLCanvasElement);
    if (!tally) { this.koPoster.stop(); home.classList.remove('is-lit'); return; }
    // The poster comes on each time the home is opened: the floodlights strike, the mark lands, then the air moves.
    if (opening) { replayClass(home, 'is-lit'); this.koPoster.start(); }
    // Matches with friends that counted are the card's figures once there are any (K2); until then, this browser's practice rooms.
    const counted = !!career && career.played > 0;
    this.$('ko-home-played').textContent = String(counted ? career!.weekPoints : tally.played);
    this.$('ko-home-played-label').textContent = counted ? 'Points this week' : 'Practice rooms';
    this.$('ko-home-best').textContent = counted ? (career!.bestPlace ? `#${career!.bestPlace}` : '–') : tally.best ? `#${tally.best}` : '–';
    this.$('ko-home-wins').textContent = String(counted ? career!.wins : tally.wins);
    this.$('ko-home-note').textContent = counted ? `${career!.played} ${career!.played === 1 ? 'match' : 'matches'} with friends counted` : 'Practice is you and eleven subs: no points.';
    // The card opens the Knockout leaderboard where there is one.
    const card = this.$('ko-home-figures') as HTMLButtonElement;
    card.disabled = !board; card.classList.toggle('is-open', board);
    if (!opening) return;
    home.querySelector('.ko-scroll')?.scrollTo({ top: 0 });
    const hero = this.$('ko-friends') as HTMLButtonElement;
    (hero.disabled ? this.$('ko-quick') as HTMLButtonElement : hero).focus({ preventScroll: true });
  }
  /** How Super Knockout works (K2b), over whatever opened it. */
  knockoutRules(open: boolean) {
    const rules = this.$('knockout-rules');
    rules.classList.toggle('hidden', !open);
    if (open) { rules.querySelector('.ko-scroll')?.scrollTo({ top: 0 }); (this.$('ko-rules-quick') as HTMLButtonElement).focus({ preventScroll: true }); }
  }
  get knockoutScreenOpen() { return !this.$('knockout-home').classList.contains('hidden') || !this.$('knockout-rules').classList.contains('hidden'); }
  /** What a tab does. The game decides, because the rows are the game's. */
  onBoardTab: ((tab: SheetTab) => void) | null = null;
  /** Boards the mode menu also offers that are screens of their own, and what a tap on one does. */
  boardAlso: readonly BoardAlso[] = [];
  onBoardAlso: ((id: string) => void) | null = null;
  /** What the sheet's What's New key does. */
  onBoardStories: (() => void) | null = null;
  /** The same, for the row of ladders inside one mode. */
  onLadderTab: ((ladder: LadderTab) => void) | null = null;

  /**
   * The game whose board the card was reached from.
   *
   * A build that plays one mode takes the other mode's tab off the row, and on
   * the card's own tab that used to take both of them off — leaving My Stats
   * standing alone with no way back to the board it was opened from. The row is
   * the only way between these screens, so the one game this build has stays on
   * it wherever the player is standing.
   */
  private lastGame: BoardTab = 'classic';

  private sheet(markup: string, tab: SheetTab, ladder: LadderTab, actions = '') {
    const overlay = this.$('board-overlay');
    const surviving = tab === 'survive';
    // The card's tab has no ladders under it: a career is one thing and there
    // is nothing to re-sort. The row is dropped rather than drawn empty, or the
    // sheet would keep a gap where the player's eye expects a control.
    // Rivals is the same: one board, not a mode, so no ladders either.
    const mine = tab === 'mine';
    const flat = flatTab(tab);
    const marathon = tab === 'marathon';
    if (tab === 'classic' || tab === 'survive') this.lastGame = tab;
    // The tabs and the sheet are one column, so the sheet can still have the
    // rest of the screen and scroll inside it.
    //
    // Two rows of them, and the second exists whether or not the first does:
    // the ladders inside a mode are this mode's ladders, so a build that plays
    // one mode still has a career and still has a card, while a build that
    // plays both needs the row above to get between them. The Marathon's
    // second row is its own two ladders rather than a career's.
    const ladders = flat ? '' : marathon ? marathonLaddersMarkup(ladder as MarathonLadder) : ladderTabsMarkup(tab as BoardTab, ladder);
    const tabs = `${boardTabsMarkup(tab)}${ladders}`;
    // The keys stand under the sheet rather than inside it. They are what to do
    // next, which is not a fact about a leaderboard — sealed into its foot they
    // read as part of the board, and a board with a PLAY AGAIN in it is a board
    // nobody can tell where it ends.
    overlay.innerHTML = `<div class="board-stack${mine ? ' is-mine' : ''}">${tabs}${markup}${actions}</div>`;
    for (const other of BOARD_TABS) {
      const key = document.getElementById(other.id);
      if (!key) continue;
      // The Marathon's tab only where the mode can be reached; and a build
      // that plays one of the other two takes the other one's tab off the row,
      // keeping the game it plays wherever the player is standing.
      if (other.tab === 'marathon' ? !this.marathonTab
        : other.tab === 'super10' ? !this.super10Tab
        : other.tab !== 'mine' && !this.bothModes && other.tab !== this.lastGame) { key.remove(); continue; }
      key.onclick = () => { if (other.tab !== tab) this.onBoardTab?.(other.tab); };
    }
    if (!flat) {
      const keys: readonly { key: string }[] = marathon ? MARATHON_LADDERS : laddersOf(tab as BoardTab);
      for (const other of keys) {
        this.$(`board-ladder-${other.key}`).onclick = () => {
          if (other.key !== ladder) this.onLadderTab?.(other.key);
        };
      }
    }
    // The ladder strip scrolls sideways where the tabs do not fit, and the
    // sheet is drawn whole every time — so without this, opening the card on a
    // narrow phone puts the tab you are standing on off the right-hand edge and
    // the strip looks like it has forgotten which one is live. Its own
    // `scrollLeft` rather than `scrollIntoView`, which would move the page too.
    if (!flat) {
      const live = this.$(`board-ladder-${ladder}`);
      const strip = live.parentElement;
      if (strip) strip.scrollLeft = live.offsetLeft - (strip.clientWidth - live.clientWidth) / 2;
    }
    overlay.classList.remove('hidden');
    this.viewport.classList.add('modal-open');
    // The backdrop is the whole overlay, so a click that lands on the sheet is
    // not a click on the way out.
    overlay.onclick = event => { if (event.target === overlay) this.closeBoard(); };
    // The card's tab has no X: the row of tabs above it is the way out, and a
    // cross inside a tab would be a way out of the tab to the same tab.
    const close = document.getElementById('board-close');
    if (close) close.onclick = () => this.closeBoard();
    // The way into the stories for somebody who never saw them, or who saw them
    // and wants another look. It sits beside the close key on every sheet.
    const news = document.getElementById('board-new');
    if (news) news.onclick = () => this.onBoardStories?.();
    // The sheet's own keys, when it is carrying them. They are the card's keys
    // under different ids, so they do the same things.
    const keySave = document.getElementById('key-toast-save');
    if (keySave) keySave.onclick = () => this.openKeySheet(false, 'toast');
    const keyShut = document.getElementById('key-toast-close');
    if (keyShut) keyShut.onclick = () => this.keyToast(null);
    const backGo = document.getElementById('board-restore-go');
    if (backGo) backGo.onclick = () => this.onRestoreOpen?.('board');
    const backShut = document.getElementById('board-restore-close');
    if (backShut) {
      backShut.onclick = () => {
        document.getElementById('board-restore-go')?.closest('.restore-panel')?.remove();
        this.onRestoreDismiss?.();
      };
    }
    const again = document.getElementById('board-again');
    if (!again) {
      // No keys on this sheet, so the focus goes to the way out — and the card's
      // tab has no X, which is why this is looked up rather than assumed. It was
      // assumed, and the throw took the rest of this method with it: the picture
      // was painted by a call that never came back, so the card's own tab sat on
      // "Drawing your card…" for good.
      const way = document.getElementById('board-close') ?? document.getElementById(`board-tab-${tab}`);
      way?.focus();
      return;
    }
    again.onclick = () => { this.closeBoard(); this.$(surviving ? 'survive-again' : 'again').click(); };
    if (surviving) {
      // The Test card offers the picker rather than the share keys, so the
      // sheet standing in for it offers the same thing — and drops it on a
      // build where the card has no picker to offer either.
      const modes = this.$('board-modes');
      if (this.$('survive-modes').classList.contains('hidden')) modes.remove();
      else modes.onclick = () => { this.closeBoard(); this.$('survive-modes').click(); };
    } else if (tab === 'marathon') {
      // The Marathon is reached by a link that locks the mode, so its card has
      // no picker to send anybody to; and it has no share picture yet.
      document.getElementById('board-modes')?.remove();
    } else {
      this.$('board-share').addEventListener('click', () => void this.shareScore());
    }
    again.focus();
  }
  get boardOpen() { return !this.$('board-overlay').classList.contains('hidden'); }
  /**
   * What the cover's board widget says, once there is something to say: the
   * board's leader while the player has no best of their own, and their best
   * and place once they have — rewritten in place, without the screen being
   * rebuilt.
   */
  coverBoard(view: CoverBoard | CoverBoard[]) {
    this.coverLines = (Array.isArray(view) ? view : [view]).filter(Boolean);
    this.coverLine = 0;
    this.drawCoverLine(false);
    this.turnCoverLines();
  }
  /**
   * The live line: the widget turns over to its next line every three and a
   * half seconds, crossfading, and holds still while a finger is on it. Not
   * while the cover is away, nor for a page asked to keep still — that gets
   * the first line and nothing else.
   */
  private coverLines: CoverBoard[] = [];
  /** Whether the line in front of the cover's widget is of this kind. */
  coverLineIs(kind: CoverBoard['kind']) { return this.coverLines[this.coverLine]?.kind === kind; }
  private coverLine = 0;
  private coverTurning = 0;
  private coverHeld = false;
  private turnCoverLines() {
    if (this.coverTurning || this.coverLines.length < 2) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const widget = this.viewport.querySelector('#cover-board');
    widget?.addEventListener('pointerdown', () => { this.coverHeld = true; });
    for (const end of ['pointerup', 'pointercancel', 'pointerleave']) widget?.addEventListener(end, () => { this.coverHeld = false; });
    this.coverTurning = window.setInterval(() => {
      if (this.coverHeld || document.hidden || this.coverLines.length < 2 || this.$('intro').classList.contains('hidden')) return;
      this.coverLine = (this.coverLine + 1) % this.coverLines.length;
      this.drawCoverLine(true);
    }, 3500);
  }
  private drawCoverLine(fade: boolean) {
    const text = this.viewport.querySelector<HTMLElement>('.cover-best-text');
    const line = this.coverLines[this.coverLine];
    if (!text || !line) return;
    const widget = this.viewport.querySelector('#cover-board');
    widget?.classList.toggle('is-challenge', line.kind === 'challenge');
    // The weekly line wears the race's mini podium where the trophy stands (Figma R3).
    const week = line.kind === 'week';
    if (widget && widget.classList.contains('is-week') !== week) {
      widget.classList.toggle('is-week', week);
      const badge = widget.querySelector('.cover-best-trophy');
      if (badge) badge.innerHTML = week ? coverPodiumMarkup(line.week) : icon('trophy');
    }
    if (widget) (widget as HTMLElement).dataset.line = line.kind;
    if (!fade) { text.innerHTML = coverBoardLines(line); return; }
    text.classList.add('is-turning');
    window.setTimeout(() => {
      text.innerHTML = coverBoardLines(line);
      text.classList.remove('is-turning');
    }, 200);
  }
  /** The cover's profile chip, redrawn for the player as they are now: named, re-kitted, or a guest. */
  coverProfile(player: Player | null) {
    const chip = this.viewport.querySelector('#cover-profile');
    if (chip) chip.outerHTML = profileChip(player);
  }
  /** Puts the sheet away and hands the screen back to whatever was under it. */
  closeBoard() {
    this.dropPlayer();
    this.$('board-overlay').innerHTML = '';
    this.$('board-overlay').className = 'modal-overlay hidden';
    this.boardShown = null;
    this.weekShown = null;
    // The first key is laid over the board and belongs to it. Left behind it
    // would stand on the cover with nothing underneath it to explain it.
    this.keyToast(null);
    // The next open of the board starts at the front of the rail again.
    this.statsCards = [];
    this.statsAt = 0;
    this.dropStatsPictures();
    // The pause card and the innings card are both modals in their own right, so
    // the darkened ground only lifts if the board was the last thing on it.
    const stacked = ['end', 'end-survive', 'modes', 'pause-overlay', 'tutorial-done']
      .some(id => !this.$(id).classList.contains('hidden'));
    this.viewport.classList.toggle('modal-open', stacked);
    // In Survive the hud row is not on screen while the card is, so there is
    // nothing there to hand the focus back to.
    if (this.$('end-survive').classList.contains('hidden')) this.$('board').focus();
  }
  score(score: ScoreManager) {
    this.$('runs').textContent = String(score.runs);
    this.$('wickets').textContent = String(score.wickets);
    this.$('total').setAttribute('aria-label', `${score.runs} for ${score.wickets}`);
    this.$('overs').textContent = score.overs;
    const last = score.history.at(-1);
    const last$ = this.$('last');
    last$.textContent = last ? last.isWicket ? 'W' : String(last.runs) : '–';
    last$.setAttribute('aria-label', last ? last.isWicket ? 'Out' : `${last.runs} off the last ball` : 'No ball bowled yet');
    last$.className = `bug-last ${last?.isWicket ? 'wicket-color' : last && last.runs >= 4 ? 'boundary-color' : ''}`;
    // Super Knockout's shorter scoreboard: which over of five, and this over ball by ball.
    if (!document.body.classList.contains('knockout-mode')) return;
    const bowled = score.history.length;
    this.$('overs-label').textContent = oversWord(bowled);
    const from = bowled ? Math.floor((bowled - 1) / 6) * 6 : 0;
    [...this.$('ko-over').children].forEach((cell, i) => {
      const at = from + i, ball = score.history[at], free = this.koFree.has(at);
      cell.textContent = ball ? ball.isWicket ? 'W' : ball.runs ? String(ball.runs) : '·' : free ? 'FH' : '';
      const kind = !ball ? '' : ball.isWicket ? 'is-out' : ball.runs >= 4 ? 'is-boundary' : 'is-ball';
      (cell as HTMLElement).className = `${kind}${free ? ' is-free' : ''}${free && !ball ? ' is-next' : ''}`.trim();
    });
  }
  /** The balls of this innings that were the player's free hits, by index, and the one still to come. */
  private koFree = new Set<number>();
  /**
   * Super Knockout's free hit (`free-hit.ts`): the index of the player's ball
   * when it is the free hit, given as the bowler sets off for it, or null once
   * it is dead; and whether they have one still to come this over. From his
   * first stride FH stands in its slot, the screen's edges glow cyan and the
   * line under the pitch says FREE HIT (`phase`); the slot keeps a cyan edge
   * once played. `fresh` forgets the innings before.
   */
  knockoutFreeHit(next: number | null, fresh = false, ahead = false) {
    if (fresh) this.koFree.clear();
    if (next !== null) this.koFree.add(next);
    this.viewport.classList.toggle('ko-fh-next', next !== null);
    this.viewport.classList.toggle('ko-fh-ahead', ahead && next === null);
  }
  start(surviving = false, marathon = false) {
    document.body.classList.remove('tutorial-active', 'start-screen');
    document.body.classList.add('innings-active');
    document.body.classList.toggle('survive-mode', surviving);
    // The Marathon keeps the Blast's scoreboard — a total and the wickets, with
    // no target to chase — and Survival's meter.
    document.body.classList.toggle('marathon-mode', marathon);
    this.marathon = marathon;
    // The Marathon's second meter: settling, then confidence. Drawn by `settling`.
    this.$('settle').classList.add('hidden');
    // The speed gun, in the Marathon first: nothing up until a ball is bowled.
    this.$('speed-gun').classList.remove('is-on');
    this.$('speed').textContent = '';
    this.viewport.classList.remove('modal-open');
    this.viewport.classList.remove('hurt-on');
    // The pause sheet is put away below without `pause(false)` when RESTART or
    // CHANGE MODE leaves it, and the keys it stood aside from stayed hidden all
    // the next innings: the pause key with them.
    this.viewport.classList.remove('pause-open');
    // Both full-screen overlays put the hud row away while they are up.
    this.viewport.classList.remove('picking-mode', 'result-open');
    ['intro', 'end', 'end-survive', 'pause-overlay', 'result', 'coach', 'tutorial-done', 'modes']
      .forEach(id => this.$(id).classList.add('hidden'));
    this.$('survive-card').classList.toggle('hidden', !surviving);
    // The share keys belong to the classic innings: the picture they draw is a
    // five-over scorecard and there is no Test one to draw yet. The board key
    // works in both, because each mode now has a ladder of its own behind it
    // and the key opens whichever one is being played.
    (this.$('share') as HTMLButtonElement).disabled = surviving || marathon;
    (this.$('board') as HTMLButtonElement).disabled = false;
    this.viewport.classList.add('playing'); (this.$('pause') as HTMLButtonElement).disabled = false;
    this.$('phase-label').classList.remove('hidden');
  }
  /**
   * `specials` is every special stroke this ball is for, `primed` the one the
   * call names. The guide lights a spoke for each of them.
   */
  phase(phase: GamePhase, primed: Primed = null, specials: readonly NonNullable<Primed>[] = primed ? [primed] : []) {
    const label = this.$('phase-label');
    // The call goes where the player is already looking — down the pitch —
    // not in the corner with the meter, and it names the stroke this ball is
    // for, because each of the four is swiped for differently.
    const on = !!primed && (phase === 'BOWLER_RUNUP' || phase === 'BALL_IN_FLIGHT');
    this.phaseNow = phase; this.guiding = on;
    this.guide(on, specials);
    // The Marathon keeps the run-up and the flight quiet: the speed gun's
    // caption takes that spot the moment the ball leaves the hand.
    const quiet = this.marathon && (phase === 'BOWLER_RUNUP' || phase === 'BALL_IN_FLIGHT');
    // Super Knockout's free hit edge settles while the ball is live.
    this.viewport.classList.toggle('ko-live', phase === 'BOWLER_RUNUP' || phase === 'BALL_IN_FLIGHT');
    // Super Knockout's free hit is said as the bowler sets off, and stands through the ball.
    const free = this.viewport.classList.contains('ko-fh-next') && (phase === 'BOWLER_RUNUP' || phase === 'BALL_IN_FLIGHT');
    label.textContent = on ? CUES[primed!].replace(' — ', ' · ')
      : phase === 'READY' ? this.walking ?? 'TAKE YOUR GUARD' : quiet ? '' : free ? 'FREE HIT'
      : phase === 'BOWLER_RUNUP' ? 'HERE COMES THE NEXT BALL' : phase === 'BALL_IN_FLIGHT' ? 'WATCH THE BALL' : '';
    label.classList.toggle('is-primed', on);
    // The edge of the field lights up too: a line of text at the bottom is easy
    // to miss in the second the ball takes to arrive.
    this.viewport.classList.toggle('charge-on', on);
    if (phase === 'READY') this.$('result').classList.add('hidden');
    // Said once, on the guard he takes for his first ball.
    if (phase === 'BOWLER_RUNUP') this.walking = null;
  }
  /**
   * A Marathon batter walking out, named by his place in the order. The
   * windows narrow with each wicket, and a drop in skill that nothing on the
   * screen announces reads as bad luck rather than as a weaker batter.
   */
  private walking: string | null = null;
  /** The innings on screen is a Marathon. */
  private marathon = false;
  walkingOut(title: string | null) {
    this.walking = title === null ? null : `${title} IN · TAKE YOUR GUARD`;
  }
  /** The labels along the foot of the field, the right way round for whoever is in. */
  sides(left: boolean) {
    this.$('side-left').textContent = left ? 'OFF SIDE' : 'LEG SIDE';
    this.$('side-right').textContent = left ? 'LEG SIDE' : 'OFF SIDE';
  }
  /**
   * The speed gun's reading, at the foot of the field the moment the ball
   * leaves the hand, and gone again before the next one: a broadcast's
   * caption, not a figure on the scoreboard. Already folded into what a gun
   * would say.
   */
  speed(kph: number) {
    const gun = this.$('speed-gun');
    this.$('speed').textContent = String(kph);
    // At the next frame: forcing the page's layout here, the instant the ball
    // left the hand, held up the first frame of its flight in the two modes
    // with a gun, and only them.
    replayClass(gun, 'is-on');
  }
  /**
   * The Marathon's second meter, beside the injury: how settled the man in is,
   * and once he is, his confidence — the Blast's meter, earned more slowly.
   * Null puts it away.
   */
  settling(view: { settled: boolean; fraction: number; balls: number; of: number; primed: Primed } | null) {
    const meter = this.$('settle');
    meter.classList.toggle('hidden', !view);
    if (!view) return;
    const full = view.settled && view.fraction >= 1;
    const percent = Math.round(Math.max(0, Math.min(1, view.fraction)) * 100);
    meter.classList.toggle('is-settled', view.settled);
    meter.classList.toggle('is-full', full);
    meter.classList.toggle('is-primed', !!view.primed);
    meter.setAttribute('aria-label', view.settled ? 'Confidence' : 'Focus');
    meter.setAttribute('aria-valuenow', String(percent));
    this.$('settle-fill').style.width = `${percent}%`;
    this.$('settle-label').textContent = !view.settled ? 'FOCUS'
      : view.primed ? CUES[view.primed].split(' — ')[0] : full ? 'CONFIDENT' : 'CONFIDENCE';
    this.$('settle-cap').textContent = view.settled ? '' : `${view.balls}/${view.of}`;
  }
  /** Said on the next guard he takes, once: a batter settled, or walking out. */
  /** The guard line's words for the next wait; put up at once when he is already waiting, as a free hit's is. */
  callOut(words: string) {
    this.walking = words;
    if (this.phaseNow === 'READY' && !this.guiding) this.$('phase-label').textContent = words;
  }
  private phaseNow: GamePhase | null = null;
  private guiding = false;
  /**
   * Super Knockout's place on the scoreboard, in the LAST ball's cell: the
   * place, and SAFE, LEVEL · SAFE or what it takes, with the screen's edges
   * beating red while the player is in the drop. Null puts the Blast's back.
   */
  knockout(chip: { place: string; line: string; drop: boolean } | null) {
    document.body.classList.toggle('knockout-mode', !!chip);
    document.querySelector('.score-bug')?.toggleAttribute('data-hold', !!chip);
    if (!chip) this.$('overs-label').textContent = 'OVERS';
    const cell = this.$('ko-cell');
    cell.hidden = !chip;
    this.viewport.classList.toggle('ko-drop', !!chip?.drop);
    if (!chip) return;
    this.$('ko-place').textContent = chip.place;
    this.$('ko-line').textContent = chip.line;
    cell.classList.toggle('is-drop', chip.drop);
    cell.setAttribute('aria-label', `Place ${chip.place.slice(1)}, ${chip.line.toLowerCase()}`);
  }
  /**
   * The knockout bar along the foot of the screen (`trackOf`): every seat in
   * a row, the knocked out on the left, the drop in red, the safe in green,
   * the player's face riding it by their place, and over it, near the
   * knockout, what it takes. Null takes it away.
   */
  /**
   * Super Knockout's held scoreboard (P8, H1): everyone still in, under the
   * scoreboard, and the ring round it draining over `holdMs`. Laid over the
   * viewport where the scoreboard stands, since the scoreboard clips what is
   * inside it. Null takes both away; `ready` ticks the scoreboard once (H2).
   */
  knockoutHeld(held: Held | null, holdMs = 0, ready = false) {
    const panel = this.$('ko-held'), ring = this.$('ko-wait') as unknown as SVGSVGElement, bug = document.querySelector<HTMLElement>('.score-bug')!;
    if (!held) {
      panel.hidden = true; ring.setAttribute('hidden', '');
      if (ready) replayClass(bug, 'is-ready');
      return;
    }
    const at = bug.getBoundingClientRect(), box = this.viewport.getBoundingClientRect();
    const scale = box.width / (this.viewport.offsetWidth || box.width);
    const left = (at.left - box.left) / scale, top = (at.top - box.top) / scale, w = at.width / scale, h = at.height / scale;
    const gap = parseFloat(getComputedStyle(this.viewport).getPropertyValue('--u')) || 1;
    this.$('ko-held-list').innerHTML = heldMarkup(held);
    Object.assign(panel.style, { left: `${left}px`, top: `${top + h + 6 * gap}px` });
    panel.hidden = false;
    const pad = 5 * gap;
    Object.assign(ring.style, { left: `${left - pad}px`, top: `${top - pad}px`, '--ko-hold': `${holdMs}ms` });
    ring.setAttribute('width', String(w + 2 * pad)); ring.setAttribute('height', String(h + 2 * pad));
    const rect = ring.querySelector('rect')!;
    for (const [k, v] of [['x', 1.5 * gap], ['y', 1.5 * gap], ['width', w + 2 * pad - 3 * gap], ['height', h + 2 * pad - 3 * gap], ['rx', 18 * gap], ['ry', 18 * gap]] as const) rect.setAttribute(k, String(v));
    // The drain starts afresh with each hold.
    ring.removeAttribute('hidden');
    replayAnimation(rect as unknown as HTMLElement);
  }
  /** The scoreboard is held and let go, in a Super Knockout innings only; touches on it never play a stroke there. */
  onHold(change: (down: boolean) => void) {
    const bug = document.querySelector<HTMLElement>('.score-bug')!;
    bug.addEventListener('pointerdown', event => { if (!document.body.classList.contains('knockout-mode')) return; bug.setPointerCapture?.(event.pointerId); change(true); });
    for (const kind of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) bug.addEventListener(kind, () => change(false));
  }
  private koBar: KnockoutBar | null = null;
  knockoutTrack(track: Track | null, face = 0) {
    this.koBar ??= new KnockoutBar(this.$('ko-track'), this.viewport);
    this.koBar.show(track, avatarSrc(face));
  }
  /**
   * The hit-stop's picture (Super Knockout's wicket, `knockoutHit`): the screen
   * kicked 8 pixels and straight back, and a white frame gone in the hold. Web
   * Animations, so nothing restarts a class mid-ball; under reduced motion only
   * the hold, as section 37 has it.
   */
  hitStop(ms: number) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let flash = this.viewport.querySelector<HTMLElement>('.ko-hit');
    if (!flash) { flash = document.createElement('div'); flash.className = 'ko-hit'; flash.setAttribute('aria-hidden', 'true'); this.viewport.append(flash); }
    flash.animate([{ opacity: .85 }, { opacity: 0 }], { duration: ms, easing: 'ease-in' });
    this.viewport.animate([{ translate: '8px -5px' }, { translate: '-4px 3px', offset: .45 }, { translate: '0 0' }], { duration: ms + 40, easing: 'ease-out' });
  }
  private koMoment: KnockoutMoment | null = null;
  /** The room playing on after the player has gone, as rings on the end screen (`KnockoutWatch.ts`). */
  knockoutRings(rings: RingView[]) { this.koMoment?.roomRings(rings); }
  /** PLAY WITH FRIENDS on the Knockout home: live, or drawn and marked SOON where matches cannot be kept. */
  knockoutFriendsLive(on: boolean) {
    const key = this.$('ko-friends') as HTMLButtonElement;
    key.disabled = !on;
    key.setAttribute('aria-disabled', String(!on));
    key.querySelector('.ko-soon')?.classList.toggle('hidden', on);
  }
  /**
   * In a match with friends, the pill while the room is waited on at the
   * over's end (Figma section 53, 4A): who is still batting and how far they
   * have to go. Nothing else is laid over the game.
   */
  knockoutWaiting(line: string | null) {
    let pill = this.viewport.querySelector<HTMLElement>('#ko-waiting');
    if (!line) { pill?.classList.add('hidden'); return; }
    if (!pill) {
      pill = document.createElement('div');
      pill.id = 'ko-waiting';
      pill.className = 'ko-waiting';
      pill.setAttribute('aria-live', 'polite');
      this.viewport.append(pill);
    }
    if (pill.textContent !== line) pill.textContent = line;
    pill.classList.remove('hidden');
  }
  /**
   * The player watched sees it, and never more than it (section 51): how many are watching, in a quiet pill under their
   * scoreboard with a few of the watchers' faces. Null puts it away.
   */
  knockoutWatched(view: { n: number; faces: number[] } | null) {
    let pill = this.viewport.querySelector<HTMLElement>('#ko-watched');
    if (!view || view.n < 1) { pill?.remove(); return; }
    if (!pill) {
      pill = document.createElement('div');
      pill.id = 'ko-watched'; pill.className = 'ko-watched';
      pill.setAttribute('aria-live', 'polite');
      this.viewport.append(pill);
    }
    const key = `${view.n}:${view.faces.join()}`;
    if (pill.dataset.key === key) return;
    pill.dataset.key = key;
    pill.innerHTML = `<span>${view.faces.map(face => `<img src="${avatarSrc(face)}" alt="" decoding="async">`).join('')}</span><b></b>`;
    pill.querySelector('b')!.textContent = `${view.n} watching`;
  }
  /** How many are watching the player this phone is watching, on the story's header. */
  knockoutWatchers(n: number) { this.koWatch?.watchers(n); }
  /** Somebody asked this player into a match: a banner over whatever screen is up, with JOIN, for a while. */
  matchInvite(view: { by: string; avatar: number; size: number } | null, join?: () => void) {
    window.clearTimeout(this.inviteTimer);
    this.viewport.querySelector('#ko-invite')?.remove();
    if (!view) return;
    const banner = document.createElement('div');
    banner.id = 'ko-invite';
    banner.className = 'ko-invite is-in';
    banner.setAttribute('role', 'alert');
    banner.innerHTML = `<img src="${avatarSrc(view.avatar)}" alt="" width="40" height="40">
      <span class="ko-invite-text"><b>${escape(view.by)} invited you</b><small>Super Knockout · ${view.size} in the room</small></span>
      <button type="button" class="ko-pill" id="ko-invite-join">JOIN</button>
      <button type="button" class="ko-invite-x" id="ko-invite-x" aria-label="Not now">×</button>`;
    banner.onclick = () => join?.();
    banner.querySelector<HTMLElement>('#ko-invite-x')!.onclick = event => { event.stopPropagation(); this.matchInvite(null); };
    this.viewport.append(banner);
    this.inviteTimer = window.setTimeout(() => this.matchInvite(null), 20_000);
  }
  private inviteTimer = 0;
  /** The key under a match's end screens: BACK TO ROOM in a match with friends, PLAY AGAIN (null) anywhere else. */
  knockoutAgain(label: string | null) {
    this.againLabel(label);
    const face = this.viewport.querySelector<HTMLElement>('#ko-again .k-cta-face>span') ?? this.viewport.querySelector<HTMLElement>('#ko-again span');
    if (face) face.textContent = label ?? 'PLAY AGAIN';
  }
  knockoutRoomOver(line: string) { this.koMoment?.roomOver(line); }
  /** The room down to its final, on the end screen's rings. */
  knockoutRoomFinal(on: boolean) { this.koMoment?.roomFinal(on); }
  /** The room won (section 52): MATCH OVER over the game being watched, or the end screen's rings and key, counting to Results. */
  knockoutMatchOver(over: MatchOverView, winner: RingView, line: string, watching: boolean, now: () => void) {
    if (watching && this.koWatch) this.koWatch.matchOver(over, now);
    this.koMoment?.roomEnd(winner, line, now);
  }
  /** WINNER's count to Results on its left key. */
  knockoutCountdown(now: () => void) { this.koMoment?.countToResults(now); }
  knockoutCount(n: number) { this.koWatch?.count(n); this.koMoment?.roomCount(n); }
  private koResults: KnockoutResults | null = null;
  /** The room's Results or its standings are up. */
  get knockoutResultsOpen() { return this.koResults !== null; }
  /** The room's Results (A4), over the end screen: back is the end screen, PLAY AGAIN plays again. */
  knockoutResults(view: ResultsView | null, back?: () => void, again?: () => void) {
    this.koResults?.close(); this.koResults = null;
    if (!view) return;
    this.koResults = new KnockoutResults(this.viewport, view, {
      back: () => { this.koResults = null; back?.(); },
      // Opened from the room (its LEADERBOARD, or the last match's card) the key under it is the room's own way back.
      again: () => { this.koResults = null; if (again) { again(); return; } this.koMoment?.close(); this.koMoment = null; this.$('again').click(); },
    });
  }
  /** The standings of a room still being played, kept up while they are open (`view` is asked for only then). */
  knockoutStandings(view: () => ResultsView) { if (this.koResults?.live) this.koResults.update(view()); }
  /** The room's Results drawn again where they stand: the store's result has come in under them, with what each place paid. */
  knockoutResultsPaid(view: () => ResultsView) { if (this.koResults && !this.koResults.live) this.koResults.update(view()); }
  /** What the store paid, on the end screen: WINNER's pill, or the end of a knocked-out line. */
  knockoutPaid(points: string, note: string | null) { this.koMoment?.paid(points, note); }
  /**
   * A reaction sent to this player, or to whoever they are watching: the emoji and who sent it float up the
   * left edge and go. Nothing is laid out for it mid-ball (the game shows them between balls), and it takes no touch.
   */
  private rxShown = 0;
  knockoutReaction(emoji: string) {
    // The emoji alone: on a pill with the sender's face and name it was a distraction to the player batting (the owner,
    // 23 November 2026).
    const el = document.createElement('div');
    el.className = 'ko-rx';
    el.setAttribute('aria-hidden', 'true');
    el.style.setProperty('--lane', String(this.rxShown++ % 3));
    el.textContent = emoji;
    this.viewport.append(el);
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches, rise = this.viewport.clientHeight * .26;
    const move = el.animate(still
      ? [{ opacity: 0 }, { opacity: 1, offset: .15 }, { opacity: 1, offset: .8 }, { opacity: 0 }]
      : [{ opacity: 0, transform: 'translateY(20px) scale(.6)' }, { opacity: 1, transform: 'translateY(0) scale(1.12)', offset: .14 },
        { opacity: 1, transform: `translateY(${-rise * .7}px) scale(1)`, offset: .75 }, { opacity: 0, transform: `translateY(${-rise}px) scale(.96)` }],
      { duration: 2600, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'forwards' });
    move.onfinish = () => el.remove();
  }
  private koWatch: WatchView | null = null;
  /** A sub's game watched as a story, or null to put it away; `on` is wired once. */
  knockoutWatch(header: WatchHeader | null, on: { close(): void; step(by: 1 | -1): void; react(emoji: string): void }, turned: 1 | -1 | 0 = 0) {
    document.body.classList.toggle('ko-watch', !!header);
    if (!header) { this.koWatch?.hide(); return; }
    this.koWatch ??= new WatchView(this.viewport, on);
    this.koWatch.show(header, turned);
  }
  /** The cut landed on a player whose end screen went up when they were out: the place stamped on it. */
  knockoutSettle(view: MomentView) { this.koMoment?.settle(view); }
  /** The end of the player's knockout match, over the card: KNOCKED OUT or WINNER (`KnockoutMoment.ts`). */
  knockoutEnd(view: MomentView | null, sound?: (cue: MomentSound) => void, watch?: (id: number | null) => void, board?: () => void, modes?: () => void) {
    this.koMoment?.close(); this.koMoment = null;
    this.koResults?.close(); this.koResults = null;
    this.viewport.classList.remove('ko-drop');
    if (!view) return;
    this.koMoment = new KnockoutMoment(this.viewport, view, {
      again: () => { this.koMoment = null; this.$('again').click(); },
      card: () => { this.koMoment = null; this.$('again').focus(); },
      sound, watch, board, modes,
      share: now => { void this.shareKnockout({ won: now.won, place: now.place, of: now.of, name: now.you.name, face: now.you.face, runs: now.you.runs, balls: now.you.balls, sixes: now.you.sixes }); },
    });
  }
  /**
   * A Super Knockout finish out as a picture (X7, `KnockoutCard.ts`): the share sheet with the picture and the words,
   * the picture saved where the sheet will not open, and WhatsApp's own link with the words where no file can leave
   * the browser at all, as the career card goes.
   */
  async shareKnockout(finish: KnockoutFinish) {
    const url = gameLink();
    const words = knockoutShareText(finish, url);
    track('knockout-share', 'Shared a Super Knockout finish');
    if (!canShareImage()) {
      window.open(`https://wa.me/?text=${encodeURIComponent(words)}`, '_blank', 'noopener');
      return;
    }
    let picture: Blob;
    try { picture = await knockoutCardImage(finish, url); } catch { return; }
    try {
      await navigator.share({ files: [new File([picture], knockoutCardFile(), { type: 'image/jpeg' })], text: words });
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return;
      const href = URL.createObjectURL(picture);
      const link = document.createElement('a');
      link.href = href; link.download = knockoutCardFile();
      link.click();
      setTimeout(() => URL.revokeObjectURL(href), 10_000);
    }
  }
  /**
   * A Marathon level beginning, put up the way a broadcast would: the swing
   * coming on under the cloud, or the express bowler marking out his run. Up
   * for `lasts` — as long as the bowler waits at his mark for it — and away.
   */
  private bannerDown = 0;
  levelBanner(kind: LevelBanner | null, over = 0, lasts = 0) {
    const banner = this.$('level-banner');
    window.clearTimeout(this.bannerDown);
    if (!kind) { banner.className = 'level-banner hidden'; return; }
    const words = BANNERS[kind];
    this.$('lb-eyebrow').textContent = `OVER ${over} · ${words.eyebrow}`;
    this.$('lb-title').textContent = words.title;
    this.$('lb-line').textContent = words.line;
    banner.style.setProperty('--lasts', `${lasts}ms`);
    banner.className = `level-banner is-${kind}`; void banner.offsetWidth; banner.classList.add('is-on');
    this.bannerDown = window.setTimeout(() => { banner.className = 'level-banner hidden'; }, lasts);
  }
  /**
   * Coachmarks over the ground, a card at a time (Figma 128:4759 and on): the
   * Marathon's rules, or how to hit before a first innings in any other mode.
   * The card at the foot names the game in its colour; over the ground each
   * card draws what it is about — the swipes fanned from the bat, the pitch
   * marked, or a widget outlined in the dark. `left` draws the swipes the way a
   * left-hander's ground has them, and `at` says where the batter stands, or
   * nothing when he is not on the screen. `done` hears whether the player went
   * through to the end or skipped.
   */
  marathonIntro(
    done: (how: 'finished' | 'skipped' | 'modes') => void, steps: readonly IntroStep[] = INTRO_STEPS,
    { left = false, finish = false, game = { name: 'The Blast', tone: 'blast' }, at, onStep, place }: {
      left?: boolean; finish?: boolean; game?: IntroGame; at?: () => BatterOnScreen | null;
      /** Where a spot drawn in the 3D scene stands, in the picture's pixels (the keeper's): a spot no element on the page is. */
      place?: (spot: string) => { x: number; y: number; w: number; h: number } | null;
      /** Each card as it goes up, with how far over the foot of the screen its top stands; null as they are put away. */
      onStep?: (step: IntroStep | null, over: number) => void;
    } = {},
  ) {
    const overlay = this.$('marathon-intro');
    this.introPlace = place ?? null;
    overlay.classList.toggle('is-howto', finish);
    overlay.dataset.tone = game.tone;
    let index = 0;
    const show = () => {
      const step = steps[index];
      this.$('mi-words').innerHTML = introCardMarkup(step, index, steps.length, game);
      this.$('mi-keys').innerHTML = introKeysMarkup(index, steps.length, finish);
      this.$('mi-stage').innerHTML = introStageMarkup(step, left);
      const key = (id: string, then: () => void) => { const node = document.getElementById(id); if (node) node.onclick = then; };
      const close = () => { this.closeIntro(); onStep?.(null, 0); };
      key('mi-modes', () => { close(); done('modes'); });
      key('mi-skip', () => { close(); done('skipped'); });
      key('mi-back', () => { index--; show(); });
      key('mi-next', () => {
        if (++index < steps.length) return show();
        close(); done('finished');
      });
      if (onStep) {
        const frame = overlay.getBoundingClientRect(), card = this.$('mi-card').getBoundingClientRect();
        onStep(step, frame.bottom - card.top);
      }
      this.stage(step, left, finish ? null : at?.() ?? null);
      this.$('mi-next').focus({ preventScroll: true });
    };
    overlay.classList.remove('hidden');
    show();
  }
  /**
   * The walk-on (`IntroReel.ts`): everything over the ground put out of sight
   * and the bars drawn `bars` of the way in, or all of it put back with null.
   */
  /** The catch camera's picture: the call stands over it, between the bars, as he takes it. */
  catching(on: boolean) { this.viewport.classList.toggle('is-catching', on); }
  walkOn(bars: number | null) {
    this.viewport.classList.toggle('intro-on', bars !== null);
    this.viewport.style.setProperty('--intro-bars', String(bars ?? 0));
  }
  /**
   * The walk-on's player card (`WalkOnCard.ts`) put up, or with null wiped
   * away — at once with `now`, as a skip takes it.
   */
  walkOnCard(card: WalkOnCard | null, now = false) {
    let layer = document.getElementById('walkon-card');
    if (!card) {
      if (!layer) return;
      if (now || matchMedia('(prefers-reduced-motion: reduce)').matches) { layer.remove(); return; }
      layer.classList.add('is-out');
      const going = layer;
      setTimeout(() => going.remove(), 360);
      return;
    }
    layer?.remove();
    layer = document.createElement('div');
    layer.id = 'walkon-card';
    layer.innerHTML = walkOnCardMarkup(card);
    this.viewport.append(layer);
  }
  closeIntro() {
    this.$('marathon-intro').classList.add('hidden');
    window.clearInterval(this.laneWalk);
  }
  get introOpen() { return !this.$('marathon-intro').classList.contains('hidden'); }
  private laneWalk = 0;
  private introPlace: ((spot: string) => { x: number; y: number; w: number; h: number } | null) | null = null;
  /**
   * Sets a card's drawing down on the ground. The swipes go at the bat, or
   * where the design has it when the batter is not on the screen (HOW TO PLAY
   * from the cover); the pitch's mark goes just up the strip from him; and a
   * widget is outlined with a hole cut for it in the scrim, a tag under it
   * saying what it is. A widget not on the screen is not pointed at. Opened
   * from the cover, it all stands on the picture of the ground instead.
   */
  private stage(step: IntroStep, left: boolean, bat: BatterOnScreen | null) {
    window.clearInterval(this.laneWalk);
    const overlay = this.$('marathon-intro');
    const frame = overlay.getBoundingClientRect();
    const u = introUnit(frame.width);
    // Where the ball meets the bat: in front of him, half his height up. The
    // scene measures him in the picture's pixels, which the doodles stand in
    // too. Over the cover, the bat in the picture of the ground; otherwise,
    // where the design has it: 214 by 468 on its phone.
    const view = this.viewport.getBoundingClientRect();
    const tall = bat ? bat.feet.y - bat.head.y : 0;
    const ground = overlay.classList.contains('is-howto') ? onGround(frame.width, frame.height) : null;
    const contact = ground ? { x: ground.x(HOWTO_GROUND.bat.x), y: ground.y(HOWTO_GROUND.bat.y) }
      : bat ? { x: view.left - frame.left + bat.feet.x + (left ? -1 : 1) * tall * .2, y: view.top - frame.top + bat.feet.y - tall * .5 }
        : { x: frame.width * 214 / 402, y: frame.height * 468 / 874 };
    overlay.style.setProperty('--x', `${contact.x}px`);
    overlay.style.setProperty('--y', `${contact.y}px`);
    overlay.style.setProperty('--pitch-x', `${contact.x + (left ? 13 : -13) * u}px`);
    // The captions stand 128 under the bat; where the card would cover them
    // (a tall column, a short phone) the thumb and they come up to clear it.
    const card = this.$('mi-card').getBoundingClientRect();
    overlay.style.setProperty('--lift', `${Math.max(0, contact.y + 136 * u - (card.top - frame.top))}px`);
    this.$('mi-stage').querySelectorAll<HTMLElement>('.hb-label, .hb-caption').forEach(node => this.keepInside(node));
    if (step.shots) this.walkLanes(left);
    this.spotlight(step, frame, u);
  }
  /** A name the drawing puts up, slid back inside the screen if it runs off an edge. */
  private keepInside(node: HTMLElement) {
    node.style.translate = '';
    const frame = this.$('marathon-intro').getBoundingClientRect(), box = node.getBoundingClientRect();
    const margin = 12 * introUnit(frame.width);
    const shift = Math.max(0, frame.left + margin - box.left) - Math.max(0, box.right - (frame.right - margin));
    if (shift) node.style.translate = `${shift}px 0`;
  }
  /** The lit lane walked round the seven, the thumb swiping each, the caption saying which; still, as drawn, for anybody who asked for less motion. */
  private walkLanes(left: boolean) {
    const fan = this.$('mi-stage').querySelector<HTMLElement>('.hb-fan');
    const swipe = fan?.querySelector<HTMLElement>('.hb-swipe');
    const caption = fan?.querySelector<HTMLElement>('.hb-caption.is-lane');
    if (!fan || !swipe || !caption) return;
    const go = () => { swipe.classList.remove('is-going'); void swipe.offsetWidth; swipe.classList.add('is-going'); };
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let step = 0;
    go();
    this.laneWalk = window.setInterval(() => {
      step = (step + 1) % LANE_ORDER.length;
      const lane = laneFor(LANE_ORDER[step], left);
      fan.dataset.lit = String(LANE_ORDER[step]);
      swipe.style.setProperty('--a', `${lane.angle}deg`);
      caption.innerHTML = captionMarkup(lane.swipe, lane.keys, lane.caption);
      this.keepInside(caption);
      go();
    }, LANE_BEAT);
  }
  /** The widget a rule is about, outlined in a hole cut in the scrim, with its name on a tag under it. */
  private spotlight(step: IntroStep, frame: DOMRect, u: number) {
    const spot = this.$('mi-spot'), tag = this.$('mi-tag'), scrim = this.$('mi-scrim');
    const w = frame.width, h = frame.height;
    // The widget on the screen, or over the cover the one in the picture of the ground.
    let box: { x: number; y: number; w: number; h: number } | null = null;
    if (this.$('marathon-intro').classList.contains('is-howto')) {
      const held = step.spot ? HOWTO_GROUND.spots[step.spot] : undefined;
      const ground = onGround(w, h);
      if (held) box = { x: ground.x(held.x), y: ground.y(held.y), w: held.w * ground.scale, h: held.h * ground.scale };
    } else {
      const seen = step.spot ? document.getElementById(step.spot)?.getBoundingClientRect() : undefined;
      const placed = step.spot && !seen ? this.introPlace?.(step.spot) : null;
      if (seen?.width && seen.height) box = { x: seen.left - frame.left, y: seen.top - frame.top, w: seen.width, h: seen.height };
      else if (placed) {
        // In the picture's pixels: the picture stands in the viewport.
        const view = this.viewport.getBoundingClientRect();
        box = { x: view.left - frame.left + placed.x, y: view.top - frame.top + placed.y, w: placed.w, h: placed.h };
      }
    }
    scrim.setAttribute('viewBox', `0 0 ${w} ${h}`);
    let d = `M0 0H${w}V${h}H0Z`;
    const card = this.$('mi-card');
    card.style.bottom = ''; card.style.top = '';
    if (!box) {
      spot.classList.add('hidden'); tag.classList.add('hidden');
      this.$('mi-scrim-path').setAttribute('d', d);
      return;
    }
    // The outline kept inside the screen: round a widget in a corner it ran off the edge.
    const pad = 8 * u, edge = 4 * u;
    const x = Math.max(edge, box.x - pad), y = Math.max(edge, box.y - pad);
    const sw = Math.min(w - edge, box.x + box.w + pad) - x, sh = Math.min(h - edge, box.y + box.h + pad) - y;
    const r = Math.min(20 * u, sh / 2, sw / 2);
    d += `M${x + r} ${y}H${x + sw - r}A${r} ${r} 0 0 1 ${x + sw} ${y + r}V${y + sh - r}A${r} ${r} 0 0 1 ${x + sw - r} ${y + sh}H${x + r}A${r} ${r} 0 0 1 ${x} ${y + sh - r}V${y + r}A${r} ${r} 0 0 1 ${x + r} ${y}Z`;
    this.$('mi-scrim-path').setAttribute('d', d);
    Object.assign(spot.style, { left: `${x}px`, top: `${y}px`, width: `${sw}px`, height: `${sh}px`, borderRadius: `${r}px` });
    spot.classList.remove('hidden');
    // The tag hangs under the outline on a pointer, kept inside the screen.
    // A widget low at a side (Super10's enlarged field map, held over the
    // card) has it beside the outline instead, pointing in from the open
    // side, and the card stays where every other card stands.
    const low = box.y > h / 2;
    const cx = x + sw / 2;
    const beside = low && (cx > w * .6 || cx < w * .4) ? (cx > w / 2 ? 'left' : 'right') : null;
    tag.innerHTML = `<i></i><b>${step.tag ?? ''}</b>`;
    tag.classList.remove('hidden');
    tag.classList.toggle('is-above', low && !beside);
    tag.classList.toggle('is-beside', !!beside);
    tag.classList.toggle('is-right', beside === 'right');
    const width = tag.offsetWidth, height = tag.offsetHeight;
    if (beside) {
      const left = beside === 'left' ? x - width - 12 * u : x + sw + 12 * u;
      Object.assign(tag.style, { left: `${left}px`, top: `${y + sh / 2 - height / 2}px` });
      // Something drawn in the scene low down (the keeper, squatting at the
      // stumps) stood under the card at its foot, the tag hidden behind it:
      // the card goes up under the score bar instead, clear of it.
      const held = card.getBoundingClientRect();
      if (y + sh > held.top - frame.top - 8 * u) Object.assign(card.style, { top: `${96 * u}px`, bottom: 'auto' });
      return;
    }
    const left = Math.min(Math.max(cx - width / 2, 12 * u), w - width - 12 * u);
    Object.assign(tag.style, { left: `${left}px`, top: `${low ? y - height - 14 * u : y + sh + 14 * u}px` });
    if (low) card.style.bottom = `${h - y + height + 30 * u}px`;
    tag.style.setProperty('--point', `${cx - left}px`);
  }
  /** The pause card's declaration, offered in a Marathon from twenty overs. */
  /**
   * The declare key on the pause card: absent outside the Marathon, there but
   * greyed out before twenty overs with the line saying when it opens, and
   * live after, with the line saying what it does — a choice that keeps the
   * score, not a step every innings owes before it can count.
   */
  declareKey(state: 'hidden' | 'locked' | 'open') {
    const key = this.$('declare') as HTMLButtonElement, line = this.$('declare-line');
    key.classList.toggle('hidden', state === 'hidden');
    line.classList.toggle('hidden', state === 'hidden');
    key.disabled = state !== 'open';
    key.classList.toggle('is-locked', state === 'locked');
    line.textContent = state === 'locked' ? 'You can declare after 20 overs' : 'Ends the innings here and keeps your score';
  }
  /** The swipe guide over the pitch: on with the spokes that spend the meter lit, or off. */
  private guide(on: boolean, specials: readonly NonNullable<Primed>[]) {
    const guide = this.$('swipe-guide');
    guide.classList.toggle('is-on', on);
    const lit = new Set(specials.flatMap(special => SPECIAL_SPOKES[special]));
    guide.querySelectorAll<SVGGElement>('.spoke').forEach(spoke => spoke.classList.toggle('is-special', lit.has(spoke.dataset.dir!)));
  }
  select(_shot: ShotType, charging = false) {
    this.$('phase-label').classList.remove('is-primed'); this.viewport.classList.remove('charge-on');
    this.$('swipe-guide').classList.remove('is-on');
    this.$('phase-label').textContent = charging ? 'DOWN THE PITCH!' : 'SHOT COMMITTED';
  }
  /** A skied shot: say nothing about the outcome until the ball comes down. */
  airborne() { this.$('phase-label').textContent = 'UP IN THE AIR…'; }
  startTutorial() {
    this.start();
    document.body.classList.add('tutorial-active');
    (this.$('pause') as HTMLButtonElement).disabled = true;
  }
  coach(step: TutorialStep, ball: number, total: number) {
    this.$('coach-step').textContent = `BALL ${ball} OF ${total}`;
    this.$('coach-brief').textContent = step.brief;
    this.$('coach-how').innerHTML = `<span class="touch-only">${step.swipe}</span><span class="keyboard-only">Press <kbd>${step.key}</kbd></span>`;
    this.$('coach-cue').className = `coach-cue ${step.cue}`;
    this.$('coach').classList.remove('hidden');
  }
  /** Once the shot is away the cue has done its job. */
  coachPlayed(praise: string, played: boolean) {
    this.$('coach-cue').classList.add('hidden');
    this.$('coach-brief').textContent = played ? praise : 'Not that one — watch the next.';
  }
  tutorialComplete() {
    this.$('coach').classList.add('hidden'); this.$('result').classList.add('hidden');
    this.$('phase-label').textContent = '';
    this.viewport.classList.add('modal-open');
    this.$('tutorial-done').classList.remove('hidden');
    this.$('tutorial-play').focus();
  }
  /**
   * A ground with a big screen over the far end, which the call over the
   * field would sit on: the call is taken down onto the grass under the fence,
   * and a boundary's or a wicket's word is left to the screen and the fence,
   * which play it, the line under it (the timing, or who fielded it) kept.
   */
  bigScreen(on: boolean, moments = false) {
    this.viewport.classList.toggle('has-screen', on);
    this.viewport.classList.toggle('screen-moments', on && moments);
  }
  /** A call, not a popup: the outcome rises off the field and fades on its own. */
  result(outcome: ShotOutcome, chargeMiss: string | null = null) {
    this.$('phase-label').textContent = '';
    const panel = this.$('result');
    panel.className = `result ${outcome.advance ? 'is-advance' : outcome.isWicket ? 'is-wicket' : outcome.runs >= 4 ? 'is-boundary' : ''}${chargeMiss ? ' is-missed-charge' : ''}`;
    this.$('result-text').textContent = outcome.feedback;
    // A Super10 fielder who got to it is named under the call. A ball that
    // went up off a well-timed swing says why, not PERFECT TIMING over CAUGHT:
    // steered too far and reached for, or a stroke the line did not suit.
    const timed = outcome.timingGrade === 'PERFECT' || outcome.timingGrade === 'GOOD';
    const why = !timed || !outcome.aerial || outcome.runs === 6 ? null
      : outcome.stretched ? 'STRETCHED · OFF THE TOE'
      : outcome.isWicket && outcome.compatibility < SOLID_SHOT ? 'WRONG SHOT FOR THE LINE' : null;
    this.$('timing').textContent = why ?? fieldLine(outcome) ?? (outcome.advance ? 'DOWN THE PITCH'
      : chargeMiss ?? (outcome.timingGrade === 'PERFECT' || outcome.timingGrade === 'GOOD' ? `${outcome.timingGrade} TIMING`
      : outcome.timingDeltaMs === null ? 'NO SHOT' : outcome.timingGrade === 'MISS' ? 'MISSED IT' : outcome.timingDeltaMs < 0 ? 'EARLY' : 'LATE'));
    // Restart the rise-and-fade from the top for back-to-back deliveries, at
    // the next frame rather than by forcing the page's layout in this one.
    replayAnimation(panel);
  }
  /**
   * The pause card's day-or-night toggle, in a Blast innings only: a Test is
   * played by day. Two halves, a sun and a moon, with the one in play lit.
   */
  lightsSwitch(now: 'day' | 'night' | null) {
    this.$('lights-row').classList.toggle('hidden', now === null);
    if (!now) return;
    this.$('lights-row').querySelector('.pause-row-icon')!.innerHTML = icon(now === 'day' ? 'sun' : 'moon');
    for (const time of ['day', 'night'] as const) {
      const option = this.$(`lights-${time}`);
      option.classList.toggle('is-on', time === now);
      option.setAttribute('aria-checked', String(time === now));
    }
  }
  /**
   * The pause sheet, up or down. Up, it says which game this is, in that
   * game's colour, and where the innings stands, read off the score bar that
   * the sheet covers: the chase in Test Survival, runs, wickets and overs in
   * the others.
   */
  pause(value: boolean, game?: { name: string; tone: PauseTone }) {
    this.viewport.classList.toggle('modal-open', value);
    // The card covers the score bar, so its keys step aside: the sound key is on the card.
    this.viewport.classList.toggle('pause-open', value);
    this.$('pause-overlay').classList.toggle('hidden', !value);
    if (!value) return;
    const sound = this.$('pause-sound');
    sound.innerHTML = this.$('sound').innerHTML;
    sound.setAttribute('aria-label', this.$('sound').getAttribute('aria-label') ?? 'Sound');
    sound.onclick = () => this.$('sound').click();
    this.$('pause-sheet').querySelector('.pause-body')!.scrollTop = 0;
    if (game) {
      this.$('pause-mode').textContent = game.name;
      this.$('pause-sheet').dataset.tone = game.tone;
    }
    const text = (id: string) => this.$(id).textContent?.trim() ?? '';
    const chasing = !this.$('survive-card').classList.contains('hidden');
    this.$('pause-state').textContent = chasing
      ? `${text('sc-score')} · ${text('sc-need')} to win · ${text('sc-balls')} balls left`
      : `${text('runs') || '0'}/${text('wickets') || '0'} · ${text('overs') || '0.0'} overs`;
    if (this.pauseChase) this.$('pause-state').textContent += ` · ${this.pauseChase}`;
    this.$('resume').focus();
  }
  /**
   * The pause sheet's sound switches: the crowd's cheers and groans, and the
   * murmur under everything. Each its own; with all sound off at the speaker
   * key they still say what they are set to, and a line under them says why
   * nothing is heard.
   */
  /** The pause sheet's Camera row, with the one in use lit. */
  cameraSwitch(id: CameraId) {
    for (const { id: each } of CAMERAS) {
      const option = this.$(`camera-${each}`);
      option.classList.toggle('is-on', each === id);
      option.setAttribute('aria-checked', String(each === id));
    }
  }
  /** The pause sheet's replays switch, as it is set. */
  replaySwitch(on: boolean) { this.$('replay-switch').setAttribute('aria-checked', String(on)); }
  hapticsSwitch(on: boolean) { this.$('haptics-switch').setAttribute('aria-checked', String(on)); }
  /**
   * The wipe a replay is cut into and out of under (`replay.ts`, `WIPE_MS`),
   * in the end card's band: the mode's gradient as one great chevron sweeping
   * across, the band's two paler chevrons running in ahead of it and out
   * behind it, and while it covers the screen (its middle, when the camera is
   * changed) the game's title or Super10's mark over ACTION REPLAY in the
   * card's lettering, over the band's chevrons. The Blast's blue (and a Rival
   * Match's), Super10's violet, the Marathon's green with its Dukes-red
   * chevrons. A new one each time, so it runs from its first frame with
   * nothing forced; null takes it away.
   */
  replayWipe(look: ReplayLook | 'knockout' | null) {
    document.getElementById('replay-wipe')?.remove();
    if (look === null) return;
    const super10 = look === 'super10';
    // Super Knockout's hand-over to the room's Results (section 52, A3): the same train in Knockout red, SUPER KNOCKOUT over RESULTS.
    const knockout = look === 'knockout';
    const wipe = document.createElement('div');
    wipe.id = 'replay-wipe'; wipe.setAttribute('aria-hidden', 'true');
    wipe.className = look === 'blast' ? '' : `is-${look}`;
    wipe.style.setProperty('--rw', `${WIPE_MS}ms`);
    const mark = knockout ? '<span class="rw-over">SUPER KNOCKOUT</span>' : super10 ? `<img class="rw-mark" src="${REPLAY_MARK}" alt="">` : `<img class="rw-title" src="${REPLAY_TITLE}" alt="">`;
    wipe.innerHTML = '<i class="rw-train"><i class="rw-chev rw-c4"></i><i class="rw-chev rw-c3"></i>'
      + `<i class="rw-panel">${BAND_CHEVRONS.replace('class="ec-chevrons"', 'class="rw-band-chevrons" preserveAspectRatio="none"')}</i><i class="rw-chev rw-c2"></i><i class="rw-chev rw-c1"></i></i>`
      + `<span class="rw-lock">${mark}<span class="rw-word">${knockout ? 'RESULTS' : 'ACTION REPLAY'}</span></span>`;
    // Its children's animations bubble up here too: only its own end takes it away.
    wipe.addEventListener('animationend', event => { if (event.target === wipe) wipe.remove(); });
    this.viewport.append(wipe);
  }
  /** The REPLAY tag in the corner while one plays, in the mode's colours. */
  replayTag(on: boolean, look: ReplayLook = 'blast') {
    let tag = document.getElementById('replay-tag');
    if (!on) { tag?.remove(); return; }
    if (!tag) {
      tag = document.createElement('div');
      tag.id = 'replay-tag';
      tag.innerHTML = '<span class="rt-dot" aria-hidden="true"></span><span>REPLAY</span><span class="rt-skip">TAP TO SKIP</span>';
      this.viewport.append(tag);
    }
    tag.classList.toggle('is-super10', look === 'super10');
    tag.classList.toggle('is-marathon', look === 'marathon');
  }
  crowdSwitches(crowd: boolean, ambience: boolean, silent: boolean) {
    this.$('crowd-switch').setAttribute('aria-checked', String(crowd));
    this.$('ambience-switch').setAttribute('aria-checked', String(ambience));
    this.$('pause-sound-note').classList.toggle('hidden', !silent);
  }
  end(score: ScoreManager, best: number, isRecord: boolean, track$: number = GAME.totalBalls, mode = 'THE BLAST') {
    this.$('end').classList.remove('is-marathon', 'is-super10');
    this.$('end-mode').textContent = mode;
    this.$('end-label').textContent = `${Math.round(track$ / 6)} OVERS`;
    // As on the Test card: the card carries its own sound key, so the game's
    // floating one steps aside rather than sitting on the header.
    this.viewport.classList.add('modal-open', 'result-open');
    this.$('result').classList.add('hidden'); this.$('end').classList.remove('hidden');
    this.$('phase-label').textContent = ''; (this.$('pause') as HTMLButtonElement).disabled = true;
    // The innings reads as one number. Runs carry the card; the wickets ride the
    // same baseline a third of the size, the way a board writes 87/2, and the
    // pair get one spoken label because "87 slash 2" is not how anyone says it.
    const total = this.$('final-score');
    total.innerHTML = `${score.runs}<span class="card-wickets">/${score.wickets}</span>`;
    total.setAttribute('aria-label', `${score.runs} for ${score.wickets}`);
    this.$('final-overs').textContent = score.overs;
    this.$('final-fours').textContent = String(score.fours);
    this.$('final-sixes').textContent = String(score.sixes);
    this.$('final-rate').textContent = String(score.strikeRate);
    this.$('final-wickets').textContent = String(score.wickets);
    // Every ball of the innings, in order: a bar as tall as the runs off it, and
    // a mark over the ball that got him out. It says nothing the figures do not,
    // so it speaks to nobody who cannot see it, but it is the only thing on the
    // card that shows how the innings went rather than what it came to. The
    // track is always the whole innings, so the balls he never got to face stay
    // on it as gaps: three wickets inside two overs looks like three wickets
    // inside two overs. Each bar carries its own place in the order, which is
    // what lets the stylesheet play them back in it.
    this.$('final-balls').innerHTML = overChartMarkup(score.history, track$);
    this.$('end').classList.toggle('is-record', isRecord);
    // Last innings' claim does not carry over to this one, and neither does what
    // the board had to say about it: the strip is silent until this innings has
    // been measured, so a stale key is never left behind to be pressed.
    //
    // These two are cleared before the form is put away, not after. Closing it
    // relabels the submit key, and it reads the pair to decide what the key
    // says — so clearing them second leaves last innings' wording on it.
    this.offer = { kind: 'silent' };
    this.onBoard = false;
    this.closeClaim();
    // The Test card may be holding the strip. Take it back before hiding it, or
    // an innings that earns a place here unhides one sitting in the other card.
    this.hostStrip(false);
    this.$('card-board').classList.add('hidden');
    // What happened, then the number that makes it mean something. A best is
    // already banked by the time this runs, so it is only worth quoting back
    // when the innings did not set it.
    // The band says how it ended; whether it was a best is the player card's to say.
    this.$('end-title').textContent = score.wickets >= score.limits.maxWickets ? 'All out' : 'Innings complete';
    this.cardNote = null;
    // The number is already the largest thing on the card, so the line under it
    // does not repeat it. It adds what the figures cannot: how long the innings
    // lasted, and where it stands against the last one. A best is only worth
    // quoting back when there is one, since "your best stands at 0" is a
    // sentence about nobody, and a first score is worth saying so outright.
    const faced = `${score.balls} balls faced`;
    this.$('end-message').textContent = isRecord
      ? best > 0 ? `${faced}, past your old best of ${best}.` : `${faced}. First score on the board.`
      : best > 0 ? `${faced}. Your best stands at ${best}.` : `${faced}.`;
    // The widget was quoting the board's leader while there was no best of
    // your own. There is one now, so it goes back to quoting yours.
    if (best > 0) this.coverBoard({ kind: 'best', runs: best, rank: null });
    this.$('again').focus();
    // The href is the floor, not the plan: a wa.me link carries text and nothing
    // else, so it is what a browser that cannot hand a file to another app falls
    // back to. Where one can, the click below sends the picture instead.
    this.shared = cardFacts(score, best, isRecord);
    // Fonts and cover art, fetched while the player is still reading the card,
    // so the first tap on a share button does not wait on the network.
    void prepareShareAssets();
  }
  /**
   * The leaderboard, inside the card, when this innings has earned a place on
   * it.
   *
   * Not a fourth key and not a screen of its own: a strip between the figures
   * and the keys carrying where the innings landed, the two rows it landed
   * between, and the one thing to do about it. The row above and the row below
   * are the whole point — "fifth has 106" is what makes 101 mean something, and
   * a place on its own does not.
   *
   * `place` is what the browser worked out from the board it has. It is a good
   * guess, not the answer: the store ranks the innings itself, and what comes
   * back is what the full board then shows.
   */
  offerClaim(
    offer: CardOffer,
    known: { name: string; avatar: number } | null,
    rows: readonly BoardRow[],
    yours: Innings,
    playerId: string | null = null,
  ) {
    this.strip(offer, known, playerId, false, {
      best: standing => String(standing.runs),
      peek: (place, name) => (rows.length ? peekMarkup(rows, place, yours, known?.avatar ?? null, name) : ''),
      held: place => (rows[place - 1] ? standingPeek(rows, place) : ''),
    });
  }

  /**
   * The same strip, for the Test card. The one thing it says differently is
   * what a standing row still stands *for*: on the other board that is a
   * number, and here a number on its own would be the least interesting thing
   * about it — a hundred is a win and sixty blocked balls is a draw, and those
   * are what a player would be sorry to lose.
   */
  offerSurviveClaim(
    offer: CardOffer,
    known: { name: string; avatar: number } | null,
    rows: readonly SurviveRow[],
    yours: SurviveInnings,
    playerId: string | null = null,
  ) {
    this.strip(offer, known, playerId, true, {
      best: standing => surviveBest(rows, standing.place),
      peek: (place, name) => (rows.length ? survivePeekMarkup(rows, place, yours, known?.avatar ?? null, name) : ''),
      held: place => (rows[place - 1] ? surviveStandingPeek(rows, place) : ''),
    });
  }

  /**
   * The same strip, on the Marathon's card — which is the Blast's card with the
   * three batters under the total, so it hosts the strip where the Blast does.
   * No peek of the rows round the place: an innings writes two rows on two
   * ladders, and three rows of one of them would be half the story.
   */
  offerMarathonClaim(
    offer: CardOffer, known: { name: string; avatar: number } | null, team: readonly TeamRow[], playerId: string | null = null,
  ) {
    this.strip(offer, known, playerId, false, {
      best: standing => (team[standing.place - 1] ? marathonBest(team[standing.place - 1]) : String(standing.runs)),
      peek: () => '',
      held: () => '',
    });
  }

  /**
   * The strip itself, which is one element moved between the two cards rather
   * than one per card. The form inside it carries the picker, the name field
   * and the listeners the game hung on them, and two of everything under two
   * sets of ids would be two of every bug as well — so the Test card borrows
   * the strip for as long as it is the card on screen.
   */
  private strip(
    offer: CardOffer,
    known: { name: string; avatar: number } | null,
    playerId: string | null,
    surviving: boolean,
    say: {
      best(standing: { runs: number; place: number }): string;
      peek(place: number, name?: string): string;
      held(place: number): string;
    },
  ) {
    this.claimed = known;
    this.deal = kitDeal(playerId);
    this.offer = offer;
    if (offer.kind === 'silent') return;
    this.hostStrip(surviving);
    this.onBoard = offer.kind === 'standing';
    const key = this.$('claim');
    // Who the card is about: their kit and name, or a guest's.
    this.$('card-board-face').innerHTML = known
      ? `<img class="k-rank-avatar" src="${avatarSrc(known.avatar)}" alt="" width="48" height="48">`
      : `<span class="k-rank-avatar is-guest">${kitIcon('user')}</span>`;
    this.$('card-board-who').textContent = known ? known.name : 'GUEST';
    // A named player's card is about the place, not who they are: the name
    // over it says nothing the face does not.
    this.viewport.querySelector('.ec-player')?.classList.toggle('is-named', !!known);
    const note = this.cardNote;
    this.$('card-board-first').classList.toggle('hidden', !note?.first || offer.kind === 'standing');
    const sub = this.$('card-board-sub');
    const said = offer.kind === 'standing' ? { tone: 'stands', text: `Best still stands  \u00b7  ${say.best(offer)}` } : note?.sub ?? null;
    sub.classList.toggle('hidden', !said);
    sub.className = `k-rank-best k-t-small${said ? ` is-${said.tone}` : ' hidden'}`;
    sub.innerHTML = said ? `${kitIcon('trophy')}<span>${escapeName(said.text)}</span>` : '';
    const door = `${kitIcon('chart')}<span>Leaderboard</span>${kitIcon('chevron-right', 'is-chevron')}`;
    const place = (n: number) => `You are <b>#${n}</b> on the leaderboard`;
    // Cleared up front, so the two "view leaderboard" states cannot inherit a
    // shimmer from an offer the player has already answered.
    key.classList.remove('is-offer');
    // Said where the key is asking, and nowhere else. One class on the strip
    // rather than a toggle at each of the three places the form opens and
    // closes: the footnote then cannot fall out of step with the key it is
    // under, because the same state draws both.
    this.$('card-board').classList.toggle('is-asking', offer.kind === 'claim' || offer.kind === 'name');
    if (offer.kind === 'private') {
      // The innings was good enough and the window cannot keep a player id, so
      // the strip says so plainly rather than offering a form that would file a
      // row nobody could ever come back to. The board is still worth a look.
      this.$('card-board-head').innerHTML = 'Private window — this innings can’t go on the board';
      this.$('card-peek').innerHTML =
        '<p class="peek-note">Open the game in a normal tab to register a score.</p>';
      key.innerHTML = door;
    } else if (offer.kind === 'practice' && offer.why === 'building') {
      // A mode still being built, with no board of its own to go on yet.
      this.$('card-board-head').innerHTML = 'Super10 is still being built';
      this.$('card-peek').innerHTML =
        '<p class="peek-note">Its innings don’t go on a leaderboard or count toward a career yet.</p>';
      key.innerHTML = door;
    } else if (offer.kind === 'practice') {
      // Played with a switch in the link — the nets, a full meter, one bowler
      // all innings — so not an innings anybody else could have played.
      this.$('card-board-head').innerHTML = 'Practice innings — not for the leaderboard';
      this.$('card-peek').innerHTML =
        '<p class="peek-note">Played with a test switch in the link. Open the plain link to register a score.</p>';
      key.innerHTML = door;
    } else if (offer.kind === 'standing') {
      // Their own row is the news, not this innings. What it says is what still
      // stands, and the only thing left to offer is the board it stands on.
      this.$('card-board-head').innerHTML = place(offer.place);
      this.$('card-peek').innerHTML = say.held(offer.place);
      key.innerHTML = door;
    } else if (offer.kind === 'placed') {
      // On the board already, with nothing to press: the place, the rows
      // either side, and the way to the board. While the store is asked the
      // row is drawn from this innings; once it answers, from the board.
      this.$('card-board-head').innerHTML = offer.place ? place(offer.place) : 'Your innings is on the leaderboard';
      this.$('card-peek').innerHTML = !offer.place ? ''
        : offer.posting ? say.peek(offer.place, known?.name) : say.held(offer.place);
      key.innerHTML = door;
    } else if (offer.kind === 'name') {
      // No place on a board this time, and no name yet. The name is the thing
      // worth having anyway: it is what keeps a career on a new phone and puts
      // it on the career boards. Asked the way a place is asked for — the same
      // form, the same light across the key — because it is the same choice.
      this.$('card-board-head').innerHTML = 'Claim your name';
      this.$('card-peek').innerHTML = '<p class="peek-note">Keep your runs, rank and career on any phone.</p>';
      key.textContent = 'CLAIM YOUR NAME';
      key.classList.add('is-offer');
    } else {
      this.$('card-board-head').innerHTML = offer.place
        ? `Congrats! You secured <b>${ordinal(offer.place)}</b> position on leaderboard`
        : 'Put this innings on the board';
      // With no board fetched there is nothing to sit between, so the strip is
      // the banner and the key alone rather than three empty rows.
      this.$('card-peek').innerHTML = offer.place ? say.peek(offer.place) : '';
      key.textContent = 'REGISTER SCORE ON LEADERBOARD';
      // The shimmer belongs to the offer, not to the key. This is the one
      // state where the key is asking for something rather than going
      // somewhere, and a light running across it is what makes a player look
      // at it twice. On "view leaderboard" the same light would be a door
      // waving at somebody who has already decided.
      key.classList.add('is-offer');
    }
    this.$('card-board').classList.remove('hidden');
  }

  /**
   * What the rank header says under the place, which the game knows and the
   * card does not: a first innings (the chip by the name), a new best and how
   * far it climbed, or how far off the fifty a place below it is. Cleared for
   * every new innings; a best that still stands is the card's own to say.
   */
  cardNote: { first: boolean; sub: { tone: 'new' | 'off' | 'stands'; text: string } | null } | null = null;

  /** Which card the strip is living in at the moment. */
  private stripHost: 'end' | 'end-survive' = 'end';

  /**
   * The strip, moved to whichever card is about to go up. A move rather than a
   * copy: the ids go with it, so every method that reaches for `card-board`,
   * `claim` or `card-claim` goes on working without knowing which card it is
   * standing in.
   */
  private hostStrip(surviving: boolean) {
    const host = surviving ? 'end-survive' : 'end';
    if (this.stripHost === host) return;
    // The career widget goes with it. It is the same one thing — a way to your
    // own figures from the card you have just finished on — and both modes want
    // it in the same place, under the board and above the keys. Moved rather
    // than duplicated, for the reason the strip is moved: the ids travel, so
    // everything that reaches for `card-career` goes on working without knowing
    // which card it is standing in. The career key rides along for the same
    // reason — it was left behind on the Blast card at first, so a Test innings
    // ended on a card with no key on it and nothing said why. The password
    // card goes first, straight under the score, for the same reason: left
    // on the Blast card, a Survival innings never showed it.
    const player = this.viewport.querySelector('.ec-player')!;
    const moving = [this.$('chase-strip'), this.$('card-password'), player, this.$('card-key')];
    if (surviving) this.$('survive-strip').append(...moving);
    else {
      const card = this.$('end').querySelector('.scorecard')!;
      const after = this.$('end').querySelector('#feedback-card');
      for (const one of moving) card.insertBefore(one, after);
    }
    this.stripHost = host;
  }

  /** What the strip's key should do: open the form, or open the board. */
  get offerKind() { return this.offer.kind; }

  /**
   * Whether the player already has a row this innings is about to replace. The
   * submit key says so, because "put me on the board" is the wrong sentence for
   * somebody who is on it and about to move up.
   */
  onTheBoard(already: boolean) { this.onBoard = already; }

  /** The form, once the player has asked for it. */
  get claimOpen() { return !this.$('card-claim').classList.contains('hidden'); }

  /**
   * The strip morphs rather than the card growing: the peek and the register
   * key step aside and the picker and the field take exactly their place, so
   * nothing above moves while the player is filling it in.
   */
  openClaim() {
    this.$('card-peek').classList.add('hidden');
    this.$('claim').classList.add('hidden');
    this.$('card-claim').classList.remove('hidden');
    this.$(this.stripHost).classList.add('is-claiming');
    // A returning player's own kit, or the one this player was dealt. Never kit
    // zero: opening on the same kit for everybody is what put one colour all
    // over the board.
    this.kit = this.claimed?.avatar ?? this.deal.opening;
    this.$('claim-picker').innerHTML = pickerMarkup(this.kit, this.deal.order);
    this.$('claim-picker').querySelectorAll<HTMLButtonElement>('.kit-option').forEach(option => {
      option.onclick = () => this.chooseKit(Number(option.dataset.kit));
    });
    const field = this.$('claim-name') as HTMLInputElement;
    field.value = this.claimed?.name ?? '';
    this.$('claim-error').classList.add('hidden');
    this.$('claim-back').classList.add('hidden');
    this.$('claim-back').innerHTML = '';
    this.claimSending(false);
    field.focus();
  }

  private chooseKit(kit: number) {
    this.kit = ((kit % AVATARS) + AVATARS) % AVATARS;
    // Which kit a disc is, off the disc itself. It used to be its position in
    // the row, which was the same thing only while the row was in kit order —
    // and it is dealt now, so the ring would have landed on the wrong face.
    this.$('claim-picker').querySelectorAll<HTMLButtonElement>('.kit-option').forEach(option => {
      const mine = Number(option.dataset.kit) === this.kit;
      option.classList.toggle('is-chosen', mine);
      option.setAttribute('aria-checked', String(mine));
    });
  }

  /** What the player is offering: the kit they picked and the name they typed. */
  get claimEntry() {
    return { name: (this.$('claim-name') as HTMLInputElement).value, avatar: this.kit };
  }

  /** The form, while the store is thinking about it. */
  claimSending(sending: boolean) {
    const send = this.$('claim-send') as HTMLButtonElement;
    send.disabled = sending;
    send.textContent = sending ? 'SENDING…'
      : this.offer.kind === 'name' ? 'CLAIM MY NAME'
      : this.onBoard ? 'UPDATE MY RANK' : 'PUT ME ON THE BOARD';
  }

  /**
   * The store turned it down, and the player can do something about it.
   *
   * One refusal is not like the others. A name already held is the only moment
   * in this game where a player who has lost their record gives us evidence of
   * it: they typed the name they have always batted under, and it is taken,
   * and the person holding it is almost always them. So that one comes with a
   * way back rather than a wall — with the name they typed carried over, since
   * retyping it ten seconds later would read as the screen not listening.
   */
  claimFailed(reason: string, taken = false, held?: string) {
    this.claimSending(false);
    this.$('claim-error').textContent = reason;
    this.$('claim-error').classList.remove('hidden');
    const back = this.$('claim-back');
    back.classList.toggle('hidden', !taken);
    back.innerHTML = taken ? restoreLinkMarkup('claim-restore', RESTORE_TAKEN) : '';
    // From the name that is held: for "Rohit 2" refused as a sibling, "Rohit".
    if (taken) this.$('claim-restore').onclick = () => { track('restore-open-taken', 'Restore opened from a name already held'); this.openRestore(held ?? this.claimEntry.name); };
  }

  /**
   * The screen that takes a key back, wherever it was opened from.
   *
   * Held open while the store is asked rather than closed on submit: a wrong
   * key is the likely outcome the first time somebody reads their own
   * handwriting, and a screen that shuts on every try makes the second try a
   * journey instead of a correction.
   */
  openRestore(name = '', local: LocalCareer | null = null) {
    this.restoreView = { name, local, sending: false, error: null, by: 'password', found: null, picked: null, inApp: insideAnApp(navigator.userAgent) };
    this.drawRestore();
    // Opened with a name — the one the gate was just told is taken — so the
    // list is asked for at once, with that name already picked if it is there.
    if (this.restoreFindable(name)) this.onRestoreFind?.(name);
  }

  /** What the player is offering: the name, and the password or the key, whichever this sheet is asking for. */
  get restoreEntry(): RestoreEntry {
    const name = (this.$('restore-name') as HTMLInputElement).value;
    const key = document.getElementById('restore-key') as HTMLInputElement | null;
    if (key) return { name, key: key.value };
    return { name, password: (this.$('restore-password') as HTMLInputElement).value };
  }

  /** Whether what is typed is enough to ask the list for. */
  private restoreFindable(name: string) {
    return [...name.replace(/[^\p{L}\p{N}]/gu, '')].length >= FIND_FROM;
  }

  /**
   * The list for a name, as the store answered it. Dropped if the name has
   * been typed on since — a slow answer for "Gau" must not land over "Gaurav".
   * Where one player is listed under exactly what was typed, they are picked.
   */
  restoreFound(name: string, found: FoundPlayer[] | null, reason: string | null = null) {
    const view = this.restoreView;
    const field = document.getElementById('restore-name') as HTMLInputElement | null;
    if (!view || view.done || !field || field.value !== name) return;
    const fold = (one: string) => one.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
    const exact = found?.find(one => fold(one.name) === fold(name));
    const picked = view.picked && found?.some(one => fold(one.name) === fold(view.picked!)) ? view.picked : exact?.name ?? null;
    this.restoreView = { ...view, name, found, picked, findError: reason };
    // Whether the name typed turned anybody up: none is a player with no
    // password, or one who never had a name here.
    if (found) trackOnce(found.length ? 'restore-find-listed' : 'restore-find-none', found.length ? 'Restore search listed players' : 'Restore search found nobody');
    this.drawFound();
  }

  /** The list redrawn on its own, and its rows wired: a tap picks the name and moves to the password. */
  private drawFound() {
    const view = this.restoreView;
    const list = document.getElementById('restore-found');
    if (!view || !list) return;
    list.innerHTML = foundMarkup(view);
    for (const img of list.querySelectorAll<HTMLImageElement>('img')) retryImage(img);
    list.querySelectorAll<HTMLButtonElement>('.rs-found-row').forEach(row => {
      row.onclick = () => {
        const name = row.dataset.name ?? '';
        const field = this.$('restore-name') as HTMLInputElement;
        field.value = name;
        if (this.restoreView) this.restoreView = { ...this.restoreView, name, picked: name };
        trackOnce('restore-picked', 'Picked themselves off the restore list');
        this.drawFound();
        (document.getElementById('restore-password') as HTMLInputElement | null)?.focus();
      };
    });
  }

  /** The kit of a player the list showed by this name, for the forgot-password sheets; the first kit where it did not. */
  restoreAvatarOf(name: string): number {
    const fold = (one: string) => one.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
    return this.restoreView?.found?.find(one => fold(one.name) === fold(name))?.avatar ?? 0;
  }

  /** The game asks the store for the list. Debounced here, so a name typed fast is one question. */
  onRestoreFind: ((name: string) => void) | null = null;
  private findTimer = 0;

  /** The form, while the store is thinking about it. */
  restoreSending(sending: boolean) {
    if (!this.restoreView) return;
    this.restoreView = { ...this.restoreView, sending, error: sending ? null : this.restoreView.error };
    this.drawRestore();
  }

  /** Turned down, and the key field left holding what they typed to correct it. */
  restoreFailed(reason: string) {
    if (!this.restoreView) return;
    this.restoreView = { ...this.restoreView, sending: false, error: reason };
    this.drawRestore();
  }

  closeRestore() {
    this.restoreView = null;
    this.$('restore-overlay').classList.add('hidden');
    this.$('restore-overlay').innerHTML = '';
    // The story can be under it now, since the story carries the key.
    const stacked = ['board-overlay', 'stats-overlay', 'whatsnew-overlay', 'end', 'end-survive', 'modes', 'pause-overlay']
      .some(id => !this.$(id).classList.contains('hidden'));
    this.viewport.classList.toggle('modal-open', stacked);
  }

  get restoreOpen() { return !this.$('restore-overlay').classList.contains('hidden'); }

  /**
   * Who is batting: the gate before an innings, or the same sheet from My
   * Stats. Held open while the store is asked, for the reason the restore sheet
   * is: a name turned down is corrected, not started again.
   */
  openProfile(view: ProfileView) {
    track(view.gate ? 'profile-gate' : 'profile-edit', view.gate ? 'Asked who is batting before an innings' : 'Details opened from My Stats');
    this.profileView = view;
    this.drawProfile();
  }

  profileSending(sending: boolean) {
    if (!this.profileView) return;
    this.profileView = { ...this.profileView, ...this.profileEntry, sending, error: sending ? null : this.profileView.error, held: null };
    this.drawProfile();
  }

  profileFailed(reason: string, how: { held?: string | null; offline?: boolean } = {}) {
    if (!this.profileView) return;
    this.profileView = {
      ...this.profileView, ...this.profileEntry, sending: false, error: reason, held: how.held ?? null,
      offline: this.profileView.offline || !!how.offline,
    };
    this.drawProfile();
  }

  closeProfile() {
    this.profileView = null;
    this.$('profile-overlay').classList.add('hidden');
    this.$('profile-overlay').innerHTML = '';
    const stacked = ['board-overlay', 'stats-overlay', 'whatsnew-overlay', 'end', 'end-survive', 'modes', 'pause-overlay']
      .some(id => !this.$(id).classList.contains('hidden'));
    this.viewport.classList.toggle('modal-open', stacked);
  }

  get profileOpen() { return !!this.profileView; }

  /** What the player is offering: the name typed, and the kit and hand picked. */
  get profileEntry() {
    const field = document.getElementById('profile-name') as HTMLInputElement | null;
    const view = this.profileView;
    const bio = document.getElementById('profile-bio') as HTMLTextAreaElement | null;
    return {
      name: field?.value ?? view?.name ?? '', avatar: view?.avatar ?? 0, hand: view?.hand ?? 'right' as Hand,
      ...(bio ? { bio: bio.value, bioWas: view?.bio ?? '' } : {}),
    };
  }

  /** What the game does with the answer, and with "bat now" when the board is away. The store is the game's. */
  onProfile: ((entry: { name: string; avatar: number; hand: Hand; bio?: string; bioWas?: string }) => void) | null = null;
  onProfileSkip: ((entry: { name: string; avatar: number; hand: Hand }) => void) | null = null;
  /** The edit key on My Stats. The game knows who the player is. */
  onProfileEdit: (() => void) | null = null;
  /** The gate's back key: the game lets the innings go and puts the cover up. */
  onProfileLeave: (() => void) | null = null;

  private profileView: ProfileView | null = null;

  /** Drawn whole, like the restore sheet, with what was typed carried across. */
  private drawProfile() {
    const overlay = this.$('profile-overlay');
    const view = this.profileView;
    if (!view) return this.closeProfile();
    overlay.innerHTML = profileMarkup(view);
    overlay.classList.remove('hidden');
    this.viewport.classList.add('modal-open');
    // The faces are the one thing on this sheet fetched rather than bundled,
    // and a phone's first visit has dropped them all at once — a sheet of
    // broken pictures that only a reload mended. So a face that fails asks
    // again, a moment later each time, on a request of its own.
    for (const img of overlay.querySelectorAll<HTMLImageElement>('img')) retryImage(img);
    const close = document.getElementById('profile-close');
    if (close) close.onclick = () => this.closeProfile();
    // Back to the cover from the gate: no innings without a name, so the way
    // out is the way in, and the innings it was asked for is let go.
    const leave = document.getElementById('profile-leave');
    if (leave) leave.onclick = () => this.onProfileLeave?.();
    // The big face at the top is the avatar picked, the name over it the one
    // being typed, and the chip under it the hand chosen.
    const face = overlay.querySelector<HTMLElement>('.welcome-face');
    const plate = this.$('welcome-name');
    const field = this.$('profile-name') as HTMLInputElement;
    // The key to go wakes with the first letter typed, and sleeps again if the
    // name is cleared.
    const go = this.$('profile-send') as HTMLButtonElement;
    field.oninput = () => {
      plate.textContent = plateName(field.value);
      plate.classList.toggle('is-empty', !named(field.value));
      if (this.profileView?.sending) return;
      go.disabled = !named(field.value);
    };
    overlay.querySelectorAll<HTMLButtonElement>('.kit-option').forEach(option => {
      option.onclick = () => {
        const kit = Number(option.dataset.kit);
        const big = this.$('welcome-face') as HTMLImageElement;
        big.dataset.tries = '0';
        big.src = avatarSrc(kit);
        face?.classList.remove('is-picked');
        void face?.offsetWidth;
        face?.classList.add('is-picked');
        if (this.profileView) this.profileView = { ...this.profileView, avatar: kit };
        overlay.querySelectorAll<HTMLButtonElement>('.kit-option').forEach(one => {
          const mine = Number(one.dataset.kit) === kit;
          one.classList.toggle('is-chosen', mine);
          one.setAttribute('aria-checked', String(mine));
        });
      };
    });
    overlay.querySelectorAll<HTMLButtonElement>('.profile-hand-option').forEach(option => {
      option.onclick = () => {
        const hand = option.dataset.hand === 'left' ? 'left' : 'right';
        if (this.profileView) this.profileView = { ...this.profileView, hand };
        this.$('welcome-hand').textContent = handWord(hand);
        overlay.querySelectorAll<HTMLButtonElement>('.profile-hand-option').forEach(one => {
          const mine = one.dataset.hand === hand;
          one.classList.toggle('is-chosen', mine);
          one.setAttribute('aria-checked', String(mine));
        });
      };
    });
    const restore = document.getElementById('profile-restore');
    if (restore) restore.onclick = () => { track('restore-open-taken', 'Restore opened from a name already held'); this.openRestore(view.held ?? this.profileEntry.name); };
    const played = document.getElementById('profile-played');
    if (played) played.onclick = () => this.onRestoreOpen?.('profile');
    const pass = document.getElementById('profile-password-go');
    if (pass) pass.onclick = () => this.onPasswordOpen?.('details');
    const skip = document.getElementById('profile-skip');
    if (skip) skip.onclick = () => this.onProfileSkip?.(this.profileEntry);
    this.wireBio();
    (this.$('profile-form') as HTMLFormElement).onsubmit = event => {
      event.preventDefault();
      if (this.profileView?.sending || !named(field.value)) return;
      const bio = document.getElementById('profile-bio') as HTMLTextAreaElement | null;
      if (bio && bioProblem(bio.value)) { this.showBioProblem(bioProblem(bio.value)); bio.focus(); return; }
      this.onProfile?.(this.profileEntry);
    };
    // Not focused on a phone: the keyboard would come up over the card the
    // player has not seen yet. A fine pointer has no keyboard to raise.
    if (!view.sending && view.fresh && matchMedia('(pointer: fine)').matches) field.focus();
  }

  /**
   * The bio field's life: past eighty it is cut, and the line under it says
   * so; the count turns to what is left from seventy; the three ideas stand
   * while it is empty and in use; and half a second after the typing stops
   * it is held to the store's own rules, so a refusal costs no round trip.
   */
  private wireBio() {
    const bio = document.getElementById('profile-bio') as HTMLTextAreaElement | null;
    if (!bio) return;
    const count = this.$('bio-count'), note = this.$('bio-note'), ideas = this.$('bio-ideas');
    let timer = 0;
    const said = () => {
      const chars = bioChars(bio.value);
      if (chars.length > BIO_MAX) {
        bio.value = chars.slice(0, BIO_MAX).join('');
        note.textContent = 'Cut to 80 characters';
        note.classList.add('is-cut');
      }
      const n = Math.min(BIO_MAX, chars.length);
      count.textContent = bioCount(n);
      count.classList.toggle('is-near', n >= 70);
      ideas.classList.toggle('hidden', !!bio.value.trim());
      window.clearTimeout(timer);
      timer = window.setTimeout(() => this.showBioProblem(bioProblem(bio.value)), 500);
    };
    bio.oninput = () => {
      if (note.classList.contains('is-cut') && bioChars(bio.value).length < BIO_MAX) {
        note.textContent = 'Shown on your profile to anyone who opens it.';
        note.classList.remove('is-cut');
      }
      said();
    };
    // Enter is done, not a new line: a bio is one line.
    bio.onkeydown = event => { if (event.key === 'Enter') { event.preventDefault(); bio.blur(); } };
    for (const idea of ideas.querySelectorAll<HTMLElement>('.bio-idea')) {
      idea.onclick = () => { bio.value = idea.dataset.idea ?? ''; said(); bio.focus(); };
    }
  }

  /** A bio's refusal under the field, or none. */
  private showBioProblem(problem: string | null) {
    const line = document.getElementById('bio-problem');
    const bio = document.getElementById('profile-bio');
    if (!line || !bio) return;
    const why = problem === 'Keep contact details and links out of your bio.'
      ? `${problem} Many players are young, and a bio is never a way to reach someone.` : problem ?? '';
    line.textContent = why;
    line.classList.toggle('hidden', !problem);
    bio.classList.toggle('is-wrong', !!problem);
    bio.setAttribute('aria-invalid', String(!!problem));
  }

  /** The bio as the store now has it, onto My profile. */
  statsBio(bio: string | null) {
    if (!this.activity) return;
    this.statsActivity({ ...this.activity, bio });
  }

  /* ── Career password ─────────────────────────────────────────────────────
     The one sheet every way in opens (Password.ts), the question list over
     it, the nudge sheet, and the forgot-password sheets. One overlay holds
     whichever is up; the game decides when and keeps what the store said. */

  /** The My Stats card's figures, asked when the page is drawn: null where no card is due. */
  passwordNow: (() => { runs: number } | null) | null = null;
  /** A way into the sheet was taken: the card on My Stats or the end card, the nudge, Your details, Welcome back. */
  onPasswordOpen: ((from: string) => void) | null = null;
  /** The sheet's answer, already held to the rules. The store is the game's. */
  onPasswordSave: ((entry: PasswordEntry, mode: PasswordMode) => void) | null = null;
  /** Put away by hand, before anything was saved: which sheet it was. */
  onPasswordClosed: ((kind: string) => void) | null = null;
  /** Forgot password, from the restore sheet, for this name. */
  onRestoreForgot: ((name: string) => void) | null = null;
  /** The forgot sheet's answer to the security question. */
  onAnswer: ((answer: string) => void) | null = null;

  private passwordView: PasswordSheetView | null = null;
  private passwordKind: string | null = null;
  private passwordValues: PasswordEntry = { password: '', confirm: '', question: null, answer: '' };
  private answerView: Parameters<typeof answerSheetMarkup>[0] | null = null;

  get passwordOpen() { return !this.$('password-overlay').classList.contains('hidden'); }

  private passwordLayer(kind: string, html: string) {
    const overlay = this.$('password-overlay');
    this.passwordKind = kind;
    overlay.innerHTML = html;
    overlay.classList.remove('hidden');
    this.viewport.classList.add('modal-open');
    for (const img of overlay.querySelectorAll<HTMLImageElement>('img')) retryImage(img);
    const scrim = overlay.firstElementChild as HTMLElement | null;
    if (scrim) scrim.onclick = event => { if (event.target === scrim) this.closePassword(true); };
    for (const x of overlay.querySelectorAll<HTMLElement>('.pw-close')) x.onclick = () => this.closePassword(true);
  }

  /** Down. `byHand` when the player put it away, which the game counts. */
  closePassword(byHand = false) {
    const kind = this.passwordKind;
    this.passwordView = null;
    this.passwordKind = null;
    this.answerView = null;
    const overlay = this.$('password-overlay');
    overlay.classList.add('hidden');
    overlay.innerHTML = '';
    const stacked = ['board-overlay', 'stats-overlay', 'whatsnew-overlay', 'end', 'end-survive', 'modes', 'pause-overlay', 'profile-overlay', 'restore-overlay']
      .some(id => !this.$(id).classList.contains('hidden'));
    this.viewport.classList.toggle('modal-open', stacked);
    if (byHand && kind) this.onPasswordClosed?.(kind);
  }

  /** The sheet, fresh: what was typed last time is not carried into a new one. */
  openPassword(view: PasswordSheetView) {
    this.passwordValues = { password: '', confirm: '', question: view.question, answer: '' };
    this.passwordView = { ...view, picking: false, sending: false, error: null };
    this.drawPassword();
  }

  passwordSending(sending: boolean) {
    if (!this.passwordView) return;
    this.capturePassword();
    this.passwordView = { ...this.passwordView, sending, error: sending ? null : this.passwordView.error };
    this.drawPassword();
  }

  passwordFailed(reason: string) {
    if (!this.passwordView) return;
    this.capturePassword();
    this.passwordView = { ...this.passwordView, sending: false, error: reason };
    this.drawPassword();
  }

  private capturePassword() {
    const read = (id: string) => (document.getElementById(id) as HTMLInputElement | null)?.value;
    this.passwordValues = {
      ...this.passwordValues,
      password: read('pw-new') ?? this.passwordValues.password,
      confirm: read('pw-confirm') ?? this.passwordValues.confirm,
      answer: read('pw-answer') ?? this.passwordValues.answer,
    };
  }

  /** Drawn whole, like the other sheets, with what was typed written back. */
  private drawPassword() {
    const view = this.passwordView;
    if (!view) return this.closePassword();
    const values = this.passwordValues;
    if (view.picking) {
      this.passwordLayer(view.mode, passwordSheetMarkup(view));
      const overlay = this.$('password-overlay');
      overlay.querySelectorAll<HTMLButtonElement>('.pw-option').forEach(option => {
        option.onclick = () => { this.passwordView = { ...view, question: Number(option.dataset.q) }; this.drawPassword(); };
      });
      const back = (question: number | null) => {
        if (question !== values.question) this.passwordValues = { ...values, question, answer: '' };
        this.passwordView = { ...view, picking: false, question };
        this.drawPassword();
      };
      this.$('pw-q-use').onclick = () => back(view.question);
      this.$('pw-q-none').onclick = () => back(null);
      return;
    }
    this.passwordLayer(view.mode, passwordSheetMarkup({ ...view, question: values.question }));
    const field = (id: string) => document.getElementById(id) as HTMLInputElement | null;
    const pw = field('pw-new')!, confirm = field('pw-confirm')!, answer = field('pw-answer');
    pw.value = values.password; confirm.value = values.confirm; if (answer) answer.value = values.answer;
    const rules = () => {
      const states = ruleStates(pw.value, confirm.value, view.name);
      for (const li of this.$('pw-rules').querySelectorAll<HTMLElement>('li')) {
        const state = states[li.dataset.rule as keyof typeof states];
        li.className = `is-${state}`;
        const mark = li.querySelector('i');
        if (mark) mark.innerHTML = state === 'bad' ? kitIcon('alert') : kitIcon('check');
      }
    };
    pw.oninput = rules; confirm.oninput = rules; rules();
    for (const show of this.$('password-overlay').querySelectorAll<HTMLButtonElement>('.pw-show')) {
      show.onclick = () => {
        const input = field(show.dataset.for ?? '');
        if (!input) return;
        const shown = input.type === 'password';
        input.type = shown ? 'text' : 'password';
        show.textContent = shown ? 'HIDE' : 'SHOW';
        show.setAttribute('aria-pressed', String(shown));
      };
    }
    const pick = document.getElementById('pw-question');
    if (pick) pick.onclick = () => { this.capturePassword(); this.passwordView = { ...view, picking: true, question: this.passwordValues.question }; this.drawPassword(); };
    (this.$('pw-form') as HTMLFormElement).onsubmit = event => {
      event.preventDefault();
      if (this.passwordView?.sending) return;
      this.capturePassword();
      const entry = this.passwordValues;
      const kept = !!view.answerKept && entry.question === view.question;
      const problem = entryProblem(entry, view.name, view.mode, kept);
      if (problem) return this.passwordFailed(problem);
      this.onPasswordSave?.(entry, view.mode);
    };
    if (!view.sending) (view.error && answer && !answer.value && values.question !== null ? answer : pw).focus();
  }

  /** Saved: protected, or changed. */
  passwordDone(name: string, avatar: number, changed = false) {
    this.passwordView = null;
    this.passwordLayer('done', passwordDoneMarkup(name, avatar, changed));
    const done = this.$('pw-done');
    done.onclick = () => this.closePassword();
    done.focus();
  }

  /** The sheet that asks outright, after three end cards walked past. */
  openNudge(figures: NudgeFigures) {
    this.passwordLayer('nudge', nudgeSheetMarkup(figures));
    this.$('pw-nudge-set').onclick = () => { this.closePassword(); this.onPasswordOpen?.('nudge'); };
    this.$('pw-nudge-later').onclick = () => this.closePassword(true);
  }

  /** Forgot password, with a question to answer. */
  openAnswer(view: Parameters<typeof answerSheetMarkup>[0]) {
    const typed = (document.getElementById('rq-answer') as HTMLInputElement | null)?.value ?? '';
    this.answerView = view;
    this.passwordLayer('forgot', answerSheetMarkup(view));
    const input = this.$('rq-answer') as HTMLInputElement;
    if (view.sending || view.error) input.value = typed;
    (this.$('rq-form') as HTMLFormElement).onsubmit = event => {
      event.preventDefault();
      if (this.answerView?.sending || !input.value.trim()) return;
      this.onAnswer?.(input.value);
    };
    this.$('rq-key').onclick = () => { this.closePassword(); this.restoreByKey(); };
    if (!view.sending) input.focus();
  }

  answerSending(sending: boolean) { if (this.answerView) this.openAnswer({ ...this.answerView, sending, error: null }); }
  answerFailed(reason: string) { if (this.answerView) this.openAnswer({ ...this.answerView, sending: false, error: reason }); }

  /** Forgot password, with no question: the career key, and what happens with no key either. */
  openNoQuestion() {
    this.passwordLayer('forgot', noQuestionMarkup());
    this.$('rq-use-key').onclick = () => { this.closePassword(); this.restoreByKey(); };
    this.$('rq-back').onclick = () => this.closePassword();
  }

  /** The restore sheet, turned to its career key face, keeping the name. */
  restoreByKey() {
    if (!this.restoreView) this.restoreView = { name: '', sending: false, error: null };
    this.restoreView = { ...this.restoreView, by: 'key', error: null, name: this.restoreView.picked ?? this.restoreView.name };
    this.drawRestore();
  }

  /**
   * The end card's password card, in the slot above the career key's old
   * place, or nothing. Emptied when not shown, for the reason the key slot is:
   * the node is shared by every end card.
   */
  passwordCard(view: { runs: number; best: number | null } | null) {
    const slot = this.$('card-password');
    slot.classList.toggle('hidden', !view);
    slot.innerHTML = view ? passwordCardMarkup({ place: 'end', runs: view.runs, best: view.best }) : '';
    const go = document.getElementById('card-password-go');
    if (go) go.onclick = () => this.onPasswordOpen?.('end');
  }

  private wirePasswordCards() {
    for (const go of document.querySelectorAll<HTMLButtonElement>('.stats-slide .pw-card-go')) go.onclick = () => this.onPasswordOpen?.('stats');
  }

  /** What the game does with a name and a password, or a name and a key. The store is the game's. */
  onRestore: ((entry: RestoreEntry) => void) | null = null;

  /**
   * Asking for a key to replace the one this browser does not have.
   *
   * The only way out of `lost`. A key is shown once and kept nowhere but a
   * salted hash, so the one that was issued cannot be produced again by
   * anybody — a new one is the only thing that can be offered, and making it
   * is what stops the old one working.
   */
  onNewKey: (() => void) | null = null;

  /**
   * It worked, said on the screen the player was already on.
   *
   * A toast rather than a screen of its own: what they wanted was their record,
   * and the record is behind this — so the right thing to do is get out of the
   * way and let them see it, not stand in front of it with good news.
   */
  restoreDone(name: string, offerPassword = false) {
    this.restoreView = { done: { name, offerPassword } };
    this.drawRestore();
  }

  private restoreView: RestoreView | null = null;

  /**
   * Whether the game wants the way back offered where it fits.
   *
   * Asked rather than remembered, for the reason `keyNow` is asked: the answer
   * changes underneath this screen. Somebody claims a name; somebody brings a
   * record back. Held as a field it was set true once at startup and stayed
   * true — so the offer went on standing at the foot of My Stats for a player
   * who had just used it, and for every registered player who never needed it.
   */
  restoreNow: (() => boolean) | null = null;
  private get offerRestore() { return this.restoreNow?.() ?? false; }

  /**
   * Takes the board's offer off the screen it is already standing on.
   *
   * The flag beside it decides whether one is *drawn*, and the board is only
   * drawn when it is opened — so a record brought back from the board itself
   * left the offer sitting under it, asking a player who had just answered it.
   * The node is removed the same way its own cross removes it.
   */
  dropBoardRestore() {
    const go = document.getElementById('board-restore-go');
    (go?.closest('.restore-panel') ?? go)?.remove();
  }

  /** The link on an empty card, which is drawn with the card and so rewired with it. */
  private wireRestoreLink() {
    const link = document.getElementById('stats-restore');
    if (link) link.onclick = () => this.onRestoreOpen?.('stats');
  }

  /** Where the offer was taken up, so the game can say which door was used. */
  onRestoreOpen: ((from: string) => void) | null = null;

  /**
   * Drawn whole every time, so the three states it has — asking, checking,
   * refused — cannot drift apart. What that costs is the caret: the fields are
   * written back from what was in them, and focus is put where the player was.
   */
  private drawRestore() {
    const overlay = this.$('restore-overlay');
    if (!this.restoreView) return this.closeRestore();
    const value = (id: string) => (document.getElementById(id) as HTMLInputElement | null)?.value ?? '';
    const held = this.restoreOpen && document.getElementById('restore-name')
      ? { name: value('restore-name'), key: value('restore-key'), password: value('restore-password') }
      : null;
    if (held && !this.restoreView.done) this.restoreView = { ...this.restoreView, name: held.name };
    overlay.innerHTML = restoreMarkup(this.restoreView);
    overlay.classList.remove('hidden');
    this.viewport.classList.add('modal-open');
    const scrim = overlay.firstElementChild as HTMLElement | null;
    if (scrim) scrim.onclick = event => { if (event.target === scrim) this.closeRestore(); };
    if (this.restoreView.done) {
      const away = this.$('restore-done');
      away.onclick = () => this.closeRestore();
      // Back by a career key with no password behind it: the offer of one.
      const set = document.getElementById('restore-set-password');
      if (set) set.onclick = () => { this.closeRestore(); this.onPasswordOpen?.('welcome'); };
      if (set) track('password-welcome-offered', 'Welcome back offered a password');
      (set ?? away).focus();
      return;
    }
    const name = this.$('restore-name') as HTMLInputElement;
    // The key or the password, whichever this sheet is asking for.
    const secret = (document.getElementById('restore-key') ?? this.$('restore-password')) as HTMLInputElement;
    if (held) { name.value = held.name; secret.value = secret.id === 'restore-key' ? held.key : held.password; }
    this.$('restore-close').onclick = () => this.closeRestore();
    (this.$('restore-form') as HTMLFormElement).onsubmit = event => {
      event.preventDefault();
      if (this.restoreView?.sending) return;
      this.onRestore?.(this.restoreEntry);
    };
    // Between the two ways back, carrying the name across.
    const switchTo = (by: 'password' | 'key') => () => {
      if (!this.restoreView) return;
      this.restoreView = { ...this.restoreView, by, error: null };
      track(`restore-switch-${by}`, `Restore turned to the ${by}`);
      this.drawRestore();
    };
    const byKey = document.getElementById('restore-by-key');
    if (byKey) byKey.onclick = switchTo('key');
    const byPassword = document.getElementById('restore-by-password');
    if (byPassword) byPassword.onclick = switchTo('password');
    // Forgot password: the name the sheet holds, picked or typed in whole.
    const forgot = document.getElementById('restore-forgot');
    if (forgot) forgot.onclick = () => {
      const who = this.restoreView?.picked ?? name.value;
      if (![...who.replace(/[^\p{L}\p{N}]/gu, '')].length) return this.restoreFailed('Type the name you bat under first, then tap Forgot password?');
      this.onRestoreForgot?.(who);
    };
    if (document.getElementById('restore-found')) {
      this.drawFound();
      name.oninput = () => {
        window.clearTimeout(this.findTimer);
        const typed = name.value;
        if (this.restoreView) this.restoreView = { ...this.restoreView, name: typed, picked: null };
        if (!this.restoreFindable(typed)) {
          if (this.restoreView) this.restoreView = { ...this.restoreView, found: null, findError: null };
          return this.drawFound();
        }
        this.findTimer = window.setTimeout(() => this.onRestoreFind?.(typed), 350);
      };
    }
    if (this.restoreView.sending) return;
    // Back to whichever field still needs something: the name where it is
    // empty, the key or password otherwise — which is also where a refused try belongs.
    (name.value ? secret : name).focus();
  }

  /**
   * Done. The strip has nothing left to say, so it goes — the player is about
   * to be looking at the whole board instead, which is where the place they
   * just took is written.
   */
  claimDone() {
    this.closeClaim();
    this.$('card-board').classList.add('hidden');
  }

  /** Out of the form, back to the peek, with the offer still standing. */
  closeClaim() {
    this.$('card-claim').classList.add('hidden');
    this.$('card-peek').classList.remove('hidden');
    this.$('claim').classList.remove('hidden');
    this.$(this.stripHost).classList.remove('is-claiming');
    this.claimSending(false);
  }

  /**
   * Sends the innings out, as one key rather than two.
   *
   * It used to be a WhatsApp anchor beside an Instagram button, which was two
   * keys asking the same question and getting the same answer: on a phone both
   * ended in the system share sheet, and choosing between them before seeing
   * it was a decision nobody had the information to make. So this opens the
   * sheet with the card in it and lets the phone offer everywhere it can go —
   * WhatsApp and Instagram included.
   *
   * The caption carries the playable link, which is the whole difference
   * between a score and an invitation. Where the browser will not hand a file
   * to another app at all, WhatsApp's own link still opens with that text, so
   * the link travels even when the picture cannot.
   */
  private async shareScore() {
    const facts = this.shared;
    if (!facts) return;
    // The tap, not the delivery: whether the sheet was then sent or dismissed
    // is between the player and their phone, and no browser tells us.
    track('share-innings', 'Shared the innings');
    const url = gameLink();
    const caption = shareText(facts.runs, url);
    if (!canShareImage()) {
      window.open(whatsappLink(facts.runs, url), '_blank', 'noopener');
      return;
    }
    const status = this.$('share-status');
    try {
      const picture = await scorecardImage(facts);
      const file = new File([picture], shareFileName(facts.runs, 'card'), { type: shareFileType('card') });
      await navigator.share({ files: [file], text: caption });
    } catch (error) {
      // A cancelled sheet is the player changing their mind, not a failure.
      if (error instanceof DOMException && error.name === 'AbortError') return;
      status.textContent = 'Could not open the share sheet. Saving the picture instead.';
      status.classList.remove('hidden');
      await this.saveShare(facts, caption);
    }
  }

  /**
   * No share sheet: put the picture in the downloads folder and say so, with
   * the caption printed out so the link is still there to copy. The card
   * rather than the story frame, because the card is what the key offered.
   */
  private async saveShare(facts: CardFacts, caption: string) {
    const status = this.$('share-status');
    try {
      const picture = await scorecardImage(facts);
      const href = URL.createObjectURL(picture);
      const link = document.createElement('a');
      link.href = href; link.download = shareFileName(facts.runs, 'card');
      link.click();
      setTimeout(() => URL.revokeObjectURL(href), 10_000);
      status.textContent = `Picture saved. Post it with: ${caption}`;
    } catch {
      status.textContent = 'Could not build the picture on this browser.';
    }
    status.classList.remove('hidden');
  }

  /**
   * The meter reads full at 100 and pulses there. When the ball on its way is one
   * he can charge or sweep, it says which — the shot is worth knowing about, and
   * the timing is still the hard part.
   */
  confidence(fraction: number, primed: Primed) {
    const full = fraction >= 1;
    const meter = this.$('confidence');
    meter.setAttribute('aria-valuenow', String(Math.round(fraction * 100)));
    meter.classList.toggle('is-full', full);
    meter.classList.toggle('is-primed', !!primed);
    // The housing is shared and a player can come back here straight from a
    // Test match, so this undoes Survive rather than assuming a fresh meter:
    // without it the classic innings inherited a red, pulsing, inverted bar.
    meter.classList.remove('is-injury', 'is-hurt');
    meter.setAttribute('aria-label', 'Confidence');
    this.$('injury-cap').hidden = true;
    this.viewport.classList.remove('hurt-on');
    this.$('confidence-fill').style.width = `${Math.max(0, Math.min(1, fraction)) * 100}%`;
    // Four special strokes now, and they are swiped for differently. Saying
    // "charge it" over a ball that wants a sweep is worse than saying nothing.
    // The stroke only: the call under the batter carries the swipe, and the
    // bar is not wide enough to say both.
    this.$('confidence-label').textContent = primed ? CUES[primed].split(' — ')[0]
      : full ? 'CONFIDENCE FULL' : 'CONFIDENCE';
  }
  /**
   * The batter's injury, in the housing the confidence meter uses in the other
   * innings — the two never appear together, and a second meter would only be a
   * second thing to read in the second a ball takes to arrive.
   *
   * At critical the whole field takes a red edge. It pulses hard for three
   * beats and then holds, which is deliberate: nothing heals in this mode, so a
   * batter can be critical for a third of an innings, and a border pulsing at
   * two hertz for ninety seconds is a headache rather than a warning. The hold
   * says the same thing and goes on saying it.
   */
  /**
   * The injury meter.
   *
   * Two things are deliberately fixed here. The label stays the single word
   * INJURY whatever state he is in — it used to become ONE MORE AND HE IS OFF,
   * which is twenty-two characters where six had been, and the meter visibly
   * grew to hold them. A gauge that changes size when the news gets bad draws
   * the eye to the movement rather than to the reading, and it shoved the
   * scoreboard beside it about mid-innings.
   *
   * And the right-hand slot carries the figure rather than a caption. A
   * percentage is the same width at every value, says more than the word
   * RETIRE HURT did, and leaves the critical state to be told the way it should
   * be told: in colour, by the meter's own pulse and the red edge on the field.
   * The overlay names it once, the first time it happens, and after that the
   * player knows.
   */
  injury(fraction: number, critical: boolean) {
    const meter = this.$('confidence');
    const percent = Math.round(Math.max(0, Math.min(1, fraction)) * 100);
    meter.setAttribute('aria-label', 'Injury');
    meter.setAttribute('aria-valuenow', String(percent));
    meter.classList.remove('is-full', 'is-primed');
    meter.classList.add('is-injury');
    meter.classList.toggle('is-hurt', critical);
    this.$('confidence-fill').style.width = `${percent}%`;
    this.$('injury-cap').hidden = false;
    this.$('injury-cap').textContent = `${percent}%`;
    this.$('confidence-label').textContent = 'INJURY';
    this.viewport.classList.toggle('hurt-on', critical);
  }

  /**
   * The one time the mode explains the injury meter.
   *
   * Shown the first ball the batter is critical and never again on this device,
   * because it is a lesson rather than a warning: after it the meter's own
   * colour and the red edge on the field say the same thing without a panel.
   *
   * What it says is a trade rather than advice, and that is deliberate. The
   * obvious counsel — get behind it, defend — is the one thing the numbers say
   * not to do: blocking is what lets the ball through to the body, and a batter
   * who defends his way out of a critical meter retires hurt about six times
   * more often than one who keeps playing. So it names both costs and leaves
   * the choice where it belongs.
   */
  hurtNote(onClose: () => void, injury: number | null = null) {
    const note = this.$('hurt-note');
    // How bad, on the ring and in the line beside it.
    const hurt = injury === null ? 90 : Math.max(0, Math.min(100, Math.round(injury)));
    this.$('hurt-note-ring').innerHTML = injuryRingMarkup(hurt);
    this.$('hurt-note-injury').textContent = `Injury ${hurt}% · one more blow retires you`;
    note.classList.remove('hidden');
    this.viewport.classList.add('modal-open');
    const done = () => {
      note.classList.add('hidden');
      this.viewport.classList.remove('modal-open');
      onClose();
    };
    (this.$('hurt-note-done') as HTMLButtonElement).onclick = done;
    // On the card rather than the key: a ring round BAT ON nobody tabbed to reads as a state.
    this.settle('hurt-note');
  }
  get hurtNoteOpen() { return !this.$('hurt-note').classList.contains('hidden'); }

  /**
   * The career key, wherever it is being shown.
   *
   * One object drives four placements and the modal, because they are one
   * message: a key copied from the card on the innings screen has to retire
   * the line on the mode picker too, and a player asked twice concludes the
   * first answer did not take.
   */
  /**
   * What the player's key is, asked for rather than remembered.
   *
   * It was a field, written only where a key was drawn — the picker and the
   * end of an innings. Everywhere else read whatever those had last left
   * behind, so a player who registered and went straight to the board found
   * the field still holding the null from before they had a name, and My
   * Stats left the card out. A key is a fact about storage that four screens
   * ask about at four different moments; the only version that cannot go
   * stale is the one read when the question is asked.
   */
  keyNow: (() => KeyView | null) | null = null;
  /** Who the player bats as, asked when My Stats is drawn, for the reason `keyNow` is asked. */
  whoNow: (() => Player | null) | null = null;

  private get keyView(): KeyView | null { return this.keyNow?.() ?? null; }
  /** What the modal's two keys do. The game owns the saving. */
  /**
   * What a save key does. Answering `false` means nothing was saved — the
   * clipboard refused, or the browser blocked the window — and the sheet stays
   * up saying so, because a sheet that closes on a save that did not happen is
   * the lie this whole widget exists to avoid.
   */
  onKeySave: ((how: 'whatsapp' | 'copy' | 'image') => Promise<boolean> | boolean) | null = null;

  careerKey(view: KeyView | null, where: { panel: boolean; bar: boolean }) {
    const panel = this.$('card-key');
    const bar = this.$('mode-key');
    const show = !!view && view.state !== 'lost';
    // One slot, three occupants, never two at once. A key for whoever holds
    // one; the way to make one for whoever holds a name without one; and the
    // way back for whoever holds neither. They are decided by the same two
    // facts and cannot overlap, so the player sees one object on that strip of
    // card that changes what it says, rather than three arguing over the room.
    //
    // The middle one was missing, and the hole it left was the whole board:
    // every name claimed before keys existed has none, so every one of those
    // players finished an innings and was shown nothing.
    //
    // The key itself no longer stands on the end card. It was walked past
    // there; the password card has that place now (`passwordCard`) and the key
    // lives last on My Stats. What the slot still carries is the way back for
    // a player with no name.
    const offering = !show && !(view && view.state === 'lost') && where.panel && this.offerRestorePanel;
    panel.classList.toggle('hidden', !offering);
    bar.classList.toggle('hidden', !(show && where.bar));
    if (offering) {
      panel.innerHTML = restorePanelMarkup('restore-panel');
      this.$('restore-panel-go').onclick = () => this.onRestoreOpen?.('card');
      this.$('restore-panel-close').onclick = () => {
        panel.classList.add('hidden');
        panel.innerHTML = '';
        this.onRestoreDismiss?.();
      };
      this.onRestoreShown?.();
    }
    if (show && where.bar) {
      bar.innerHTML = keyBarMarkup();
      this.$('key-bar').onclick = () => this.openKeySheet(false, 'bar');
    }
    // Emptied rather than only hidden. These nodes are shared between the two
    // end cards and moved between them, so a slot left holding what it held
    // last time is a widget waiting to reappear on a screen that never asked
    // for it — which is exactly how the key ended up on the Blast card.
    if (!offering) panel.innerHTML = '';
    if (!(show && where.bar)) bar.innerHTML = '';
  }

  /**
   * Whether the end card's one slot is carrying anything at the moment.
   *
   * Asked before that slot is redrawn from outside the end card, because
   * drawing the offer into it is what counts a showing against its cap — so a
   * redraw aimed at a screen the player is not looking at would spend one of
   * the two times they will ever be asked.
   */
  get keyPanelShowing() { return !this.$('card-key').classList.contains('hidden'); }

  /**
   * Whether the end of an innings should carry the offer instead of a key.
   * The game decides — it knows whether a name is claimed, and it is the game
   * that remembers how often this has been asked.
   */
  offerRestorePanel = false;

  /** Counted where it is drawn, so a card that never appeared is never counted. */
  onRestoreShown: (() => void) | null = null;

  /** Taken away by hand, which is for good. */
  onRestoreDismiss: (() => void) | null = null;

  /** The only place a key is saved, whichever of the four opened it. */
  openKeySheet(about = false, where: 'card' | 'stats' | 'bar' | 'toast' | 'story' = 'card') {
    if (!this.keyView) return;
    // Where the sheet was reached from, and that it was reached at all. This is
    // the denominator every save figure needs: "how many copied" answers
    // nothing without "how many were standing in front of the offer".
    trackOnce(about ? 'key-about' : `key-sheet-${where}`,
      about ? 'Asked what a career key is' : `Save sheet opened from the ${where}`);
    this.keySheetKind = about ? 'about' : 'save';
    this.keySheetSaved = false;
    const overlay = this.$('key-overlay');
    overlay.innerHTML = about ? keyAboutMarkup(this.keyView?.code ?? null) : keyModalMarkup(this.keyView);
    overlay.classList.remove('hidden');
    this.viewport.classList.add('modal-open');
    const shut = () => this.closeKeySheet();
    this.$(about ? 'key-about-close' : 'key-modal-close').onclick = shut;
    for (const cross of overlay.querySelectorAll<HTMLElement>('[data-close]')) cross.onclick = shut;
    // The ground around the sheet closes it, which is what every other modal
    // on this game does and what a thumb reaches for first. Only the ground:
    // the test is that the press landed on the scrim itself rather than
    // bubbled up from something inside the sheet.
    const scrim = overlay.firstElementChild as HTMLElement | null;
    if (scrim) scrim.onclick = event => { if (event.target === scrim) shut(); };
    if (about) return;
    // The picture is the screenshot made pressable, so it stands where the
    // screenshot is recommended rather than among the two that send the key
    // somewhere. It takes a moment to paint and a moment more for the phone to
    // offer somewhere to put it, so the key says what it is doing.
    this.$('key-image').onclick = async () => {
      const key = this.$('key-image') as HTMLButtonElement;
      if (key.disabled) return;
      const words = key.querySelector<HTMLElement>('.k-cta-face span') ?? key;
      const was = words.textContent;
      key.disabled = true;
      words.textContent = 'SAVING…';
      const done = await this.onKeySave?.('image');
      if (done !== false) this.keySheetSaved = true;
      key.disabled = false;
      words.textContent = was;
      if (done === false) {
        this.keyTrouble('Could not save the picture. Screenshot this screen instead.');
      }
    };
    this.$('key-whatsapp').onclick = async () => {
      const done = await this.onKeySave?.('whatsapp');
      if (done !== false) this.keySheetSaved = true;
      if (done === false) {
        return this.keyTrouble('Could not open WhatsApp. Screenshot this screen, or copy it instead.');
      }
      // WhatsApp is about to take the screen anyway, so there is nothing for
      // this sheet to stay open for.
      shut();
    };
    this.$('key-copy').onclick = async () => {
      const key = this.$('key-copy');
      const done = await this.onKeySave?.('copy');
      if (done !== false) this.keySheetSaved = true;
      if (done === false) {
        return this.keyTrouble('Could not copy. Screenshot this screen instead \u2014 the key is above.');
      }
      // Said on the key that was pressed, and the sheet left standing. A copy
      // is invisible: nothing moves, no app opens, and a sheet that simply
      // closed was the only answer somebody got — indistinguishable from a key
      // that did nothing, which is what the last one actually was. Standing
      // also leaves the screen up for the screenshot recommended above it.
      const words = key.querySelector<HTMLElement>('.k-cta-face span') ?? key;
      words.textContent = 'COPIED';
      key.classList.add('is-done');
      window.clearTimeout(this.copySaid);
      this.copySaid = window.setTimeout(() => {
        words.textContent = 'COPY';
        key.classList.remove('is-done');
      }, 2200);
    };
  }

  /** How long the copy key has left to say so. */
  private copySaid = 0;

  /** Which sheet is up, and whether it has done anything for the player yet. */
  private keySheetKind: 'save' | 'about' | null = null;
  private keySheetSaved = false;

  /** Said inside the sheet, because the sheet is what is on the screen. */
  private keyTrouble(says: string) {
    const line = document.getElementById('key-trouble');
    if (!line) return;
    line.textContent = says;
    line.classList.remove('hidden');
  }

  closeKeySheet() {
    // Left without saving anything through the game.
    //
    // As close as a browser gets to counting screenshots, which it cannot do at
    // all: no platform tells a page one was taken. So this counts the people a
    // screenshot would be hiding in — everybody who read the sheet, was told
    // to screenshot it, and closed it without pressing a key. Some of them took
    // the picture and some of them walked away, and the two cannot be told
    // apart from here. Read beside the three save figures it is still the
    // number worth having: if it dwarfs them, the sheet is being obeyed or
    // ignored, and which of those it is wants asking a player rather than a
    // counter.
    if (this.keySheetKind === 'save' && !this.keySheetSaved) {
      track('key-sheet-left', 'Left the save sheet without saving through the game');
    }
    this.keySheetKind = null;
    window.clearTimeout(this.copySaid);
    this.$('key-overlay').classList.add('hidden');
    this.$('key-overlay').innerHTML = '';
    const stacked = ['board-overlay', 'stats-overlay', 'whatsnew-overlay', 'end', 'end-survive', 'modes', 'pause-overlay']
      .some(id => !this.$(id).classList.contains('hidden'));
    this.viewport.classList.toggle('modal-open', stacked);
  }

  get keySheetOpen() { return !this.$('key-overlay').classList.contains('hidden'); }

  /**
   * The first key, the moment a name is claimed. Closed by hand, never a clock.
   *
   * Set before the board is drawn: it is a row of the board's own column, so
   * the sheet that follows carries it. Taken off by hand rather than by drawing
   * the sheet again, because the sheet is drawn whole — redrawing it to remove
   * one row would put the ladder strip and the scroll back where they started.
   */
  keyToast(view: KeyView | null) {
    this.keyPending = view;
    if (!view) this.viewport.querySelector('.board-stack .key-toast')?.remove();
  }

  private keyPending: KeyView | null = null;

  /** The rail's posters as they stand: the ones on offer, in order. */
  private posters() { return [...this.$('modes-rail').querySelectorAll<HTMLElement>('.ms-poster:not(.hidden)')]; }
  /**
   * The poster the rail has settled on: the one most of which is on screen,
   * the leftmost of a tie. At rest the first is whole and the next half-seen,
   * so it is the first; swiped to the middle, the middle.
   */
  private settledPoster(): HTMLElement | null {
    const rail = this.$('modes-rail').getBoundingClientRect();
    let best: HTMLElement | null = null, most = -1;
    for (const poster of this.posters()) {
      const box = poster.getBoundingClientRect();
      const seen = Math.min(box.right, rail.right) - Math.max(box.left, rail.left);
      if (seen > most + 1) { most = seen; best = poster; }
    }
    return best;
  }
  /** Where the rail has to be scrolled to for `poster` to settle: its snap point, the first at the left gutter, the last at the right, any other in the middle. */
  private railLeft(poster: HTMLElement) {
    const rail = this.$('modes-rail');
    const centred = poster.offsetLeft - (rail.clientWidth - poster.offsetWidth) / 2;
    return Math.max(0, Math.min(rail.scrollWidth - rail.clientWidth, centred));
  }
  /**
   * The rail of posters (Figma 16E): the pager's dot stretches in the colour of
   * the poster settled on, each picture drifts a fifth slower than its card,
   * and a tap on a card half off the side brings it in rather than playing it
   * — PLAY is only ever pressed on the card in front of you.
   */
  private wireRail() {
    const rail = this.$('modes-rail');
    let frame = 0;
    const follow = () => {
      frame = 0;
      const settled = this.settledPoster();
      const middle = rail.getBoundingClientRect().left + rail.clientWidth / 2;
      for (const poster of this.posters()) {
        const box = poster.getBoundingClientRect();
        poster.style.setProperty('--drift', String(Math.round((middle - (box.left + box.width / 2)) * 0.2)));
        const dot = this.viewport.querySelector(`.ms-pager .is-${POSTER_DOTS[poster.dataset.mode ?? ''] ?? 'blast'}`);
        dot?.classList.toggle('is-on', poster === settled);
      }
    };
    rail.addEventListener('scroll', () => { frame ||= requestAnimationFrame(follow); }, { passive: true });
    rail.addEventListener('click', event => {
      const poster = (event.target as Element).closest<HTMLElement>('.ms-poster');
      if (!poster || poster === this.settledPoster()) return;
      // In the capture phase, so the mode's own key never hears it.
      event.stopPropagation(); event.preventDefault();
      rail.scrollTo({ left: this.railLeft(poster), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }, true);
    this.followRail = follow;
  }
  private followRail = () => {};
  /** The next poster along the rail, or the one before, settled on as a swipe would. */
  stepRail(by: 1 | -1) {
    const posters = this.posters();
    const at = posters.indexOf(this.settledPoster()!);
    const next = posters[Math.max(0, Math.min(posters.length - 1, at + by))];
    if (next) this.$('modes-rail').scrollTo({ left: this.railLeft(next), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }

  /** Super10's PLAY card's motion (`Super10Card.ts`), running while Choose a mode is open. */
  private super10Spark!: Super10Spark;

  /** The mode picker, settled on `at` (the mode played last). Skipped entirely when a link has already named the mode. */
  modes(at: 'CLASSIC' | 'MARATHON' | 'SURVIVE' | 'SUPER10' | 'KNOCKOUT' = 'CLASSIC') {
    // Whatever was over the ground goes first. The picker is a screen, and both
    // end cards sit later in the markup on the same layer — opened from one of
    // them the picker appeared *behind* it, which read as the key doing nothing.
    ['end', 'end-survive'].forEach(id => this.$(id).classList.add('hidden'));
    this.viewport.classList.remove('result-open');
    this.$('modes').classList.remove('hidden');
    this.viewport.classList.add('modal-open');
    this.recapCardSeen();
    // This screen is not a card over the ground, it replaces it — so the row of
    // hud keys goes with it. They sit above the overlay and were being drawn
    // straight across the title.
    this.viewport.classList.add('picking-mode');
    // Focus for a keyboard, without scrolling to it: on a short screen the
    // key is at the foot, and the screen would open scrolled past its title.
    (this.$('mode-challenge') as HTMLButtonElement).focus({ preventScroll: true });
    this.viewport.querySelector('.ms-content')?.scrollTo({ top: 0 });
    // The rail opens on the mode played last, where it would have settled had it been swiped there.
    const rail = this.$('modes-rail');
    const poster = this.posters().find(p => p.dataset.mode === at) ?? this.posters()[0];
    if (poster) rail.scrollLeft = this.railLeft(poster);
    this.followRail();
    if (this.super10Tab && !this.knockoutOpen) this.super10Spark.start();
  }
  closeModes() {
    this.super10Spark.stop();
    this.modesAlert(null);
    this.$('modes').classList.add('hidden');
    this.viewport.classList.remove('picking-mode');
    if (this.$('end').classList.contains('hidden') && this.$('end-survive').classList.contains('hidden')) {
      this.viewport.classList.remove('modal-open');
    }
  }
  get modesOpen() { return !this.$('modes').classList.contains('hidden'); }
  /**
   * Takes the Test card off the picker while that mode is behind its flag.
   *
   * Hidden rather than removed, and the picker still opens: challenging a
   * friend is the second thing to choose between now, so the screen has a job
   * whether or not the Test match is on offer.
   */
  hideSurviveCard() { this.$('mode-survive').classList.add('hidden'); this.viewport.querySelector('.ms-pager .is-survival')?.classList.add('hidden'); }
  /** The Marathon's card, off the picker on production until the mode launches. */
  hideMarathonCard() { this.$('mode-marathon').classList.add('hidden'); this.viewport.querySelector('.ms-pager .is-marathon')?.classList.add('hidden'); }

  /**
   * The end card the picker was opened from, put back the way it was.
   *
   * `modes` takes both cards off the screen, because the picker is a screen
   * rather than something that stands over one. That is right on the way in
   * and has to be undone on the way out: backing out of the picker with the
   * card still hidden leaves the ground on its own, with the final score on it
   * and every key dead, because the innings is over and nothing is listening.
   */
  showResult(surviving: boolean) {
    this.$(surviving ? 'end-survive' : 'end').classList.remove('hidden');
    this.viewport.classList.add('modal-open', 'result-open');
    this.$(surviving ? 'survive-again' : 'again').focus();
  }
  /**
   * Hide the way back to the picker. A link that names one mode is a link to
   * that mode, and offering to leave it is how a playtester ends up filing
   * feedback about the wrong game.
   */
  lockMode(noBoard = false) {
    this.$('survive-modes').classList.add('hidden');
    // Including the way out of the pause card. A link that names one mode is a
    // link to that mode wherever the player is standing when they ask.
    this.$('change-mode').classList.add('hidden');
    this.$('mcard-modes').classList.add('hidden');
    this.$('card-change').classList.add('hidden');
    // A build with no board behind it should not offer a way to one. The key is
    // on the cover under two different ids depending on whether the screen got
    // the phone layout or the desktop one.
    if (noBoard) document.body.classList.add('no-board');
  }

  /**
   * The match situation, which in this mode is the whole scoreboard.
   *
   * The dot-matrix board belongs to the other innings: it counts wickets that
   * cannot go past one and overs that say nothing a batter needs, and it spells
   * a running total in a typeface built for three digits at a glance rather than
   * for reading against a target. Here the only four numbers that matter are
   * where the side is, where it needs to get to, and the two ways of getting
   * there running out — so those are the four, and the board they replace is
   * hidden for the innings.
   */
  target(teamScore: number, runs: number, balls: number, wickets = 0) {
    const need = Math.max(0, SURVIVE.target - runs);
    const left = Math.max(0, SURVIVE.totalBalls - balls);
    this.$('sc-score').textContent = `${teamScore + runs}/${9 + Math.min(1, wickets)}`;
    this.$('sc-target').textContent = `${teamScore + SURVIVE.target}`;
    this.$('sc-need').textContent = `${need}`;
    this.$('sc-balls').textContent = `${left}`;
    this.$('survive-card').classList.toggle('is-close', need <= 18 || left <= 12);
  }

  /**
   * A blow, answered.
   *
   * Nothing said anything when the batter was hit until he was already critical,
   * so the meter moved in silence and the first a player knew of it was
   * the red border — by which point the information was too late to bat on. This
   * is the hit itself: the screen takes the impact and drains to black and
   * white under a beating red edge, the damage flies off him,
   * and the body part is named. It lasts about half a second and then the game
   * carries on, which is the difference between feedback and an interruption.
   */
  /**
   * A moment's doodle, drawn over the ground round him. The call
   * for the ball that got him there has had its moment by now and steps aside
   * rather than sit under the doodles. Gone again by itself when he is done.
   * What goes under him — the Test innings' back layers — and how he is cut
   * back out over it are handed back for the scene, which owns the layers
   * under the HUD.
   */
  milestone(moment: Moment, at: BatterOnScreen, lasts: number) {
    this.viewport.querySelector('.milestone:not(.milestone-under)')?.remove();
    const doodle = milestoneDoodle(moment, at, lasts);
    this.viewport.append(doodle.element);
    this.viewport.classList.add('milestone-on');
    window.setTimeout(() => { doodle.element.remove(); this.viewport.classList.remove('milestone-on'); }, lasts);
    return { back: doodle.back, cutout: doodle.cutout };
  }
  /**
   * `?moments=1`'s keys: one a milestone, along the foot of the picture. Their
   * presses are kept from the bat underneath, so a key tapped with a ball in
   * the air is a key and not a shot.
   */
  momentKeys(keys: readonly { label: string; moment: Moment }[], pick: (moment: Moment) => void) {
    const row = document.createElement('div');
    row.className = 'moment-keys';
    row.setAttribute('role', 'group');
    row.setAttribute('aria-label', 'Play a milestone');
    for (const { label, moment } of keys) {
      const key = document.createElement('button');
      key.type = 'button'; key.className = 'moment-key'; key.textContent = label;
      key.setAttribute('aria-label', `Play the ${label} celebration`);
      key.addEventListener('click', () => pick(moment));
      row.append(key);
    }
    for (const type of ['pointerdown', 'pointerup', 'touchstart', 'touchend'] as const) row.addEventListener(type, event => event.stopPropagation());
    this.viewport.append(row);
  }
  /**
   * `?actions=1`'s keys: one a thing the batter does after a ball, along the
   * foot of the picture, kept from the bat underneath the way the moments' are.
   */
  actionKeys<K extends string>(keys: readonly { label: string; kind: K }[], pick: (kind: K) => void) {
    const row = document.createElement('div');
    row.className = 'action-keys';
    row.setAttribute('role', 'group');
    row.setAttribute('aria-label', 'Play what the batter does after a ball');
    for (const { label, kind } of keys) {
      const key = document.createElement('button');
      key.type = 'button'; key.className = 'action-key'; key.dataset.kind = kind; key.textContent = label;
      key.setAttribute('aria-label', `Play the ${label.toLowerCase()} after a ball`);
      key.addEventListener('click', () => pick(kind));
      row.append(key);
    }
    for (const type of ['pointerdown', 'pointerup', 'touchstart', 'touchend'] as const) row.addEventListener(type, event => event.stopPropagation());
    this.viewport.append(row);
  }
  /**
   * `?rate=1`'s keys: one a thing the stars ask about, along the foot of the
   * picture, kept from the bat underneath the way the moments' keys are.
   */
  rateKeys(keys: readonly { label: string; thing: RatedThing }[], pick: (thing: RatedThing) => void) {
    const row = document.createElement('div');
    row.className = 'rate-preview';
    row.setAttribute('role', 'group');
    row.setAttribute('aria-label', 'Preview the star rating');
    for (const { label, thing } of keys) {
      const key = document.createElement('button');
      key.type = 'button'; key.className = 'rate-preview-key'; key.dataset.thing = thing; key.textContent = label;
      key.setAttribute('aria-label', `Preview the stars for ${RATED_NAME[thing]}`);
      key.addEventListener('click', () => pick(thing));
      row.append(key);
    }
    for (const type of ['pointerdown', 'pointerup', 'touchstart', 'touchend'] as const) row.addEventListener(type, event => event.stopPropagation());
    this.viewport.append(row);
  }
  /**
   * `?levelup=1`'s keys: one a rung and a mode, along the foot of the picture
   * in the stars' preview row's dress. Level Up goes over them; GO TO
   * SCORECARD brings them back.
   */
  levelUpKeys(keys: readonly { label: string; tier: string; mode: CareerMode }[], pick: (tier: string, mode: CareerMode) => void) {
    const row = document.createElement('div');
    row.className = 'rate-preview levelup-preview';
    row.setAttribute('role', 'group');
    row.setAttribute('aria-label', 'Preview Level up');
    for (const { label, tier, mode } of keys) {
      const key = document.createElement('button');
      key.type = 'button'; key.className = 'rate-preview-key'; key.dataset.tier = tier; key.dataset.mode = mode; key.textContent = label;
      key.setAttribute('aria-label', `Preview Level up to ${label.toLowerCase()}`);
      key.addEventListener('click', () => pick(tier, mode));
      row.append(key);
    }
    for (const type of ['pointerdown', 'pointerup', 'touchstart', 'touchend'] as const) row.addEventListener(type, event => event.stopPropagation());
    this.viewport.append(row);
  }
  /** `?weekend=1`'s keys: one a finish, in the same row as Level Up's preview. The week's end goes over them. */
  weekOverKeys(labels: readonly string[], pick: (at: number) => void) {
    const row = document.createElement('div');
    row.className = 'rate-preview levelup-preview weekend-preview';
    row.setAttribute('role', 'group');
    row.setAttribute('aria-label', 'Preview the week’s end');
    labels.forEach((label, at) => {
      const key = document.createElement('button');
      key.type = 'button'; key.className = 'rate-preview-key'; key.textContent = label;
      key.setAttribute('aria-label', `Preview the week’s end, ${label.toLowerCase()}`);
      key.addEventListener('click', () => pick(at));
      row.append(key);
    });
    for (const type of ['pointerdown', 'pointerup', 'touchstart', 'touchend'] as const) row.addEventListener(type, event => event.stopPropagation());
    this.viewport.append(row);
  }
  /** `?topspot=1`'s keys: one a board, in the same row as Level Up's preview. New #1 goes over them. */
  topSpotKeys(keys: readonly { label: string; mode: CareerMode }[], pick: (mode: CareerMode) => void) {
    const row = document.createElement('div');
    row.className = 'rate-preview levelup-preview topspot-preview';
    row.setAttribute('role', 'group');
    row.setAttribute('aria-label', 'Preview New number one');
    for (const { label, mode } of keys) {
      const key = document.createElement('button');
      key.type = 'button'; key.className = 'rate-preview-key'; key.dataset.mode = mode; key.textContent = label;
      key.setAttribute('aria-label', `Preview New number one on ${label.toLowerCase()}`);
      key.addEventListener('click', () => pick(mode));
      row.append(key);
    }
    for (const type of ['pointerdown', 'pointerup', 'touchstart', 'touchend'] as const) row.addEventListener(type, event => event.stopPropagation());
    this.viewport.append(row);
  }
  /**
   * `?welcome=1`'s keys: one a way the welcome can go, along the top of the
   * picture and over the welcome itself, so one scenario can follow another.
   */
  welcomeKeys<S extends string>(keys: readonly { label: string; scenario: S }[], pick: (scenario: S) => void) {
    const row = document.createElement('div');
    row.className = 'welcome-preview';
    row.setAttribute('role', 'group');
    row.setAttribute('aria-label', 'Preview the welcome');
    for (const { label, scenario } of keys) {
      const key = document.createElement('button');
      key.type = 'button'; key.className = 'welcome-preview-key'; key.dataset.scenario = scenario; key.textContent = label;
      key.addEventListener('click', () => {
        row.querySelectorAll('.welcome-preview-key').forEach(one => one.classList.toggle('is-on', one === key));
        pick(scenario);
      });
      row.append(key);
    }
    for (const type of ['pointerdown', 'pointerup', 'touchstart', 'touchend'] as const) row.addEventListener(type, event => event.stopPropagation());
    this.viewport.classList.add('has-welcome-keys');
    this.viewport.append(row);
  }
  /**
   * `?dressing=1`'s keys, along the top of the picture and over the Dressing
   * Room and its unlocks, so one scenario can follow another.
   */
  dressingKeys<S extends string>(keys: readonly { label: string; scenario: S }[], pick: (scenario: S) => void) {
    const row = document.createElement('div');
    row.className = 'welcome-preview dressing-preview';
    row.setAttribute('role', 'group');
    row.setAttribute('aria-label', 'Preview the Dressing Room');
    for (const { label, scenario } of keys) {
      const key = document.createElement('button');
      key.type = 'button'; key.className = 'welcome-preview-key'; key.dataset.scenario = scenario; key.textContent = label;
      key.addEventListener('click', () => {
        row.querySelectorAll('.welcome-preview-key').forEach(one => one.classList.toggle('is-on', one === key));
        pick(scenario);
      });
      row.append(key);
    }
    for (const type of ['pointerdown', 'pointerup', 'touchstart', 'touchend'] as const) row.addEventListener(type, event => event.stopPropagation());
    this.viewport.classList.add('has-dressing-keys');
    this.viewport.append(row);
  }
  /**
   * `?nets=1`'s keys: a bowler each, and the side of the stumps. Built hidden,
   * and shown by `netsShow` once there is a Marathon for them to work on.
   */
  netsKeys(bowlers: readonly NetsBowler[], pick: (bowler: NetsBowler) => void, side: () => void) {
    const row = document.createElement('div');
    row.className = 'nets-keys hidden';
    row.setAttribute('role', 'group');
    row.setAttribute('aria-label', 'Choose the bowler');
    for (const bowler of bowlers) {
      const key = document.createElement('button');
      key.type = 'button'; key.className = 'nets-key'; key.dataset.bowler = bowler; key.textContent = NETS_LABEL[bowler];
      key.setAttribute('aria-pressed', 'false');
      key.addEventListener('click', () => pick(bowler));
      row.append(key);
    }
    const flip = document.createElement('button');
    flip.type = 'button'; flip.className = 'nets-key nets-side'; flip.id = 'nets-side';
    flip.addEventListener('click', side);
    row.append(flip);
    for (const type of ['pointerdown', 'pointerup', 'touchstart', 'touchend'] as const) row.addEventListener(type, event => event.stopPropagation());
    this.viewport.append(row);
  }
  netsHide() { this.viewport.querySelector('.nets-keys')?.classList.add('hidden'); }
  /** Which bowler and which side the nets are on. */
  netsShow(bowler: NetsBowler, round: boolean) {
    const row = this.viewport.querySelector<HTMLElement>('.nets-keys');
    if (!row) return;
    row.classList.remove('hidden');
    row.querySelectorAll<HTMLButtonElement>('[data-bowler]').forEach(key => key.setAttribute('aria-pressed', String(key.dataset.bowler === bowler)));
    const flip = row.querySelector<HTMLButtonElement>('#nets-side')!;
    flip.textContent = round ? 'ROUND' : 'OVER';
    flip.setAttribute('aria-label', round ? 'Bowling round the wicket: tap for over the wicket' : 'Bowling over the wicket: tap for round the wicket');
  }
  /**
   * The flash for a special stroke: see `powerDoodle`. Not a moment, so the
   * call for the ball is left where it is. It all goes behind him, so what
   * comes back is the back layer and the cut-out for the scene, which owns
   * the layers under the HUD, as `milestone` hands back its own; and a moment
   * arriving on top of it takes its place there. `low` is a scoop.
   */
  power(at: BatterOnScreen, lasts: number, style: PowerStyle, low = false) {
    this.viewport.querySelector('.milestone:not(.milestone-under)')?.remove();
    return powerDoodle(at, lasts, style, low);
  }
  /** The focus lines for a pulled bouncer: see `pullDoodle`. Not a moment either. */
  pull(at: BatterOnScreen, lasts: number, pen: PullPen) {
    this.viewport.querySelector('.milestone:not(.milestone-under)')?.remove();
    const doodle = pullDoodle(at, lasts, pen);
    this.viewport.append(doodle);
    window.setTimeout(() => doodle.remove(), lasts);
  }
  blow(where: string) {
    const burst = this.$('hit-burst');
    this.$('hit-where').textContent = where;
    // Off now and on at the next frame (`replayClass`), not through a reflow.
    replayClass(burst, 'is-on');
    replayClass(this.viewport, 'struck');
    window.setTimeout(() => this.viewport.classList.remove('struck'), 920);
  }

  /**
   * How a Marathon finished, on the Blast's card until it has one of its own:
   * the total, the three batters under it, and none of the board. The track is
   * the balls bowled rather than a fixed length — there is no fixed length.
   */
  endMarathon(score: ScoreManager, innings: MarathonInnings, best: number | null = null) {
    this.end(score, 0, false, Math.max(1, score.balls));
    this.$('end').classList.add('is-marathon');
    this.$('end-mode').textContent = 'TEST MARATHON';
    this.$('end-label').textContent = 'INNINGS';
    this.$('end-title').textContent = {
      ALL_OUT: 'All out', RETIRED: 'Retired hurt', BALLS: 'Five hundred balls', DECLARED: 'Declared',
    }[innings.ending ?? 'ALL_OUT'];
    this.$('final-score').innerHTML = `${score.runs}<span class="card-wickets">/${innings.gone}</span>`;
    this.$('final-score').setAttribute('aria-label', `${score.runs} for ${innings.gone}`);
    const batters: CardBatter[] = innings.batters.map(b => ({
      title: titleCase(b.batter.title), left: b.left, runs: b.runs, balls: b.balls,
      fours: b.fours, sixes: b.sixes, out: b.out, retired: b.retired,
    }));
    const total: CardTotal = { runs: score.runs, balls: score.balls, fours: score.fours, sixes: score.sixes, wickets: innings.gone, overs: score.overs };
    const didNotBat = BATTERS.slice(innings.batters.length).map(b => titleCase(b.title));
    void didNotBat;
    this.$('mcard-worm').innerHTML = wormChartMarkup(score.history.map(ball => ball.runs), fallsOf(batters), best && best > score.runs ? best : null);
    this.$('mcard-score').innerHTML = battingCardMarkup(batters.map(b => ({ ...b, title: b.title.toUpperCase() })));
    this.marathonShare = marathonShareText(total, batters, gameLink());
  }
  /**
   * How a Super10 innings finished: the Blast's card in Super10's colours, its
   * ten overs charted with the Power Surge over marked (`surge`, counted from
   * nought), and the batting card the Marathon has, a row for each man who
   * came in, worked out from the balls, by the names of the side that batted
   * (`lineupOf`: the player, then the kit's squad).
   */
  endSuper10(score: ScoreManager, isRecord: boolean, surge: number | null, names: readonly string[] = SUPER10_BATTERS.map(b => b.title)) {
    this.end(score, 0, isRecord, score.limits.totalBalls, 'SUPER10');
    this.$('end').classList.add('is-super10');
    this.$('end-mode').innerHTML = 'SUPER<b>10</b>';
    this.$('final-balls').innerHTML = super10ChartMarkup(score.history, score.limits.totalBalls, surge);
    this.$('mcard-score').innerHTML = battingCardMarkup(battingOf(score.history, names));
  }
  /**
   * The week's end (Figma "Weekly Leaderboard", P2 to P6): one screen over
   * whatever is up, for the first visit of a new week. Hands back what takes it down.
   */
  weekOver(view: WeekEndView, on: WeekEndHandlers): () => void {
    return showWeekEnd(this.viewport, view, on);
  }
  /** The Slogger of the Week's share: the week in a line of text, through the phone's sheet or WhatsApp. */
  async shareWeek(text: string) {
    if (navigator.share) {
      try { await navigator.share({ text }); return; } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') return;
      }
    }
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
  }
  /** What Test Survival's share key sends: only a win has one. */
  private surviveShare = '';
  /** Test Survival's share: the chase as a line of text, through the phone's sheet or WhatsApp. */
  async shareSurvive() {
    if (!this.surviveShare) return;
    track('share-innings', 'Shared the innings');
    if (navigator.share) {
      try { await navigator.share({ text: this.surviveShare }); return; } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') return;
      }
    }
    window.open(`https://wa.me/?text=${encodeURIComponent(this.surviveShare)}`, '_blank', 'noopener');
  }
  /** What the Marathon card's share key sends, written when the card goes up. */
  private marathonShare = '';
  /** The Marathon card's share: the scorecard as a line of text, through the phone's sheet or WhatsApp. */
  async shareMarathon() {
    if (!this.marathonShare) return;
    track('share-innings', 'Shared the innings');
    if (navigator.share) {
      try { await navigator.share({ text: this.marathonShare }); return; } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') return;
      }
    }
    window.open(`https://wa.me/?text=${encodeURIComponent(this.marathonShare)}`, '_blank', 'noopener');
  }
  /**
   * How a Test match finished. The headline is the result rather than the score,
   * because in this mode the score is not the point — and a retirement names the
   * battering rather than the last blow, so that a routine defensive shot never
   * looks like the thing that killed him.
   */
  endSurvive(score: ScoreManager, health: { value: number; blows: unknown[] }, ending: Ending, teamScore: number) {
    // The ending is the rule; the result is what the card says about it. They
    // are different lists — see `resultOf`.
    const result = resultOf(ending, score.runs, score.balls);
    const said = RESULT_SAID[result];
    // The same housekeeping the other card does: last innings' offer is not
    // this one's, and the strip is silent until `offerSurviveClaim` says
    // otherwise.
    this.offer = { kind: 'silent' };
    this.onBoard = false;
    this.closeClaim();
    this.hostStrip(true);
    this.$('card-board').classList.add('hidden');
    const total = teamScore + score.runs;
    // Nine down when he walked out; only being dismissed makes it ten. Retiring
    // hurt does not cost the side a wicket, which is the whole difference
    // between the two ways of losing this.
    const down = 9 + score.wickets;
    const left = SURVIVE.totalBalls - score.balls;
    (this.$('survive-plate') as HTMLImageElement).src = resultPlates[result];
    this.$('survive-title').textContent = said.title;
    this.$('survive-message').textContent = said.line;
    this.$('survive-stamp').textContent = said.stamp;
    const runs = this.$('survive-score');
    runs.innerHTML = `${total}<span class="card-wickets">/${down}</span>`;
    runs.setAttribute('aria-label', `${total} for ${down}`);
    // What the balls left say about it: the size of the miss, the margin of
    // the chase, the whole sixty seen off, or what he was carried off with.
    const balls = `${left} ${left === 1 ? 'BALL' : 'BALLS'}`;
    this.$('survive-overs').textContent = result === 'DRAWN' ? 'SURVIVED TO THE LAST BALL'
      : result === 'WON' ? `TARGET CHASED, ${balls} TO SPARE`
      : result === 'HURT' ? `RETIRED HURT \u00b7 ${balls} LEFT`
      : `${balls} REMAINING`;
    // Cricket's star: not out unless they actually got him. It is the whole
    // point of the won card — a hundred not out from a number eleven.
    this.$('survive-runs').textContent = String(score.runs);
    this.$('survive-blows').textContent = String(health.blows.length);
    // Stated as the bar states it, so the card does not invert the one number a
    // player just spent an innings watching. Off the meter's own full rather
    // than a literal hundred: the two have to agree, and a retirement has to
    // read as 100% however much punishment the meter is set to hold.
    const injury = Math.round((1 - Math.max(0, health.value) / HEALTH.full) * 100);
    this.$('survive-health').textContent = `Injury \u00b7 ${injuryWord(injury)}`;
    this.$('survive-health').setAttribute('aria-label', `Injury ${injury}%`);
    this.$('survive-ring').innerHTML = injuryRingMarkup(injury);
    this.$('end-survive').className = `modal-overlay ec-screen is-survive result-${result.toLowerCase()}`;
    // The share is for a win: the one result worth sending somebody.
    this.surviveShare = result === 'WON'
      ? `Chased it down: ${total}/${down}, ${score.runs} not out off ${score.balls} balls in Test Survival on Hitman Cricket. Your turn. ${gameLink()}`
      : '';
    this.viewport.classList.add('modal-open', 'result-open');
    this.viewport.classList.remove('hurt-on');
    this.$('survive-again').focus();
  }

  /**
   * The quiet lines that open the questionnaire.
   *
   * Three of them — the cover, the innings-end card and the pause card — and
   * every one is a ghost link rather than a key, because none of them is ever
   * the thing the player came to that screen to do. The button row is
   * deliberately not a fourth: it is six keys already, it sits over a live ball,
   * and a form is not something to reach for mid-over.
   *
   * Once the form has been answered every one of them goes for good. A link
   * that keeps asking after it has been answered is not an invitation any more.
   */
  offerFeedback(where: { cover?: boolean; card?: boolean; pause?: boolean }) {
    const given = feedbackGiven();
    const offer = (id: string, on: boolean | undefined) => {
      const key = document.getElementById(id);
      if (key && on !== undefined) key.classList.toggle('hidden', given || !on);
    };
    offer('feedback-open', where.cover);
    offer('feedback-card', where.card);
    offer('feedback-pause', where.pause);
  }

  /* ── The match room ────────────────────────────────────────────────── */

  /** What the room's keys do. The game decides; this only says which was pressed. */
  onRoomAct: ((act: RoomAct) => void) | null = null;
  /** What a row of Rival Matches does. */
  onListAct: ((act: 'open' | 'rival' | 'drop' | 'accept' | 'decline', code: string, playerId?: string) => void) | null = null;
  private film: Playing | null = null;
  private rings = new Map<string, number>();

  /**
   * The match room, as one person sees it.
   *
   * One screen for the lobby, the live scores and the result, because it is one
   * link: the same room opened on Tuesday and on Thursday is the same place
   * with more in it. What changes is the line at the top, which faces carry a
   * score, and which keys stand at the foot. Everything is drawn from the room
   * and nothing else, so a poll that finds a new ball redraws the screen and
   * the screen is right — and only the parts that changed are touched, so a
   * poll never restarts the film or pulls a key out from under a thumb.
   */
  room(view: RoomView, extra: { interstitial?: { index: number; total: number }; sent?: boolean; card?: boolean } = {}) {
    // Opening the room puts the sheets and the list away. A redraw from a poll
    // does not: the invite is a sheet over the room, and a room that shut it
    // every two seconds would be a room nobody could send a link from.
    const wasOpen = this.roomOpen;
    if (!wasOpen) {
      this.shutSheets();
      if (!this.$('challenge-list').classList.contains('hidden')) this.closeList();
    }
    this.$('intro').classList.add('hidden');
    const said = roomCopy(view, extra);
    const drawn = this.roomDrawn;

    this.$('room-title').textContent = said.title;
    const tag = this.$('room-tag');
    tag.textContent = said.tag ?? '';
    tag.classList.toggle('hidden', !said.tag);
    const lead = this.$('room-lead');
    lead.textContent = said.lead;
    lead.classList.toggle('is-result', !!view.result);
    lead.classList.toggle('is-draw', !!view.result && !view.result.winner);
    this.$('room-sub').textContent = said.sub;
    const note = this.$('room-note');
    note.textContent = said.note ?? '';
    note.classList.toggle('hidden', !said.note);

    const players = this.$('room-players');
    const results = this.$('room-scoreline');
    const hero = this.$('room-hero');
    if (view.result) {
      const winner = view.result.winner;
      const html = view.result.players.map(row => resultRow(row, view.result!)).join('');
      if (drawn.scoreline !== html) {
        results.innerHTML = html;
        drawn.scoreline = html;
        this.enter(results.querySelectorAll('.verdict-row'), 12);
      }
      results.classList.remove('hidden');
      players.classList.add('hidden');
      const heroHtml = winner ? kitMarkup(winner.avatar, winner.name) : '';
      if (drawn.hero !== heroHtml) {
        this.$('room-hero-kit').innerHTML = heroHtml;
        drawn.hero = heroHtml;
      }
      hero.classList.toggle('hidden', !winner);
    } else {
      const html = roomGrid(view);
      if (drawn.players !== html) {
        players.innerHTML = html;
        drawn.players = html;
        drawn.film = '';
        this.enter(players.querySelectorAll('.room-seat'), 70);
      }
      players.classList.remove('hidden');
      results.classList.add('hidden');
      hero.classList.add('hidden');
      this.rings.clear();
    }
    for (const seat of players.querySelectorAll<HTMLElement>('.room-seat[data-progress]')) {
      this.ring(seat, Number(seat.dataset.progress));
    }

    // The film: the fire round the winner. Started once per result, never per
    // poll, and a draw has no winner to burn for.
    const anim = this.$('room-anim');
    const which: Film | '' = view.result?.winner ? 'flame' : '';
    if (drawn.film !== which) {
      this.film?.destroy();
      this.film = null;
      if (which) this.film = playFilm(anim, which, { loop: true });
      else anim.innerHTML = '';
      drawn.film = which;
    }

    // The innings that just ended has a card, and the card is where the Top 50
    // is claimed, so the room keeps a way to it: top right, out of the keys'
    // row, which is pinned and has no room to spare.
    this.$('room-card').classList.toggle('hidden', !(extra.card && (view.kind === 'waiting' || view.kind === 'spectate' || view.kind === 'result')));
    const keys = said.keys.map(roomKey).join('');
    if (drawn.keys !== keys) {
      this.$('room-keys').innerHTML = keys;
      // Side by side for a pair, the result's included, so the foot of the
      // screen stays one row high; stacked where the labels are too long to
      // share one.
      this.$('room-keys').classList.toggle('is-pair', view.kind !== 'full' && said.keys.filter(key => key.kind !== 'ghost').length === 2);
      drawn.keys = keys;
    }
    this.viewport.classList.toggle('result-room', !!view.result);
    this.viewport.classList.add('modal-open', 'picking-mode');
    this.$('challenge-room').classList.remove('hidden');
    if (!wasOpen) {
      this.settle('challenge-room');
      if (view.result) this.enterResult();
    }
  }
  private roomDrawn = { players: '', scoreline: '', keys: '', hero: '', film: '' as Film | '' };

  /** Things arriving: a short rise and fade, staggered, and nothing under reduced motion. */
  private enter(nodes: NodeListOf<Element>, gap: number) {
    if (!nodes.length || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    animate(nodes, { opacity: [0, 1], translateY: [10, 0], duration: 420, delay: stagger(gap), ease: 'outCubic' });
  }

  /** The result's headline comes up under the fire. */
  private enterResult() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    animate(this.$('room-hero'), { scale: [0.7, 1], opacity: [0, 1], duration: 620, ease: 'outBack(1.4)' });
    animate([this.$('room-lead'), this.$('room-sub')], { opacity: [0, 1], translateY: [8, 0], duration: 460, delay: stagger(90, { start: 220 }), ease: 'outCubic' });
  }

  /**
   * The ring round a face that is batting. A circle drawn to the fraction of
   * the innings faced, moved to a new fraction rather than redrawn at it, so a
   * ball landing reads as the ring growing.
   */
  private ring(seat: HTMLElement, progress: number) {
    const arc = seat.querySelector<SVGCircleElement>('.room-ring-arc');
    if (!arc) return;
    const length = Number(arc.getAttribute('data-length'));
    const id = seat.dataset.player ?? '';
    const from = this.rings.get(id) ?? 0;
    this.rings.set(id, progress);
    const dash = (p: number) => String(length * (1 - p));
    if (from === progress || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      arc.setAttribute('stroke-dashoffset', dash(progress));
      return;
    }
    const state = { p: from };
    animate(state, { p: progress, duration: 700, ease: 'outCubic', onUpdate: () => arc.setAttribute('stroke-dashoffset', dash(state.p)) });
  }

  /** A room that could not be reached, with the two ways on. */
  offline(reason: string | null = null) {
    this.shut();
    this.$('intro').classList.add('hidden');
    this.$('challenge-offline-copy').textContent = reason
      ?? 'No signal. The match is saved; try again when you\u2019re back online, or bat solo meanwhile.';
    this.open('challenge-offline');
    this.settle('challenge-offline');
  }

  closeRoom() {
    this.film?.destroy();
    this.film = null;
    this.roomDrawn = { players: '', scoreline: '', keys: '', hero: '', film: '' };
    this.rings.clear();
    this.$('challenge-room').classList.add('hidden');
    this.viewport.classList.remove('result-room');
    const held = ['end', 'end-survive', 'modes', 'challenge-list'].some(id => !this.$(id).classList.contains('hidden'));
    if (!held) this.viewport.classList.remove('modal-open', 'picking-mode');
  }

  get roomOpen() { return !this.$('challenge-room').classList.contains('hidden'); }
  get listOpen() { return !this.$('challenge-list').classList.contains('hidden'); }

  /**
   * The innings card, as opened from a match result rather than at the end of
   * a Blast innings. PLAY AGAIN would start a Blast innings nobody asked for
   * and CHALLENGE A FRIEND would make a room out of an innings that already
   * belongs to one, so both give way to the way back to the result and a way
   * on to the mode screen.
   */
  matchScorecard(on: boolean) { this.$('end').classList.toggle('is-match', on); }
  get matchScorecardOpen() {
    const end = this.$('end');
    return !end.classList.contains('hidden') && end.classList.contains('is-match');
  }
  /** The innings card put away, for the screen that replaces it. */
  hideScorecard() {
    this.$('end').classList.add('hidden');
    this.$('end').classList.remove('is-match');
  }

  /**
   * The link, ready to go: what happens, and two ways to send it. The message
   * itself is the taunt and it is not previewed here — the sheet says how the
   * match works, and the key says share.
   */
  inviteSheet(link = '') {
    this.shutSheets();
    this.$('challenge-preview').textContent = '';
    this.$('challenge-link').textContent = link.replace(/^https?:\/\//, '');
    this.open('challenge-share');
    this.settle('challenge-share');
  }

  /** A kit key's words, changed on its face so the face itself is kept. */
  private ctaWords(id: string, words: string) {
    const key = this.$(id);
    (key.querySelector<HTMLElement>('.k-cta-face span') ?? key).textContent = words;
  }

  /** A word under the keys, for a copy that worked or did not. */
  inviteNote(text: string) {
    const note = this.$('challenge-preview');
    note.textContent = text;
    note.classList.remove('is-up'); void note.offsetWidth; note.classList.add('is-up');
  }

  /**
   * The screen a link lands on.
   *
   * A first-timer meets this and nothing else — no cover, no picker, no
   * tutorial. They tapped something that said "play cricket with me", and every
   * screen between them and a bat is a screen that loses some of them.
   */
  challengeFrom(from: ChallengeRow | null, closes: string, player: Player | null, batted: boolean) {
    this.shut();
    this.$('intro').classList.add('hidden');
    const kit = this.$('challenge-from-kit');
    kit.classList.toggle('hidden', !from);
    kit.innerHTML = from ? kitMarkup(from.avatar, from.name) : '';
    this.$('challenge-from-name').textContent = from?.name ?? 'A friend';
    this.$('challenge-join-verb').textContent = 'challenged you';
    this.$('challenge-join-copy').textContent = batted
      ? `30 balls each. ${from?.name ?? 'They'} already batted — you’ll see it ball by ball, and the score on your last.`
      : '30 balls each. Winner takes the bragging rights';
    this.ctaWords('challenge-bat', "LET'S GO");
    this.$('challenge-solo').textContent = 'Decline and accept defeat';
    this.$('challenge-solo').classList.remove('hidden');
    void closes;
    this.identify(player);
  }

  /**
   * The same sheet, asking the one question a match needs from somebody who
   * has never given a name. It is only ever reached that way: a player the game
   * already knows is never asked twice.
   */
  challengeWhoAreYou(player: Player | null) {
    this.shut();
    this.$('intro').classList.add('hidden');
    this.$('challenge-from-kit').classList.add('hidden');
    this.$('challenge-from-name').textContent = 'Who should';
    this.$('challenge-join-verb').textContent = 'they be scared of?';
    this.$('challenge-join-copy').textContent = 'Your friend sees this name on the match. No sign-up, no password.';
    this.ctaWords('challenge-bat', 'OPEN THE ROOM');
    this.$('challenge-solo').classList.add('hidden');
    this.identify(player);
  }

  /**
   * Who this browser bats as, on either mode of the sheet.
   *
   * A player the game already knows is shown rather than asked: the name and kit
   * are the ones their id carries, and being made to type a name they have
   * already given is the difference between a game and a form. `Not you?` is
   * there for the shared phone, and is the only way the field appears.
   */
  private identify(player: Player | null) {
    const field = this.$('challenge-name') as HTMLInputElement;
    const wrap = this.$('challenge-name-field');
    const known = this.$('challenge-as');
    field.value = player?.name ?? '';
    this.$('challenge-join-error').classList.add('hidden');
    if (player) {
      this.$('challenge-as-kit').outerHTML = kitMarkup(player.avatar, player.name).replace('board-kit', 'board-kit" id="challenge-as-kit');
      this.$('challenge-as-name').textContent = player.name;
      known.classList.remove('hidden');
      wrap.classList.add('hidden');
    } else {
      known.classList.add('hidden');
      wrap.classList.remove('hidden');
    }
    this.open('challenge-join');
    if (player) this.settle('challenge-join'); else field.focus();
  }

  /** The way to a different name, for the phone that gets handed round. */
  challengeRename() {
    this.$('challenge-as').classList.add('hidden');
    this.$('challenge-name-field').classList.remove('hidden');
    const field = this.$('challenge-name') as HTMLInputElement;
    field.focus();
    field.select();
  }

  /** What the joiner typed, for the caller to take or refuse. */
  get challengeName() { return (this.$('challenge-name') as HTMLInputElement).value; }

  challengeJoinError(reason: string | null) {
    const line = this.$('challenge-join-error');
    line.textContent = reason ?? '';
    line.classList.toggle('hidden', !reason);
  }

  /**
   * One ball of the other innings, flashed between deliveries — one row per
   * rival who has got that far, the furthest along on top.
   *
   * Never during one: the ball is in the air for the best part of a second and a
   * number moving beside it is a number that costs somebody their wicket. The
   * caller owns the timing; this only puts it up and takes it down.
   */
  ghost(balls: GhostBall[]) {
    const flash = this.$('ghost-flash');
    flash.innerHTML = balls.map(ball => `<span class="ghost-row${ball.kind === 'out' ? ' is-out' : ball.kind === 'big' ? ' is-big' : ''}">
      <span class="ghost-who">${kitMarkup(ball.avatar, ball.who)}<span>${escapeName(ball.who)}</span></span>
      <span class="ghost-result">${ball.result}</span>
    </span>`).join('');
    flash.classList.toggle('is-many', balls.length > 1);
    flash.classList.remove('hidden');
    // Two frames, so the browser has laid the element out before the class that
    // animates it arrives — otherwise it appears already finished.
    requestAnimationFrame(() => requestAnimationFrame(() => flash.classList.add('is-up')));
  }

  ghostAway() {
    const flash = this.$('ghost-flash');
    flash.classList.remove('is-up');
    setTimeout(() => flash.classList.add('hidden'), 240);
  }

  /**
   * Rival Matches: what has come in, what is waiting on somebody, and how the
   * last ten went. A row opens its room; accept and decline act on the spot.
   */
  /** Whether the Rivals ranking on Rival Matches has been opened out past its top ten. */
  /** The Rivals ranking as last handed over, for the sheet the trophy key opens. */
  private ranking: RivalsBoardView | null = null;
  private get rankingShown() { return !this.$('rivals-ranking').classList.contains('hidden'); }
  /** The ranking in a sheet over Rival Matches, from the trophy key at its top. */
  showRanking() {
    if (!this.ranking) return;
    this.drawRanking();
    const overlay = this.$('rivals-ranking');
    // A tap on the dark round the sheet puts it away, as the close key does.
    overlay.onclick = event => { if (event.target === overlay) this.closeRanking(); };
    overlay.classList.remove('hidden');
    this.settle('rivals-ranking');
  }
  closeRanking() { this.$('rivals-ranking').classList.add('hidden'); }

  /** This player's own handle, so Around now leaves them out. */
  ownHandle: () => string | null = () => null;
  /** The players this one has played, from Rival Matches: first in Around now. */
  private rivalHandles = new Set<string>();
  private aroundFilter: AroundFilter = 'everyone';
  private aroundPlayers() { return aroundOrder(livePlayers(), this.rivalHandles, this.ownHandle()); }
  /** Who is around, at the top of Rival Matches; redrawn whenever the list moves. */
  private drawAround() {
    const card = document.getElementById('around-card');
    if (!card || this.$('challenge-list').classList.contains('hidden')) return;
    card.innerHTML = aroundCardMarkup(this.aroundPlayers());
    for (const one of card.querySelectorAll<HTMLElement>('.ar-face[data-handle]')) one.onclick = () => this.openLivePlayer(one.dataset.handle!, one);
    for (const id of ['around-all', 'around-more']) { const key = document.getElementById(id); if (key) key.onclick = () => this.openAround(); }
  }
  /** Everybody around, as a sheet over Rival Matches. */
  openAround() {
    track('around-open', 'Around now opened');
    const overlay = this.$('rivals-around');
    overlay.onclick = event => { if (event.target === overlay) this.closeAround(); };
    overlay.classList.remove('hidden');
    this.drawAroundSheet();
    this.settle('rivals-around');
    void refreshLive(true);
  }
  closeAround() { this.$('rivals-around').classList.add('hidden'); }

  /** The bell on Choose a mode (Figma 23, E1): its count, or hidden for a player with nothing to be told. */
  bell(count: number | null) {
    const bell = document.getElementById('modes-bell');
    if (!bell) return;
    bell.classList.toggle('hidden', count === null);
    const label = bellLabel(count ?? 0);
    const badge = this.$('modes-bell-count');
    badge.textContent = label;
    badge.classList.toggle('hidden', !label);
    bell.setAttribute('aria-label', label ? `Notifications, ${label} new` : 'Notifications');
  }

  /**
   * A challenge arriving while Choose a mode is up (Figma 23, C8): a banner
   * over the posters with ANSWER, gone after a few seconds or on a tap.
   */
  modesAlert(view: { code: string; name: string; avatar: number; line: string; title?: string; key?: string; answer?: () => void } | null) {
    const alert = this.$('modes-alert');
    window.clearTimeout(this.alertTimer);
    if (!view) { alert.classList.add('hidden'); alert.innerHTML = ''; return; }
    alert.innerHTML = `<span class="ms-alert-face" data-handle-face>${kitMarkup(view.avatar, view.name)}</span>
      <span class="ms-alert-text"><b>${escape(view.title ?? `${view.name} challenged you`)}</b><small>${escape(view.line)}</small></span>
      <button type="button" id="modes-alert-answer" class="nt-key is-answer">${escape(view.key ?? 'ANSWER')}</button>`;
    alert.classList.remove('hidden');
    replayClass(alert, 'is-in');
    // A match with friends answers its own way (JOIN); a challenge opens its invite sheet.
    const answer = () => { this.modesAlert(null); if (view.answer) view.answer(); else this.onInviteAnswer?.(view.code); };
    alert.querySelector<HTMLElement>('#modes-alert-answer')!.onclick = event => { event.stopPropagation(); track('modes-alert-answer', 'Challenge banner answered'); answer(); };
    alert.onclick = answer;
    this.alertTimer = window.setTimeout(() => this.modesAlert(null), ALERT_MS);
  }
  private alertTimer = 0;

  /** A row's key: ANSWER, AGAIN or WIN IT BACK. */
  onNoticeKey: ((notice: Notice) => void) | null = null;
  /** A row itself: the room it is about, or the player's profile. */
  onNoticeRow: ((notice: Notice) => void) | null = null;
  /** OPEN THE LEADERBOARD, on the empty screen. */
  onNoticesBoard: (() => void) | null = null;
  private noticesView: NoticesView | null = null;
  private noticesEscape = (event: KeyboardEvent) => {
    if (event.key !== 'Escape' || this.$('notices').classList.contains('hidden')) return;
    // A sheet or a profile opened over it goes first, by its own Escape.
    if (this.playerOpen || document.querySelector('.cc-layer')) return;
    event.stopPropagation(); event.preventDefault();
    this.closeNotices();
  };

  get noticesOpen() { return !this.$('notices').classList.contains('hidden'); }

  /** The Notifications screen (E2 to E4): opened, or drawn again in place with what has arrived. */
  notices(view: NoticesView) {
    const overlay = this.$('notices');
    const opening = overlay.classList.contains('hidden');
    if (!opening && this.noticesView) view = { ...view, filter: this.noticesView.filter, seenAt: this.noticesView.seenAt };
    this.noticesView = view;
    if (!opening && (this.playerOpen || overlay.querySelector('.cc-layer'))) { this.drawNoticesBody(); return; }
    overlay.innerHTML = noticesMarkup(view);
    overlay.querySelector<HTMLElement>('#notices-back')!.onclick = () => this.closeNotices();
    overlay.querySelector<HTMLElement>('#notices-board')?.addEventListener('click', () => { this.closeNotices(); this.onNoticesBoard?.(); });
    for (const tab of overlay.querySelectorAll<HTMLElement>('[data-filter]')) {
      tab.onclick = () => {
        if (!this.noticesView) return;
        this.noticesView = { ...this.noticesView, filter: tab.dataset.filter as NoticeFilter };
        track(`notices-filter-${tab.dataset.filter}`, 'Notifications filtered');
        for (const one of overlay.querySelectorAll<HTMLElement>('[data-filter]')) {
          const on = one === tab;
          one.classList.toggle('is-on', on);
          one.setAttribute('aria-selected', String(on));
        }
        this.drawNoticesBody();
      };
    }
    this.drawNoticesBody();
    if (opening) {
      overlay.classList.remove('hidden');
      document.addEventListener('keydown', this.noticesEscape, true);
      this.settle('notices');
    }
  }
  private drawNoticesBody() {
    const view = this.noticesView;
    const body = document.getElementById('notices-body');
    if (!view || !body) return;
    body.innerHTML = noticesBodyMarkup(view);
    for (const row of body.querySelectorAll<HTMLElement>('.nt-row')) {
      const notice = view.notices[Number(row.dataset.row)];
      if (!notice) continue;
      const go = () => this.onNoticeRow?.(notice);
      row.onclick = go;
      row.onkeydown = event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); go(); } };
      row.querySelector<HTMLElement>('[data-key]')?.addEventListener('click', event => { event.stopPropagation(); this.onNoticeKey?.(notice); });
    }
  }
  closeNotices() {
    const overlay = this.$('notices');
    overlay.classList.add('hidden');
    overlay.innerHTML = '';
    this.noticesView = null;
    document.removeEventListener('keydown', this.noticesEscape, true);
  }
  /** A profile opened off a notification, over the screen. */
  openNoticePlayer(face: { handle: string; name: string; avatar: number }, mode: CareerMode) {
    this.openPlayer({ handle: face.handle, name: face.name, avatar: face.avatar, mode, place: null, best: null }, null);
  }
  private drawAroundSheet() {
    const overlay = this.$('rivals-around');
    if (overlay.classList.contains('hidden')) return;
    const sheet = this.$('rivals-around-sheet');
    sheet.innerHTML = aroundSheetMarkup(this.aroundPlayers(), this.rivalHandles, this.aroundFilter, handle => !!this.onPlayerChallenge && this.onChallengeFoot?.(handle)?.kind === 'challenge');
    sheet.querySelector<HTMLElement>('#around-close')!.onclick = () => this.closeAround();
    for (const tab of sheet.querySelectorAll<HTMLElement>('[data-around]')) {
      tab.onclick = () => { this.aroundFilter = tab.dataset.around as AroundFilter; this.drawAroundSheet(); };
    }
    for (const key of sheet.querySelectorAll<HTMLElement>('.ar-challenge')) {
      key.onclick = event => {
        event.stopPropagation();
        const player = livePlayers().find(one => one.handle === key.dataset.challenge);
        if (!player) return;
        track('around-challenge', 'Challenge from Around now');
        this.onPlayerChallenge?.({ handle: player.handle, name: player.name, avatar: player.avatar, profile: null, mode: player.mode ?? 'classic' });
      };
    }
    for (const row of sheet.querySelectorAll<HTMLElement>('.ar-row')) {
      const go = () => { this.closeAround(); this.openLivePlayer(row.dataset.handle!, null); };
      row.onclick = go;
      row.onkeydown = event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); go(); } };
    }
  }
  /** A profile opened from Around now: drawn from what the list knew, then the store's. */
  private openLivePlayer(handle: string, from: HTMLElement | null) {
    const player = livePlayers().find(one => one.handle === handle);
    if (!player) return;
    track('profile-open-around', 'A player’s profile opened');
    this.openPlayer({ handle, name: player.name, avatar: player.avatar, mode: player.mode ?? 'classic', place: null, best: null }, from);
  }
  private drawRanking() {
    if (!this.ranking) return;
    const sheet = this.$('rivals-ranking-sheet');
    sheet.innerHTML = rivalsRankingMarkup(this.ranking);
    sheet.querySelector<HTMLButtonElement>('#rivals-ranking-close')!.onclick = () => this.closeRanking();
    const start = sheet.querySelector<HTMLButtonElement>('#rivals-ranking-new');
    if (start) start.onclick = () => { this.closeRanking(); this.$('challenge-list-new').click(); };
    sheet.querySelector('.is-you')?.scrollIntoView({ block: 'center' });
  }
  challengeList(
    sections: ListSections, record?: RivalsRecord, ranking?: RivalsBoardView,
    extra: { form?: readonly ('W' | 'L' | 'D')[]; me?: number | null } = {},
  ) {
    // Coming to the list, every sheet goes. Redrawing it in place — the
    // ranking or a fresh list landing behind it — leaves a sheet the player
    // has opened over it alone: closing it there shut a head-to-head under a
    // thumb that had tapped a face before the data arrived.
    if (!this.listOpen) this.shutSheets();
    if (this.roomOpen) this.closeRoom();
    this.$('intro').classList.add('hidden');
    const total = sections.received.length + sections.waiting.length + sections.past.length;
    // One card of challenges, as drawn (133:7064): your move first, then the
    // ones waiting on them, then the settled ones.
    const all = [...sections.received, ...sections.waiting, ...sections.past];
    const me = extra.me ?? null;
    this.ranking = ranking ?? null;
    this.$('challenge-list-ranking').classList.toggle('hidden', !ranking);
    if (this.rankingShown) this.drawRanking();
    this.rivalHandles = new Set(all.flatMap(row => (row.them ? [row.them.handle] : [])));
    this.$('challenge-sections').innerHTML = (record ? rivalsRecordMarkup(record, extra.form ?? []) : '') + '<div id="around-card"></div>' + (total
      ? `<h3 class="rival-section-head rv-head">CHALLENGES</h3><ul class="rival-rows rv-rows">${all.map(row => listRow(row, me)).join('')}</ul>`
      : `<div class="rv-empty-card"><span class="rv-faces is-big">${me === null ? '<span class="board-kit is-empty" aria-hidden="true"></span>' : kitMarkup(me, '')}<span class="board-kit is-empty is-rival" aria-hidden="true">?</span></span>
          <h3>NO RIVALS YET</h3><p>Start a match and send the link to someone who thinks they can bat.</p></div>`);
    this.$('challenge-list-copy').textContent = total ? 'Tap a match to open it, a face for the head-to-head.' : '';
    this.viewport.classList.add('modal-open', 'picking-mode');
    this.$('challenge-list').classList.remove('hidden');
    this.enter(this.$('challenge-sections').querySelectorAll('.rival-row'), 50);
    this.drawAround();
    void refreshLive();
    this.settle('challenge-list');
  }

  /**
   * Puts focus on a screen rather than on its first key. A key focused by
   * script gets the keyboard ring on WebKit, and a ring round LET'S GO that
   * nobody tabbed to reads as a state; the screen itself takes focus without
   * one, and a screen reader still lands inside the dialog.
   */
  private settle(id: string) {
    const box = this.$(id);
    box.tabIndex = -1;
    box.focus({ preventScroll: true });
  }

  closeList() {
    this.$('challenge-list').classList.add('hidden');
    const held = ['end', 'end-survive', 'modes', 'challenge-room'].some(id => !this.$(id).classList.contains('hidden'));
    if (!held) this.viewport.classList.remove('modal-open', 'picking-mode');
  }

  /** The head-to-head against one person. */
  rivalry(view: RivalryView, me: number | null = null) {
    this.shutSheets();
    const played = view.wins + view.losses + view.draws;
    this.$('rivalry-me').innerHTML = `${me === null ? '<span class="board-kit is-empty" aria-hidden="true"></span>' : kitMarkup(me, '')}<b>You</b>`;
    this.$('rivalry-them').innerHTML = `${kitMarkup(view.them.avatar, view.them.name)}<b>${escapeName(view.them.name)}</b>`;
    this.$('rivalry-who').textContent = `${played} match${played === 1 ? '' : 'es'}${view.draws ? ` \u00b7 ${view.draws} drawn` : ''}`;
    this.$('rivalry-tally').textContent = `${view.wins} – ${view.losses}`;
    this.$('rivalry-sub').textContent = view.wins === view.losses
      ? 'All square. Somebody has to blink.'
      : view.wins > view.losses ? `${view.tally}. Keep it that way.` : `${view.tally}. Time to do something about it.`;
    this.$('rivalry-form').innerHTML = view.form.length
      ? `<span class="rivalry-form-label">Last ${view.form.length}</span>${view.form.map(one => `<i class="is-${one}">${one}</i>`).join('')}`
      : '';
    // Yours on the left, theirs on the right, the bigger of the two lit in its side's colour.
    this.$('rivalry-facts').innerHTML = ([
      ['Best score', view.bestMine, view.bestTheirs],
      ['Sixes', view.sixesMine, view.sixesTheirs],
      ['Fours', view.foursMine, view.foursTheirs],
    ] as const).map(([what, mine, theirs]) => `<div><dd class="is-mine${mine > theirs ? ' is-ahead' : ''}">${mine}</dd><dt>${what}</dt><dd class="is-theirs${theirs > mine ? ' is-ahead' : ''}">${theirs}</dd></div>`).join('');
    // No name on the key: a long one ran it off both edges. The name is in
    // the heading above, where there is room for it.
    this.open('challenge-rivalry');
    this.settle('challenge-rivalry');
  }

  /** What the Rivals widget's flag says about the matches waiting: your move, or how many are live. */
  challengesOpen(received: number, waiting: number) {
    const flag = this.$('mode-challenge-flag');
    flag.textContent = received > 0 ? 'YOUR MOVE' : waiting > 0 ? `${waiting} LIVE` : '';
    flag.classList.toggle('hidden', received === 0 && waiting === 0);
    flag.classList.toggle('is-move', received > 0);
  }
  /** Choose a mode's figures for this player: the bests and places, the podium, the tier, the record. */
  modesFill(view: ModeSelectView) {
    for (const [id, html] of Object.entries(modeSelectParts(view))) {
      const at = document.getElementById(id);
      if (at) at.innerHTML = html;
    }
    this.$('mode-marathon').classList.toggle('is-played', !!view.marathon.best);
    this.$('mode-survive').classList.toggle('is-played', !!view.survive.best);
    this.$('mode-knockout-poster').classList.toggle('is-played', view.knockout.played > 0);
    this.$('modes-dressing').classList.toggle('is-visited', view.dressing.visited);
    this.$('modes-dressing').classList.toggle('has-diwali', !!view.dressing.diwali);
    this.$('modes-dressing').setAttribute('aria-label', view.dressing.diwali ? 'Dressing Room, new Diwali kits' : 'Dressing Room');
  }

  /** Puts one of the challenge sheets up, and the overlay state with it. */
  private open(id: string) {
    this.viewport.classList.add('modal-open');
    this.$(id).classList.remove('hidden');
  }

  /** Puts the cover back, for a joiner who chose to bat alone instead. */
  /** Who the cover's chip is for, asked each time it is shown: a name claimed meanwhile is on it. */
  coverPlayer: (() => Player | null) | null = null;
  showCover() {
    this.$('intro').classList.remove('hidden');
    if (this.coverPlayer) this.coverProfile(this.coverPlayer());
  }

  /** Takes every challenge screen down. Called before putting one up. */
  shut() {
    this.shutSheets();
    this.closeRanking();
    if (this.roomOpen) this.closeRoom();
    if (!this.$('challenge-list').classList.contains('hidden')) this.closeList();
  }

  /** The sheets that stand over the room, and not the room. */
  closeSheets() { this.shutSheets(); }
  private shutSheets() {
    for (const id of ['challenge-share', 'challenge-join', 'challenge-rivalry', 'challenge-offline']) {
      this.$(id).classList.add('hidden');
    }
  }

  /** And the overlay with them, when nothing else is holding it. */
  closeChallenge() {
    this.shut();
    const held = ['end', 'end-survive', 'modes'].some(id => !this.$(id).classList.contains('hidden'));
    if (!held) this.viewport.classList.remove('modal-open');
  }

  /**
   * The sound key, drawn as the setting it is on. Three settings on one key
   * means a press has to say where it landed, or the middle one is a mystery
   * icon: the note under the key does that, and only when the key is pressed.
   */
  sound(setting: SoundSetting, pressed = false) {
    const [art, says, next] = SOUND_SETTINGS[setting];
    this.$('sound').innerHTML = icon(art);
    this.$('sound').setAttribute('aria-label', `${says}. ${next}`);
    const board = document.getElementById('board-sound');
    if (board) { board.innerHTML = icon(art); board.setAttribute('aria-label', `${says}. ${next}`); }
    const paused = document.getElementById('pause-sound');
    if (paused) { paused.innerHTML = icon(art); paused.setAttribute('aria-label', `${says}. ${next}`); }
    if (!pressed) return;
    const note = this.$('sound-note');
    note.textContent = says;
    note.classList.remove('is-up'); void note.offsetWidth; note.classList.add('is-up');
    clearTimeout(this.soundNote);
    this.soundNote = window.setTimeout(() => note.classList.remove('is-up'), 1600);
  }
  private soundNote = 0;
  debug(data: object) { this.$('debug').classList.remove('hidden'); this.$('debug').textContent = Object.entries(data).map(([k, v]) => `${k}: ${v}`).join('\n'); }
  async share() {
    track('share-link', 'Shared the game link');
    const url = new URL(location.pathname, location.origin).href;
    try {
      if (navigator.share) { await navigator.share({ title: 'Hitman Cricket', text: 'Five overs. Three wickets. Can you beat my score?', url }); return; }
      await navigator.clipboard.writeText(url);
      this.$('share-status').textContent = 'Game link copied. Send it to your friends.';
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return;
      this.$('share-status').textContent = `Copy this game link: ${url}`;
    }
    this.$('share-status').classList.remove('hidden');
  }
  error() { document.body.classList.remove('start-screen'); this.$('intro').className = 'panel intro-panel'; this.$('intro').innerHTML = '<span class="challenge-tag">WEBGL UNAVAILABLE</span><h2>The ground couldn’t load.</h2><p>Enable hardware acceleration in your browser, then reload to play.</p><button class="primary-button" onclick="location.reload()">RELOAD GAME</button>'; }
}


/** What the room's keys can ask for. */
export type RoomAct =
  | 'invite' | 'share' | 'play' | 'resume' | 'nudge' | 'rematch' | 'home' | 'join' | 'new' | 'next' | 'retry' | 'solo' | 'list' | 'card' | 'decline';

/** One key at the foot of the room. */
interface RoomKey {
  act: RoomAct | 'tell';
  label: string;
  kind: 'green' | 'play' | 'steel' | 'ghost';
  /** A link rather than a key, for the ones that open WhatsApp. */
  href?: string;
}

/**
 * What the room says to this person, and which keys it offers.
 *
 * Every state of the same link is here, and every one is a place rather than a
 * dead end: an expired room offers a fresh one, a room made on an older game
 * offers a fresh one, a room you were never in offers a way in. The taunts are
 * kept because they are the voice of the thing; the rest is plain.
 */
function roomCopy(
  view: RoomView, extra: { interstitial?: { index: number; total: number }; sent?: boolean; card?: boolean },
): { title: string; tag: string | null; lead: string; sub: string; note: string | null; keys: RoomKey[] } {
  const said = roomWords(view, extra);
  // A full room has nobody left to send the link to.
  if (view.full) said.keys = said.keys.filter(key => key.act !== 'invite' && key.act !== 'share');
  return said;
}

function roomWords(
  view: RoomView, extra: { interstitial?: { index: number; total: number }; sent?: boolean },
): { title: string; tag: string | null; lead: string; sub: string; note: string | null; keys: RoomKey[] } {
  const you = view.mine;
  const others = view.players.filter(row => row.handle !== you?.handle);
  const other = others[0] ?? null;
  const first = (row: ChallengeRow | null) => row?.name ?? 'your friend';
  const key = (kind: RoomKey['kind'], act: RoomKey['act'], label: string, href?: string): RoomKey => ({ kind, act, label, href });
  const back = key('ghost', 'home', 'Back to the menu');
  const lobbyLead = 'Challenge your friends';
  const lobbySub = 'Send the link. They bat their 30, you bat yours, together now or whenever they get round to it.';
  // A challenge from a profile says its own story (Figma section 23).
  const invite = view.invite;
  if (invite) {
    const mode = view.mode === 'super10' ? 'Super10' : 'The Blast';
    const host = !!you?.host;
    if (view.kind === 'waiting' && host) {
      return {
        title: 'Challenge sent', tag: null, lead: `Waiting on ${invite.name}`,
        sub: `${invite.name} has 24 hours to accept and chase your ${you!.runs} on the same balls.`,
        note: `${left((invite.answerBy ?? Date.now()) - Date.now())} left to accept · ${invite.name} needs ${you!.runs + 1} · ${mode}`,
        keys: [key('play', 'home', 'DONE'), key('ghost', 'list', 'Open Rival Matches')],
      };
    }
    if (view.kind === 'expired' || view.kind === 'declined') {
      const words: Record<string, [string, string]> = {
        declined: host ? [`${invite.name} declined`, 'No result for either of you. You can challenge them again in a day.'] : ['You declined', 'No result for either of you.'],
        unanswered: host ? ['No answer', `${invite.name} didn’t accept within the day, so nothing counts.`] : ['This one ran out', 'It wasn’t answered within the day, so nothing counts.'],
        withdrawn: ['Not sent', 'The innings was left before the total was set, so nothing went out.'],
      };
      const said = words[invite.state];
      if (said) return { title: 'Challenge', tag: null, lead: said[0], sub: said[1], note: null, keys: [key('ghost', 'list', 'Open Rival Matches'), back] };
    }
  }

  switch (view.kind) {
    case 'lobby': {
      const joined = others.length > 0;
      if (!you?.host && !joined) {
        return {
          title: 'Match Room', tag: null, lead: 'You’re in.',
          sub: `Nobody has batted yet. Go first and set the score, or wait — ${first(view.players.find(row => row.host) ?? null)} sees what you did either way.`,
          note: null, keys: [key('green', 'invite', 'SHARE'), key('play', 'play', 'PLAY NOW')],
        };
      }
      return {
        title: 'Match Room', tag: null, lead: lobbyLead, sub: lobbySub,
        note: joined ? null : extra.sent ? 'Link sent · they can bat now or later' : null,
        keys: [key('green', 'invite', 'SHARE'), key('play', 'play', 'PLAY NOW')],
      };
    }
    case 'chase': {
      const batting = others.find(row => row.status === 'batting');
      const done = others.filter(row => row.status === 'done' || row.status === 'forfeit');
      return {
        title: 'Match Room', tag: null,
        lead: batting ? `${batting.name} is batting right now` : done.length === 1 ? `${done[0].name} has batted` : lobbyLead,
        sub: batting
          ? 'Jump in. You’ll see what they did on each ball, one ball behind your own, and the scores on your last.'
          : '30 balls. Beat a score you can’t see. You’ll get their innings ball by ball, and the total on your thirtieth.',
        note: `Their score stays hidden till your last ball · ${view.closes}`,
        keys: [key('green', 'invite', 'SHARE'), key('play', 'play', 'PLAY NOW')],
      };
    }
    case 'resume': {
      const balls = you?.balls ?? 0;
      return {
        title: 'Welcome back', tag: null,
        lead: `You were on ball ${balls}`,
        sub: 'Your innings is saved ball by ball. Pick it up where you left it — the balls already faced stay faced. No restarts.',
        note: null,
        keys: [key('play', 'resume', `RESUME · BALL ${balls + 1}`), back],
      };
    }
    case 'waiting':
      return {
        title: 'Match Room', tag: null,
        lead: 'Your innings is in',
        sub: others.length
          ? `${others.map(row => row.name).join(', ')} ${others.length === 1 ? 'has' : 'have'} the link and ${others.length === 1 ? 'hasn’t' : 'haven’t'} batted yet. You’ll be told the moment it happens.`
          : 'Nobody has opened the link yet. Send it on — they can bat tonight or on Thursday and it still counts.',
        note: `Your score counts toward your career either way · ${view.closes}`,
        keys: [key('green', 'nudge', others.length ? 'NUDGE' : 'SHARE'), back],
      };
    case 'spectate': {
      const live = view.live!;
      return {
        title: 'Live', tag: null,
        lead: `${live.row.name} ${live.needs}`,
        sub: 'Stay and watch it land, or go — the result finds you either way.',
        note: null,
        keys: [key('ghost', 'home', 'Leave · the result will be in Rival Matches')],
      };
    }
    case 'result': {
      const result = view.result!;
      const away = extra.interstitial;
      const tag = away ? `WHILE YOU WERE AWAY${away.total > 1 ? ` · ${away.index} OF ${away.total}` : ''}` : null;
      const keys: RoomKey[] = [
        key('green', 'tell', result.tell, result.whatsapp),
        // A challenge made for one player goes back at them; a link's room is rematched as a new room.
        key('play', 'rematch', view.invite ? 'CHALLENGE AGAIN' : 'REMATCH'),
      ];
      if (away) keys.push(away.index < away.total ? key('ghost', 'next', 'Next result') : key('ghost', 'home', 'Done'));
      return { title: 'Result', tag, lead: result.title, sub: result.sub, note: null, keys };
    }
    case 'expired': {
      const batted = you && (you.status === 'done' || you.status === 'forfeit');
      return {
        title: 'Closed', tag: 'A WEEK IS A WEEK',
        lead: 'This one closed',
        sub: batted
          ? `${other ? first(other) : 'Nobody'} didn’t bat within the week. Your ${you!.runs} stays in your career; no result goes down against anybody.`
          : 'Nobody batted within the week, so there is nothing to decide.',
        note: null,
        keys: [key('play', 'new', other ? 'CHALLENGE AGAIN' : 'START A NEW MATCH'), back],
      };
    }
    case 'void':
      return {
        title: 'Match Room', tag: 'OLDER VERSION',
        lead: 'Made on an older version',
        sub: 'The scoring changed since this was set, so a result here wouldn’t be fair on either of you. No win or loss recorded.',
        note: null,
        keys: [key('play', 'new', 'START A FRESH MATCH'), back],
      };
    case 'declined':
      return {
        title: 'Match Room', tag: 'DECLINED',
        lead: 'You declined this one',
        sub: `It went down as a defeat. ${first(other)} keeps the points \u2014 a rematch is how you get them back.`,
        note: null,
        keys: [key('play', 'new', other ? 'CHALLENGE AGAIN' : 'START A NEW MATCH'), back],
      };
    case 'full':
      return {
        title: 'Match Room', tag: 'ROOM FULL',
        lead: 'Uh oh, late to the party',
        sub: 'Four have already taken the seats in this one. Start your own and send the link before anybody else gets there first.',
        note: null,
        keys: [key('play', 'new', 'START A NEW CHALLENGE'), key('steel', 'home', 'MODE SELECTION')],
      };
    case 'spectator': {
      const settled = view.players.filter(row => row.status === 'done' || row.status === 'forfeit');
      const top = settled[0];
      const second = settled[1];
      const lead = top && second
        ? top.score === second.score ? `${top.name} and ${second.name} tied` : `${top.name} beat ${second.name} by ${top.runs - second.runs}`
        : 'This match is over';
      const joinable = view.state !== 'expired';
      return {
        title: 'Match Room', tag: 'YOU WEREN’T IN THIS ONE',
        lead, sub: joinable
          ? 'But the room’s still open. Bat your 30 and see where you land against them both.'
          : 'It closed before you got here. Start one and drag them both into it.',
        note: null,
        keys: [key('play', joinable ? 'join' : 'new', joinable ? 'BAT · BEAT THEM BOTH' : 'CHALLENGE THEM'), back],
      };
    }
  }
}

function roomKey(key: RoomKey): string {
  const cls = key.kind === 'ghost' ? 'ghost-link' : `rival-key is-${key.kind}`;
  if (key.href) {
    return `<a class="${cls}" data-act="${key.act}" href="${key.href}" target="_blank" rel="noopener noreferrer">${key.label}</a>`;
  }
  return `<button class="${cls}" data-act="${key.act}" type="button">${key.label}</button>`;
}

/**
 * The faces in the room: two side by side with VS between them, a third under
 * them in the middle, a fourth beside that; an empty dashed seat while a rival
 * is still to arrive. Under each face, the name, and where they are — a JOINED
 * or WAITING pill, or "batting ball 15 of 30" with the ring round the face
 * drawn to that ball.
 */
function roomGrid(view: RoomView): string {
  const you = view.mine;
  const ordered = [...view.players].sort((a, b) => Number(b.handle === you?.handle) - Number(a.handle === you?.handle) || a.joined - b.joined);
  const seats = ordered.map(row => roomSeat(row, view));
  const showEmpty = ordered.length < 2 && (view.kind === 'lobby' || view.kind === 'waiting');
  if (showEmpty && view.invite) {
    // A challenge from a profile: the player it is for, not an empty seat.
    seats.push(`<div class="room-seat" data-rival="${escapeName(view.invite.to)}"><span class="room-face">${kitMarkup(view.invite.avatar, view.invite.name)}</span><b class="room-name">${escapeName(view.invite.name)}</b><span class="room-pill is-idle">TO ACCEPT</span></div>`);
  } else if (showEmpty) {
    seats.push(`<div class="room-seat is-empty"><span class="room-face is-empty"><i>?</i></span><b class="room-name">Rival</b><span class="room-pill is-idle">WAITING</span></div>`);
  }
  const many = seats.length > 2;
  return `<div class="room-seats${many ? ' is-many' : ''}${seats.length === 3 ? ' is-three' : ''}">${seats.join('')}<span class="room-vs" aria-hidden="true">VS</span></div>`;
}

const RING_R = 52;
const RING_LENGTH = Math.round(2 * Math.PI * RING_R * 100) / 100;

function roomSeat(row: ChallengeRow, view: RoomView): string {
  const you = row.handle === view.mine?.handle;
  const hide = view.blind && !you;
  const name = you ? 'You' : escapeName(row.name);
  let under: string;
  let progress = '';
  switch (row.status) {
    case 'joined':
      under = view.kind === 'waiting' || view.kind === 'chase'
        ? '<span class="room-pill is-idle">NOT BATTED</span><span class="room-under rv-sr">not batted yet</span>'
        : '<span class="room-pill is-joined">JOINED</span>';
      break;
    case 'batting':
      under = `<span class="room-under is-live">batting ball ${row.balls} of ${limitsOf(view.mode).balls}</span>`;
      progress = String(row.balls / limitsOf(view.mode).balls);
      break;
    case 'forfeit':
      under = `<span class="room-under">gave it up on ball ${row.balls}</span>`;
      break;
    case 'declined':
      under = `<span class="room-under">declined</span>`;
      break;
    default:
      under = hide
        ? `<span class="room-pill is-batted">BATTED</span><span class="room-under rv-sr">batted · ${row.balls} balls</span><span class="room-score is-hidden" aria-hidden="true">???</span>`
        : `<span class="room-pill is-batted">BATTED</span><span class="room-score">${row.runs}<em>/${row.wickets}</em></span>`;
  }
  const ring = row.status === 'batting'
    ? `<svg class="room-ring" viewBox="0 0 120 120" aria-hidden="true"><defs><linearGradient id="ring-${row.handle}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6fd3ff"/><stop offset=".55" stop-color="#ffb347"/><stop offset="1" stop-color="#ff7a2a"/></linearGradient></defs><circle class="room-ring-track" cx="60" cy="60" r="${RING_R}"/><circle class="room-ring-arc" cx="60" cy="60" r="${RING_R}" stroke="url(#ring-${row.handle})" data-length="${RING_LENGTH}" stroke-dasharray="${RING_LENGTH}" stroke-dashoffset="${RING_LENGTH}"/></svg>`
    : '';
  return `<div class="room-seat is-${row.status}${you ? ' is-you' : ''}" data-player="${row.handle}"${progress ? ` data-progress="${progress}"` : ''}>
    <span class="room-face">${kitMarkup(row.avatar, row.name)}${ring}</span>
    <b class="room-name">${name}</b>
    ${under}
  </div>`;
}

/**
 * One innings on the result: the face, the name, a WINNER or LOSER pill, the
 * sixes and fours and balls, and the score in the colour of how it went. No
 * tracks: the result is a verdict, not a scorecard.
 */
function resultRow(row: ChallengeRow, result: ResultView): string {
  const mine = ownsHandle(row.handle, result.you);
  const top = result.players[0]?.score ?? 0;
  const draw = !result.winner && row.score === top;
  const won = !!result.winner && row.handle === result.winner.handle;
  const tone = draw ? 'is-draw' : won ? 'is-won' : 'is-lost';
  const pill = draw ? 'DRAW' : won ? 'WINNER' : row.status === 'declined' ? 'DECLINED' : row.status === 'forfeit' ? 'WALKED' : '';
  const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
  return `<div class="verdict-row ${tone}${mine ? ' is-you' : ''}">
    <span class="verdict-face${won ? ' is-crowned' : ''}">${kitMarkup(row.avatar, row.name)}${won ? CROWN_ARC : ''}</span>
    <span class="verdict-who">
      <span class="verdict-name"><b>${mine ? 'You' : escapeName(row.name)}</b>${pill ? `<i class="verdict-pill">${pill}</i>` : ''}</span>
      <span class="verdict-stats">${plural(row.sixes, 'six', 'sixes')} \u00b7 ${plural(row.fours, 'four', 'fours')} \u00b7 ${plural(row.balls, 'ball', 'balls')}</span>
    </span>
    <span class="verdict-score">${row.runs}<em>/${row.wickets}</em></span>
  </div>`;
}

/** One rival's ball, for the flash between deliveries. */
export interface GhostBall {
  who: string;
  avatar: number;
  result: string;
  kind: 'runs' | 'out' | 'big';
}

/** The three sections of Rival Matches. */
export interface ListSections {
  received: ListRowView[];
  waiting: ListRowView[];
  past: ListRowView[];
}

/** One row of Rival Matches. */
export interface ListRowView {
  code: string;
  /** Who it is against: the other person, or the leader of a group, or nobody yet. */
  them: { handle: string; name: string; avatar: number } | null;
  /** How many others are in it, for a group. */
  others: number;
  /** The line under the name. */
  note: string;
  /** For a received row: accept and decline stand on it. */
  actionable?: boolean;
  /** For a settled row: how it went for this person, and in how many words. */
  outcome?: 'W' | 'L' | 'D' | '—';
  verdict?: string;
  /** How long ago it last moved: now, 12m, 5h, 3d. */
  age?: string;
  /** A challenge from a profile: ANSWER (the invite sheet), NUDGE, or AGAIN (their profile). */
  answer?: boolean;
  nudge?: { ready: boolean; label: string };
  again?: boolean;
}

/**
 * A row: who, what it needs, and what to do about it. The name is a key of its
 * own — the head-to-head lives behind it — and the rest of the row opens the
 * room. A received row carries accept and decline; a past row its letter.
 */
function listRow(row: ListRowView, me: number | null = null): string {
  // Two faces, yours under theirs, as drawn; theirs is the key to the head-to-head.
  const mine = me === null ? '<span class="board-kit is-empty" aria-hidden="true"></span>' : kitMarkup(me, '');
  const theirs = row.them
    ? `<button class="rival-row-kit" type="button" data-rival="${row.them.handle}" data-code="${row.code}" aria-label="Head to head with ${escapeName(row.them.name)}">${kitMarkup(row.them.avatar, row.them.name)}</button>`
    : '<span class="rival-row-kit"><span class="board-kit is-empty" aria-hidden="true">?</span></span>';
  const name = row.them ? `You vs ${escapeName(row.them.name)}${row.others > 1 ? ` <i>+${row.others - 1}</i>` : ''}` : 'Nobody yet';
  const line = [row.outcome ? row.verdict ?? '' : row.note, row.age].filter(Boolean).join(' \u00b7 ');
  const tone = row.outcome ? (row.outcome === '—' ? 'none' : row.outcome) : 'wait';
  const right = row.answer
    ? `<span class="rival-row-acts"><button class="rival-act is-accept" type="button" data-answer="${row.code}">ANSWER</button></span>`
    : row.nudge
    ? `<span class="rival-row-acts"><button class="rival-act is-nudge" type="button" data-nudge="${row.code}"${row.nudge.ready ? '' : ' disabled'}>${escapeName(row.nudge.label.toUpperCase())}</button></span>`
    : row.again && row.them
    ? `<span class="rival-row-acts"><button class="rival-act is-again" type="button" data-again="${row.them.handle}" data-code="${row.code}">AGAIN</button></span>`
    : row.actionable
    ? `<span class="rival-row-acts"><button class="rival-act is-accept" type="button" data-accept="${row.code}">ACCEPT</button><button class="rival-act is-decline" type="button" data-decline="${row.code}">DECLINE</button></span>`
    : `<span class="rival-row-badge is-${tone}">${row.outcome ? (row.outcome === '—' ? '–' : row.outcome) : '\u2026'}</span>`;
  return `<li class="rival-row" data-code="${row.code}">
    <span class="rv-faces">${mine}${theirs}</span>
    <button class="rival-row-open" type="button" data-open="${row.code}"><b>${name}</b><em>${line}</em></button>
    ${right}
  </li>`;
}

/** A name is somebody else's text, so it never reaches innerHTML as it stands. */
export function escapeName(name: string): string {
  return name.replace(/[&<>"']/g, char =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char] ?? char));
}
