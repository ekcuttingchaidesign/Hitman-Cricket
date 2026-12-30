import type { Film } from '../ui/Lottie';
import { diwaliOn } from './diwali';
import { recapDoorOpen } from './recap-door';
import { NEW_ADDRESS, NEW_NAME, renameOn } from './rename';
import type { ReelShot } from './ShotReel';
import type { CamShow } from './CameraShow';

/**
 * What changed, told the way a story is told.
 *
 * An update is invisible if nobody is shown it, so it is put in front of a
 * player once, in the shape every phone already knows how to read: a card, a
 * bar across the top, a tap to move on.
 *
 * The update is the January one, the game's new name (`RENAME_STORIES`), to the
 * end of January 2027 (`rename.ts`). After it, and before it, it is Super
 * Knockout with friends (`KNOCKOUT_STORIES`), four cards
 * each showing one real piece of the mode, wherever the mode is played; where
 * it is not yet, it is still the batting cams (`CAMERA_STORIES`), one card told through
 * the game's own cameras. Diwali week told the Diwali kits and bats on the room's stage
 * (`DIWALI_STORIES`), and between the two the update was Rivals live, told in one film (`public/stories/rivals.mp4`,
 * made as a canvas film by `rivals-film/` on the machine that made it, from
 * real screens of the game): who's around, a challenge sent from a profile,
 * one arriving on the bell with its total on the same balls, TARGET CHASED,
 * VICTORY (the winner gets the glory), DEFEAT (the loser gets the L) with
 * WIN IT BACK, and BRING IT ON, held, with SEE WHO'S ONLINE beside the way out.
 * (Super10 was told before it in a film made in Remotion, the player profiles
 * before that in a Lottie film, the two new
 * strokes and the Dressing Room before them, the
 * Dressing Room's cards on their own first, and the Test Marathon's film and
 * the career key before that, each twice to everybody who played then. The
 * ways a story can be told — a picture, a film, the room's stage, a stroke
 * filmed in the game — are all kept for the next update.)
 */
export interface Story {
  key: string;
  /** The small line above the picture. */
  eyebrow: string;
  /**
   * What the story is called. Read out rather than shown where the picture
   * already says it in bigger letters than a heading could.
   */
  title: string;
  /**
   * The line under the picture, where the picture needs one: two lines at
   * most on a phone, and no count of kits or bats, which only grow.
   */
  body?: string;
  /** The picture, for a story that is one. */
  art?: string;
  /** What the picture or the film shows, for whoever cannot see it. */
  alt: string;
  /** The picture's own width, so it is laid out before it has loaded. */
  width?: number;
  /** And its height, where it is not square. */
  height?: number;
  /**
   * The picture brings its own rounded corners, cut into it as transparency.
   * A frame drawn round it as well has corners of a different radius, and the
   * gap between the two curves shows as a thin outline at each corner.
   */
  cut?: boolean;
  /**
   * A film instead of a picture, the whole of the story: a Lottie from
   * `public/lotties/`, played down the screen from the top with the way out
   * under it. Its words are its own, so the story's are read out, not shown.
   */
  film?: Film;
  /**
   * A video instead, the whole of the story as a film is (`public/stories/`),
   * played muted down the sheet and held on its last frame; `still` is that
   * frame, shown in its place under reduced motion.
   */
  video?: string;
  still?: string;
  /** How long the story holds before it moves on, where it is not the usual. */
  holdMs?: number;
  /**
   * Whether the career key is drawn under the picture.
   *
   * A story that asks for something holds still: one that moved itself on
   * would take the key away from under a thumb on its way to it.
   */
  withKey?: boolean;
  /**
   * A way into the room the story is about, beside the way out under its
   * words. The last card holds still with it (`storyHolds`), so a player
   * tapping through lands on it.
   */
  opens?: 'dressing' | 'super10' | 'rivals' | 'knockout' | 'recap';
  /**
   * The Dressing Room's own stage, the whole of the screen behind the words,
   * playing the real models: every kit on the batter in turn, or every bat on
   * the stand (`StoryStage.ts`). No picture to download and none
   * to go stale — a phone that cannot draw it cannot play the game either.
   */
  stage?: StoryStageKind;
  /**
   * A new stroke, filmed in the game: the ground behind the words is the
   * game's own, the batter playing it to its ball over and over, the camera
   * cutting in to the stroke and following the ball away (`ShotReel.ts`).
   * Where the game cannot film it — a story opened mid-innings — the words
   * stand on the sheet's own dark.
   */
  reel?: ReelShot;
  /**
   * The batting cams' story, filmed through the game's own cameras on one
   * clock (`CameraShow.ts`), its own words beat by beat (`camsMarkup`), ending
   * on the pause menu with GOT IT. The whole of the card.
   */
  show?: CamShow;
  /**
   * A card of Super Knockout's story (`KnockoutStory.ts`): one real piece of
   * the mode over the words, in the handover's story language. The whole of
   * the card.
   */
  scene?: KnockoutScene;
  /** The card holds still, however it ends, rather than moving on by itself. */
  holds?: boolean;
  /**
   * The year recap's card (`RecapStory.ts`): a batsman in silhouette hitting
   * a six against a setting sun on a pink sky, nothing of the player's own
   * recap on it. The whole of the card.
   */
  sunset?: boolean;
  /** A card of the January update, the game's new name (`RenameStory.ts`). The whole of the card. */
  rename?: RenameScene;
}

/** The January update's three cards: the new name, the new address, and everything that stays. */
export type RenameScene = 'name' | 'address' | 'stays';

/** Super Knockout's four cards: the mode, the cut, watching a friend, and a match with friends. */
export type KnockoutScene = 'mode' | 'cut' | 'watch' | 'friends';

/**
 * What a stroke's story puts over the film as the stroke is played: the swipe
 * that plays it, over the whole screen with the film held on the frame before
 * the bat comes down — to the leg side or down to the off side, the screen
 * turned round for a left-hander as the game's is — the key that plays it on a
 * keyboard, and what it went for, stamped as the ball is met.
 */
export const SHOT_CALLS: Record<ReelShot, { way: 'leg' | 'off'; key: string; call: string; where: string }> = {
  hook: { way: 'leg', key: 'A', call: 'SIX', where: 'TO LEG AT THE BOUNCER' },
  latecut: { way: 'off', key: 'D + S', call: 'FOUR', where: 'DOWN TO OFF, LATE' },
};

/** The room's stage: every kit or every bat on the shelf, or only Diwali's. */
export type StoryStageKind = 'kits' | 'bats' | 'diwali-kits' | 'diwali-bats';

export const RIVALS_STORIES: readonly Story[] = [
  {
    key: 'rivals',
    eyebrow: 'WHAT’S NEW · RIVALS',
    title: 'WHO’S AROUND? CHALLENGE ANYONE',
    alt: 'Faces pop up with green dots for online and an amber bat for batting now: who is around. Riya’s profile opens and CHALLENGE sends her a match, the Blast or Super10, you batting first. The bell rings with Kabir’s challenge and his 64 to beat on the same balls. TARGET CHASED, then the winner gets the glory, VICTORY with a crown on your face; and the loser gets the L, DEFEAT with an L stamped on Kabir’s face, you laughing in the corner with LMAO NOOB, and WIN IT BACK. It ends on BRING IT ON over everybody who is on.',
    video: 'stories/rivals.mp4',
    still: 'stories/rivals-lockup.webp',
    // The last card with a way in holds still (`storyHolds`), on the film's last frame.
    opens: 'rivals',
  },
];

/**
 * The batting cams, one card (storyboard D on the claude.ai design canvas
 * "Batting Cams Story"): NEW BATTING CAMS over the classic view, BAT CLOSER on
 * the Close cam, the PRO CAM band, FEEL THE SPEED from his eyes as the sling
 * bowler's 158, 156 and 154 go past, then the pause menu with its Camera row
 * lit, FIND IT IN PAUSE MENU, and GOT IT. Nothing is switched from the story.
 */
export const CAMERA_STORIES: readonly Story[] = [
  {
    key: 'cams',
    eyebrow: 'WHAT’S NEW · BATTING CAMS',
    title: 'NEW BATTING CAMS',
    alt: 'Two new batting cameras. Close puts the camera low behind the batter. Pro Cam is the batter’s own eyes: the sling bowler’s 158, 156 and 154 kilometre-an-hour balls come at the lens and flash past. Find them in the pause menu, under Camera.',
    show: 'cams',
    holds: true,
  },
];

/**
 * Super Knockout with friends, four cards (Figma Battle Royale page, section
 * 58, node `1178:13947`), each one real piece of the mode in the handover's
 * story language: the home's poster and mark; the ladder of who is left after
 * each over with the knockout bar in the drop; the story rings, the reactions
 * tray and a reaction floating up; the lobby with its code and what the top
 * three are paid. The first three move on by themselves; the last holds with
 * PLAY SUPER KNOCKOUT, which opens the Knockout home, and LATER.
 */
export const KNOCKOUT_STORIES: readonly Story[] = [
  {
    key: 'ko-mode',
    eyebrow: 'WHAT’S NEW · SUPER KNOCKOUT',
    title: '12 WALK OUT. 1 SURVIVES.',
    body: 'A new way to play. After every over the lowest totals are knocked out, until one is left standing.',
    alt: 'Super Knockout: a batter stands under red floodlights with eleven more behind him. Twelve players, the same balls, one wicket.',
    scene: 'mode',
    holdMs: 5000,
  },
  {
    key: 'ko-cut',
    eyebrow: 'WHAT’S NEW · SUPER KNOCKOUT',
    title: 'SURVIVE THE CUT',
    body: 'Bat the over, watch the bar. Finish in the red and you are gone. The last two bat a final.',
    alt: 'Who is left after each over: twelve, ten, eight, five, two, and one after the final. Under it the knockout bar along the foot of the game, your face in the red with five runs needed to be safe, then springing over the line.',
    scene: 'cut',
    holdMs: 5500,
  },
  {
    key: 'ko-watch',
    eyebrow: 'WHAT’S NEW · SUPER KNOCKOUT',
    title: 'OUT EARLY? WATCH ON.',
    body: 'Open a friend’s game like a story while they bat, and send them a reaction.',
    alt: 'Everybody still in the match as a row of story rings over the game. Two are watching. Under it six reactions, and the one pressed floats up the side of the screen.',
    scene: 'watch',
    holdMs: 5500,
  },
  {
    key: 'ko-friends',
    eyebrow: 'WHAT’S NEW · SUPER KNOCKOUT',
    title: 'PLAY WITH FRIENDS',
    body: 'Host a match and share the code. Up to twelve play, and the top three take points for the week.',
    alt: 'A match’s room: you and four friends, each ready, a four-letter match code to share, and the points the top three take.',
    scene: 'friends',
    // The last card with a way in holds still (`storyHolds`).
    opens: 'knockout',
  },
];

/**
 * The year recap, in December (`recap-door.ts`): one card, and it holds, with
 * OPEN MY RECAP over LATER. Nothing of the player's recap is shown before it
 * opens: the batter is the game's, in silhouette (Figma Year Recap page,
 * "Getting in", S1).
 */
export const RECAP_STORIES: readonly Story[] = [
  {
    key: 'recap',
    eyebrow: 'WHAT’S NEW · SEASON ’26',
    title: 'YOUR HITMAN RECAP IS HERE.',
    body: 'Your year in eleven posters. Every run, every six, every late night. Nobody else’s.',
    alt: 'A batsman in silhouette hits a six against a setting sun on a pink sky, over the words देखो वो आ गया: look, it’s here.',
    sunset: true,
    opens: 'recap',
  },
];

/** Held together, so no line ends on Super with Slogger under it. */
const WHOLE_NAME = NEW_NAME.replaceAll(' ', '\u00a0');
/**
 * The January update: Hitman Cricket becomes Super Slogger Cricket (Figma Year
 * Recap page, "Important January Update", S1 to S3). The cover players know
 * with its logo handing over to the new one; the new address in a browser's
 * bar; then the player's own career card with only its logo changed, over what
 * stays, holding with GOT IT. The card on Choose a mode opens the same three.
 */
export const RENAME_STORIES: readonly Story[] = [
  {
    key: 'rename-name',
    eyebrow: 'IMPORTANT JANUARY UPDATE',
    title: 'WE’RE CHANGING OUR NAME',
    body: `This January, Hitman Cricket becomes ${WHOLE_NAME}.`,
    alt: 'The game’s cover, a batter from behind with the bat on his shoulder. The Hitman Cricket logo, then the word becomes, then a bigger one: Super Slogger Cricket.',
    rename: 'name',
    holdMs: 6000,
  },
  {
    key: 'rename-address',
    eyebrow: 'IMPORTANT JANUARY UPDATE',
    title: 'WE HAVE A NEW ADDRESS',
    body: `${NEW_ADDRESS}. The old link, hitmancricket.in, will bring you here too.`,
    alt: `The same cover open in a browser, under its new logo, with ${NEW_ADDRESS} in the address bar.`,
    rename: 'address',
    holdMs: 5500,
  },
  {
    key: 'rename-stays',
    eyebrow: 'IMPORTANT JANUARY UPDATE',
    title: 'EVERYTHING ELSE STAYS',
    body: 'The same game, with your whole record in it. More features are on the way too.',
    alt: 'Your own career card with only its logo changed. Under it, ticked: runs and records, kits and bats, rivals and ranks, name and password.',
    rename: 'stays',
    holds: true,
  },
];

/**
 * Diwali week: the five kits on the batter in turn, each with one of the
 * firecracker bats, then the five bats on the stand, both on the room's own
 * stage, so there is nothing to download and nothing to go stale, and both
 * with GO TO DRESSING ROOM. The last holds still (`storyHolds`).
 */
export const DIWALI_STORIES: readonly Story[] = [
  {
    key: 'diwali-kits',
    eyebrow: 'WHAT’S NEW · DIWALI',
    title: 'DIWALI KITS ARE HERE',
    body: 'Festive kurtas for the Blast and Rivals. Free all Diwali week.',
    alt: 'The batter turns on the Dressing Room pedestal in each Diwali kit in turn: maroon with gold butis, royal blue with feathers, ivory with pastel florals, bottle green with a red fuse, and mustard patola.',
    stage: 'diwali-kits',
    // Five kits at 800ms each, once round and a beat on the last.
    holdMs: 4500,
    opens: 'dressing',
  },
  {
    key: 'diwali-bats',
    eyebrow: 'WHAT’S NEW · DIWALI',
    title: 'FIRECRACKER BATS',
    body: 'A rocket, a sutli bomb, a ladi and more. Free all Diwali week.',
    alt: 'Each Diwali bat turns on the stand in turn: Golden Arrow the rocket, Dhoom the sutli bomb, Chain Reaction the ladi, Angaar the anaar and Chakri the ground spinner.',
    stage: 'diwali-bats',
    // Five bats at 650ms each, once round, then on to the Rivals film.
    holdMs: 4000,
    opens: 'dressing',
  },
];

/**
 * What the update tells at `now`: during Diwali week the Diwali kits and bats
 * and then the Rivals film, still the latest thing in the game, which holds
 * last and goes on to Choose a mode as it always has; Rivals alone after it.
 */
const DIWALI_RUN: readonly Story[] = [...DIWALI_STORIES, ...RIVALS_STORIES];
/**
 * Where Super Knockout's story is the update: wherever its home is (`KNOCKOUT_OPEN`
 * in `src/Game.ts`), production included since its release; never the Pages
 * builds, which have no Knockout and go on telling the batting cams.
 */
export const KNOCKOUT_TOLD = !import.meta.env.VITE_SURVIVE_ONLY && !import.meta.env.VITE_SUPER10_ONLY;
/** The updates a link can ask for by name (`?whatsnew=cams`), for looking at one the build no longer tells. */
const BY_NAME: Record<string, readonly Story[]> = { knockout: KNOCKOUT_STORIES, cams: CAMERA_STORIES, rivals: RIVALS_STORIES, recap: RECAP_STORIES, rename: RENAME_STORIES };
const asked = (name: string) => { try { return new URLSearchParams(location.search).get(name); } catch { return null; } };
const ASKED = asked('whatsnew');
/** The January update (`rename.ts`), wherever Knockout's is told: never the Pages builds, which keep their own address. */
export const RENAME_TOLD = KNOCKOUT_TOLD && renameOn();
/**
 * Which update is told at `now`: the one a link names, Diwali's in its week,
 * the year recap's while its doors are open (`recap-door.ts`), the new name's
 * to the end of January, then Super Knockout's.
 */
export const updateAt = (now: number, knockout = KNOCKOUT_TOLD, named: string | null = ASKED, recap = recapDoorOpen(now), rename = knockout && renameOn(now)) =>
  (named && BY_NAME[named] ? named : diwaliOn(now) ? 'diwali' : recap ? 'recap' : rename ? 'rename' : knockout ? 'knockout' : 'cams');
export const storiesAt = (now: number, knockout = KNOCKOUT_TOLD, named: string | null = ASKED, recap = recapDoorOpen(now), rename = knockout && renameOn(now)): readonly Story[] => {
  const update = updateAt(now, knockout, named, recap, rename);
  return update === 'diwali' ? DIWALI_RUN : BY_NAME[update];
};
/** The update's stories, as the page loaded. */
export const STORIES: readonly Story[] = storiesAt(Date.now());

/**
 * Which update this is.
 *
 * Kept in the key, so the next set of stories is a new key and shows itself to
 * everybody — including the players who have already read these ones. A single
 * "seen" flag would mean the second update in this game's life could never be
 * announced at all.
 */
export const UPDATE = updateAt(Date.now());

/**
 * How many times one browser is shown it unasked.
 *
 * Twice, because once is missed. The first is taken as an obstacle between the
 * player and the innings they came for, and skipped without a word of it being
 * read; the second lands on somebody who has already played and has a record
 * worth keeping. Three would be nagging.
 */
export const TIMES = 2;

const KEY = 'hitman-whatsnew';
/**
 * The updates whose counts are kept side by side (`rivals:1,diwali:2`), so
 * Diwali's two showings do not use up Rivals' for a player who has seen it
 * once, and Rivals comes back to them after Diwali week.
 */
const KEPT_UPDATES = ['rivals', 'diwali', 'cams', 'knockout', 'recap', 'rename'];
/**
 * What the browser checks seed (`rivals:9`) to keep the stories out of their
 * way. No player is ever shown an update more than `TIMES`, so a count this
 * high is a check, and keeps every update's stories away, not only its own.
 */
const CHECKS = 9;

/** The counts this browser holds, by update. */
function held(): Map<string, number> {
  const counts = new Map<string, number>();
  const raw = localStorage.getItem(KEY);
  for (const part of raw ? raw.split(',') : []) {
    const [update, count] = part.split(':');
    const times = Number(count);
    if (update && Number.isInteger(times) && times > 0) counts.set(update, times);
  }
  return counts;
}

/** How many times this browser has been shown this update. */
export function whatsNewShown(): number {
  try {
    const counts = held();
    if ([...counts.values()].some(times => times >= CHECKS)) return Math.max(TIMES, counts.get(UPDATE) ?? 0);
    return counts.get(UPDATE) ?? 0;
  } catch {
    // No storage: every visit is the first one, and the stories are two taps.
    return 0;
  }
}

/**
 * `?stories=1`: the stories before every PLAY from that link, counted as none
 * of the two, for looking at an update on a phone as often as it takes.
 */
const EVERY_TIME = asked('stories') === '1';

/** Whether it is shown on its own this time: the first two visits after the update. */
export function whatsNewDue(): boolean {
  return EVERY_TIME || whatsNewShown() < TIMES;
}

export function markWhatsNewShown() {
  if (EVERY_TIME) return;
  try {
    const counts = held();
    counts.set(UPDATE, whatsNewShown() + 1);
    // Only the updates still told are kept; an older update's count goes.
    const kept = [...counts].filter(([update]) => KEPT_UPDATES.includes(update) || update === UPDATE);
    localStorage.setItem(KEY, kept.map(([update, times]) => `${update}:${times}`).join(','));
  } catch { /* Then it asks again. */ }
}
