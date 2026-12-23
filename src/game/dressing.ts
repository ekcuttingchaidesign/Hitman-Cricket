import type { BlastCareer, CareerMode, MarathonCareer, Super10Career, SurviveCareer } from './career';
import { TIERS, tierMeasure } from './tier';
import { SUPER10_KITS, SUPER10_KIT_IDS, SUPER10_LADDER, type Super10Kit, type Super10KitId } from './super10-kits';

/**
 * The Dressing Room's shelves: the kits (five, Diwali's, for a week only) and twelve bats.
 *
 * "Kit" already means the avatar picture elsewhere in the game (`KITS` in
 * `config/board.ts`), so what the batter wears is an outfit here. Nothing on
 * these shelves plays differently; they are looks, earned by playing.
 */
import { FREE_BAT, FREE_BATS, FREE_GUARD, FREE_OUTFIT, FREE_OUTFITS, LIMITED_UNTIL, isBat, isGuard, isOutfit, onShelf, type BatId, type GuardId, type OutfitId } from './dressing-ids';
import type { KitPrint } from '../entities/kitPrint';
import type { GloveDesign } from '../entities/gloves';
import { NO_WEEKS, REWARDS, rewardKept, rewardLent, rewardLine, rewardOf, rewardText, type WeekCounts } from './week-rewards';
import { WEEKLY_BATS, WEEKLY_KITS } from './weekly-shelf';

export { isBat, isGuard, isOutfit, onShelf, LIMITED_UNTIL, type BatId, type GuardId, type OutfitId };

export interface Outfit {
  id: OutfitId;
  name: string;
  shirt: string; helmet: string; trousers: string; pads: string;
  /** The straps, cuffs and collar. */
  trim: string;
  /** The number on his back. */
  number: string;
  /** The light the room is lit in while it is on show. */
  glow: string;
  /** What earned it, once it has been. */
  line: string;
  /** What it takes, in a few words, for a chip. */
  short: string;
  /** A print over its colours (`kitPrint.ts`), as the Super10 kits have; the room's kits are plain but for the Diwali kit. */
  print?: KitPrint;
  /** The gloves and pads that come with it, a weekly kit's: worn while the guard picked in the room is the free one (`guardWith`). */
  gloves?: GuardId | GloveDesign<string>;
  /** A kit on the shelf for a while only (`LIMITED_UNTIL`): the tag on its tile and the line over its foot. */
  limited?: { tag: string; line: string };
}

/**
 * Royal Anaar, the maroon Diwali kit, after a festive kurta the owner picked: maroon silk with
 * small gold butis all over in staggered rows, a gold placket from the
 * mandarin collar (the collar and placket are the kit's trim), and champagne
 * gold trousers. The butis are bigger and further apart than the cloth's,
 * so they still read on a batter a few hundred pixels tall, and they stay
 * off the placket. No number: it is a kurta.
 */
const DIWALI_PRINT: KitPrint = {
  chest: [{ x: 0, y: .43, w: .03, h: .2, lean: 0, colour: '#D9AE55', shape: 'bar' }],
  back: [],
  butis: { colour: '#E2BE6E', clear: .035 },
};
/**
 * Sky Shot, the blue Diwali kit, after a second kurta the owner picked: royal blue with
 * a cream block print of feathers leaning up to his left shoulder, little
 * flowering bushes and diamonds in fours (`fronds`), a self placket, the
 * collar a deeper blue, and the same champagne gold trousers as the maroon.
 */
const DIWALI_BLUE_PRINT: KitPrint = { chest: [], back: [], fronds: { colour: '#EADCBC' } };
/**
 * Kaju Katli, the ivory Diwali kit, after a third kurta the owner picked: ivory with a
 * stippled pastel print of flowers, paisleys, feathered leaves, buds and
 * sprigs in pink, sky blue, butter yellow and sage (`florals`), a soft gold
 * collar, an ivory helmet and the same champagne gold trousers.
 */
const DIWALI_IVORY_PRINT: KitPrint = { chest: [], back: [], florals: { pink: '#E8879A', blue: '#8FC3D6', yellow: '#F0C46A', green: '#8DAA86' } };
/**
 * Sutli Bomb, after a fourth kurta the owner picked: bottle green silk with
 * small embroidered sprigs, and red for the cracker's fuse wherever it will
 * go — each sprig's bloom, a red line down the gold placket, the collar, and
 * a red band at each sleeve's hem under a gold line — and deep red trousers
 * (#711313, the owner's).
 */
const DIWALI_GREEN_PRINT: KitPrint = {
  chest: [
    { x: 0, y: .43, w: .036, h: .2, lean: 0, colour: '#D4A64A', shape: 'bar' },
    { x: 0, y: .43, w: .011, h: .2, lean: 0, colour: '#D3262F', shape: 'bar' },
  ],
  back: [],
  hem: { colour: '#D3262F', line: '#D4A64A' },
  sprigs: { bloom: '#D3262F', leaf: '#9DBF5A', gold: '#E2BE6E', tip: '#F4EFE2', clear: .03 },
};
/**
 * Soan Papdi, after a fifth kurta the owner picked: mustard yellow printed
 * with a patola ikat (`patola`), the lattice in white dashes, stepped red
 * diamonds and teal crosses; a gold placket set with red diamonds, a red
 * collar, and trousers in the shirt's own mustard, as the owner asked.
 */
const DIWALI_YELLOW_PRINT: KitPrint = {
  chest: [
    { x: 0, y: .43, w: .034, h: .2, lean: 0, colour: '#F2D27A', shape: 'bar' },
    ...[.35, .375, .4, .425, .45, .475, .5].map(y => ({ x: 0, y, w: .013, h: .015, lean: 0, colour: '#C8302A', shape: 'diamond' as const })),
  ],
  back: [],
  patola: { line: '#FBF1DC', red: '#C8302A', teal: '#6CC3C6', light: '#F6C9A8', clear: .028 },
};

export interface BatSkin {
  id: BatId;
  name: string;
  grip: string;
  glow: string;
  line: string;
  short: string;
  /** Whether it wears a sticker sheet (`src/assets/bats/<id>.webp`); Plain is bare willow. */
  stickers: boolean;
  /** A bat on the shelf for a while only (`LIMITED_UNTIL`): the tag on its tile and the line over its foot. */
  limited?: { tag: string; line: string };
}

/** A weekly reward's two lines, off what it takes. */
function said(id: string) { const one = rewardOf(id)!; return { line: rewardLine(one), short: rewardLine(one) }; }

/** Every kit there has ever been, the limited ones past their time too: `outfitOf` reads them all. */
export const ALL_OUTFITS: readonly Outfit[] = [
  // Production's kit to the last colour (`BATTER_KITS.home`): the room is where it is shown off, not changed.
  { id: 'home', name: 'OG Navy', shirt: '#2F5A88', helmet: '#2A527C', trousers: '#F4F0E4', pads: '#FDFCF4', trim: '#ED7044', number: '#ED7044', glow: '#ED7044', line: 'Your kit from day one.', short: 'Free' },
  // Papaya: orange with white trousers, free beside OG Navy, for a player who wants colour from the first ball.
  { id: 'papaya', name: 'Papaya', shirt: '#F5782A', helmet: '#E86D1F', trousers: '#F4F0E4', pads: '#FDFCF4', trim: '#FDF8F0', number: '#FFFFFF', glow: '#FF8A3A', line: 'Free to wear, from the first ball.', short: 'Free' },
  // Diwali 2026: free to everybody, and off the shelf after 11 November (`LIMITED_UNTIL`).
  { id: 'diwali', name: 'Royal Anaar', shirt: '#7C2230', helmet: '#6A1C28', trousers: '#D9BF8C', pads: '#FDFCF4', trim: '#D4A64A', number: '#D4A64A', glow: '#FFB347', line: 'Maroon silk and gold sparks for Diwali week. Gone after 11 November.', short: 'Free till 11 Nov', print: DIWALI_PRINT, limited: { tag: 'DIWALI', line: 'Till 11 November' } },
  { id: 'diwali-blue', name: 'Sky Shot', shirt: '#2152BC', helmet: '#1C47A6', trousers: '#D9BF8C', pads: '#FDFCF4', trim: '#163A8C', number: '#EADCBC', glow: '#4F86FF', line: 'Royal blue with streaks like rockets for Diwali week. Gone after 11 November.', short: 'Free till 11 Nov', print: DIWALI_BLUE_PRINT, limited: { tag: 'DIWALI', line: 'Till 11 November' } },
  { id: 'diwali-ivory', name: 'Kaju Katli', shirt: '#F6EEE2', helmet: '#EDE3D3', trousers: '#D9BF8C', pads: '#FDFCF4', trim: '#C9A55A', number: '#C9A55A', glow: '#FFC9D4', line: 'Ivory, pastel florals and gold for Diwali week. Gone after 11 November.', short: 'Free till 11 Nov', print: DIWALI_IVORY_PRINT, limited: { tag: 'DIWALI', line: 'Till 11 November' } },
  { id: 'diwali-green', name: 'Sutli Bomb', shirt: '#0F5A3C', helmet: '#0D4A32', trousers: '#711313', pads: '#FDFCF4', trim: '#D3262F', number: '#D4A64A', glow: '#FF5A3C', line: 'Bottle green with a red fuse for Diwali week. Gone after 11 November.', short: 'Free till 11 Nov', print: DIWALI_GREEN_PRINT, limited: { tag: 'DIWALI', line: 'Till 11 November' } },
  { id: 'diwali-yellow', name: 'Soan Papdi', shirt: '#E8A53B', helmet: '#D58F26', trousers: '#E8A53B', pads: '#FDFCF4', trim: '#C8302A', number: '#C8302A', glow: '#FFC23D', line: 'Mustard patola, flaky and sweet, for Diwali week. Gone after 11 November.', short: 'Free till 11 Nov', print: DIWALI_YELLOW_PRINT, limited: { tag: 'DIWALI', line: 'Till 11 November' } },
  { id: 'crimson', name: 'Crimson', shirt: '#C51C25', helmet: '#B8171D', trousers: '#EFE3CF', pads: '#E9DCC6', trim: '#8F1D22', number: '#FFFFFF', glow: '#FF3B3B', line: '25 finished innings.', short: '25 innings' },
  { id: 'forest', name: 'British Racing Green', shirt: '#0A4A3E', helmet: '#135045', trousers: '#F1E5D5', pads: '#ECE0CC', trim: '#0A4A3E', number: '#FFFFFF', glow: '#25C28A', line: 'Emerging Player in all three modes.', short: 'Emerging in every mode' },
  { id: 'gold', name: 'Bumblebee', shirt: '#F2A31B', helmet: '#F2A31B', trousers: '#13284A', pads: '#1E3560', trim: '#F2A31B', number: '#13284A', glow: '#FFB52E', line: '10 Rival wins against 5 different players.', short: '10 Rival wins' },
  { id: 'violet', name: 'Thanos Eclipse', shirt: '#5232A6', helmet: '#5435A8', trousers: '#ECE8E3', pads: '#E9E4DE', trim: '#5232A6', number: '#FFFFFF', glow: '#8B5CFF', line: 'A double hundred in a Test Marathon.', short: 'A Test double hundred' },
  { id: 'electric', name: 'Electric', shirt: '#0A64D6', helmet: '#176DD3', trousers: '#0B56C0', pads: '#1A4A95', trim: '#F08A2C', number: '#FFFFFF', glow: '#2F8BFF', line: '150 in a Blast, and 5,000 Blast runs.', short: '150 and 5,000 Blast runs' },
  { id: 'lagoon', name: 'Lagoon', shirt: '#0597B0', helmet: '#0197B0', trousers: '#0F2A52', pads: '#183868', trim: '#2B4F86', number: '#FFFFFF', glow: '#1FD1E6', line: '500 finished innings.', short: '500 innings' },
  // The Weekly Slogger's, on a tab of their own.
  ...WEEKLY_KITS.map(kit => ({ ...kit, ...said(kit.id) })),
];

/** Every bat there has ever been, the limited ones past their time too: `batOf` reads them all. */
export const ALL_BATS: readonly BatSkin[] = [
  { id: 'plain', name: 'Plain', grip: '#777E80', glow: '#E0B77A', line: 'Bare English willow.', short: 'Free', stickers: false },
  { id: 'boom', name: 'Boom', grip: '#FF2E88', glow: '#FF2E88', line: 'Yours for walking in. Every batter starts with a Boom.', short: 'Unlock it in the Dressing Room', stickers: true },
  // Diwali 2026: five firecrackers, free to everybody and off the shelf after 11 November (`LIMITED_UNTIL`),
  // drawn on the Figma template (Skin templates → "Bat skins — Diwali").
  { id: 'goldenarrow', name: 'Golden Arrow', grip: '#8B5CFF', glow: '#FFB347', line: 'The rocket, for Diwali week. Gone after 11 November.', short: 'Free till 11 Nov', stickers: true, limited: { tag: 'DIWALI', line: 'Till 11 November' } },
  { id: 'dhoom', name: 'Dhoom', grip: '#1E9A5E', glow: '#2BD47F', line: 'The sutli bomb, for Diwali week. Gone after 11 November.', short: 'Free till 11 Nov', stickers: true, limited: { tag: 'DIWALI', line: 'Till 11 November' } },
  { id: 'chainreaction', name: 'Chain Reaction', grip: '#FFC93C', glow: '#FF7A1A', line: 'The ladi, for Diwali week. Gone after 11 November.', short: 'Free till 11 Nov', stickers: true, limited: { tag: 'DIWALI', line: 'Till 11 November' } },
  { id: 'angaar', name: 'Angaar', grip: '#FF3D7F', glow: '#FFC93C', line: 'The anaar, for Diwali week. Gone after 11 November.', short: 'Free till 11 Nov', stickers: true, limited: { tag: 'DIWALI', line: 'Till 11 November' } },
  { id: 'chakri', name: 'Chakri', grip: '#FF6A00', glow: '#FF6A00', line: 'The ground spinner, for Diwali week. Gone after 11 November.', short: 'Free till 11 Nov', stickers: true, limited: { tag: 'DIWALI', line: 'Till 11 November' } },
  // The six from the second set of skins, ranked among the first by what they take.
  { id: 'rage', name: 'Rage', grip: '#B8327E', glow: '#B347FF', line: '100 career sixes. Head down, horns out.', short: '100 sixes', stickers: true },
  { id: 'venom', name: 'Venom', grip: '#6FE02A', glow: '#57E31F', line: '1,000 career runs. One bite is all it takes.', short: '1,000 runs', stickers: true },
  { id: 'lonewolf', name: 'Lone Wolf', grip: '#2FD8C8', glow: '#22D3C5', line: '10 Test Survival wins. Out there on your own.', short: '10 Survival wins', stickers: true },
  { id: 'meg', name: 'Meg', grip: '#3FDDB2', glow: '#8E5CFF', line: '5 Rival Match wins. Something big in the water.', short: '5 Rival wins', stickers: true },
  { id: 'icecold', name: 'Ice Cold', grip: '#46D2FF', glow: '#46D2FF', line: '250 career sixes. Cool head, hot hands.', short: '250 sixes', stickers: true },
  { id: 'roar', name: 'Roar', grip: '#D4A23A', glow: '#FFB02E', line: 'Star in a mode. King Edition.', short: 'Star in any mode', stickers: true },
  { id: 'savage', name: 'Savage', grip: '#FF2BD6', glow: '#C04BFF', line: 'A hundred in every mode. Nobody messes with Savage.', short: 'A hundred in every mode', stickers: true },
  { id: 'reign', name: 'Reign', grip: '#1E3A8A', glow: '#F5C542', line: '10,000 career runs. Long may it last.', short: '10,000 runs', stickers: true },
  { id: 'inferno', name: 'Inferno', grip: '#FF5A1F', glow: '#FF6A1F', line: 'Star everywhere. Then prove it again.', short: 'Star in every mode', stickers: true },
  { id: 'hitman', name: 'Hitman', grip: '#C8FF1E', glow: '#B6FF2E', line: 'Top of the game.', short: 'Hitman tier', stickers: true },
  ...WEEKLY_BATS.map(bat => ({ ...bat, ...said(bat.id), stickers: true })),
];

/** The kits on the kit shelf, the limited ones only while they are up (as the page loaded). The weekly rewards are on a tab of their own, and join this one as they are won (`DressingRoom.ts`). */
export const OUTFITS: readonly Outfit[] = ALL_OUTFITS.filter(o => onShelf(o.id) && !rewardOf(o.id));
/** The shelf at `now`. */
export const outfitsAt = (now: number) => ALL_OUTFITS.filter(o => onShelf(o.id, now) && !rewardOf(o.id));

/** The bats on the shelf, the limited ones only while they are up (as the page loaded). */
export const BATS: readonly BatSkin[] = ALL_BATS.filter(b => onShelf(b.id) && !rewardOf(b.id));
/** The bat shelf at `now`. */
export const batsAt = (now: number) => ALL_BATS.filter(b => onShelf(b.id, now) && !rewardOf(b.id));

export { FREE_OUTFIT, FREE_OUTFITS, FREE_BAT, FREE_BATS, FREE_GUARD };
/**
 * The bat waiting in the Dressing Room for every player. Nothing has to be
 * played for it: it is unlocked in the room, by its own key, so the player
 * finds it there and sets off its unlock rather than having it go off at them.
 */
export const WELCOME_BAT: BatId = 'boom';

/**
 * Whether an item is waiting in the room for its key: Boom until it is
 * unlocked, and anything earned before the room arrived until its moment has
 * played (`waiting`).
 */
export const ready = (shelf: 'kit' | 'bat', id: string, r: DressingRecord) =>
  (shelf === 'bat' && id === WELCOME_BAT && !r.welcomed) || !!r.waiting?.includes(`${shelf}:${id}`);

export const outfitOf = (id: string | null | undefined): Outfit => ALL_OUTFITS.find(o => o.id === id) ?? ALL_OUTFITS[0];
export const batOf = (id: string | null | undefined): BatSkin => ALL_BATS.find(b => b.id === id) ?? ALL_BATS.find(b => b.id === FREE_BAT)!;

/** The game a step is played in, for the key under the list. */
export type StepMode = 'blast' | 'survival' | 'marathon' | 'super10' | 'rivals';

/**
 * One line of what an item takes. `best`: `now` is the best score so far, for
 * a one-off (a hundred, a double) where adding up means nothing; it is done
 * when the best reaches `of`.
 */
export interface Step { text: string; now: number; of: number; best?: true; mode?: StepMode }

/** Everything an unlock is read off. */
export interface DressingRecord {
  careers: { classic: BlastCareer; survive: SurviveCareer; marathon: MarathonCareer; super10: Super10Career };
  /** Rival Matches won, and how many different players were beaten in them. */
  rivals: { won: number; beaten: number };
  /**
   * Each mode's tier figure when the Dressing Room arrived. "A quarter more
   * since launch" is measured from here, so a career built before it counts
   * for the tier itself but not twice. A new player's are all nought.
   */
  launch: Record<CareerMode, number>;
  /** Whether Boom has been unlocked, which is done in the Dressing Room itself with its key. */
  welcomed: boolean;
  /**
   * Earned, and known to be, but never shown: a career's worth won before the
   * room arrived. Each waits in the room for its key, so it gets its moment
   * when the player comes for it rather than all at once after an innings.
   */
  waiting?: readonly string[];
  /** The weeks batted, the top threes and the weeks won, which the weekly rewards are read off; none where they are not known. */
  weekly?: WeekCounts;
}

/** The modes a Dressing Room goal can be set in: Super10's kits are its own (`super10-kits.ts`), and its runs, sixes and innings count toward the rest below. */
const MODES: readonly CareerMode[] = ['classic', 'survive', 'marathon'];
const STEP_MODE: Record<CareerMode, StepMode> = { classic: 'blast', survive: 'survival', marathon: 'marathon', super10: 'super10' };
const MODE_NAME: Record<CareerMode, string> = { classic: 'the Blast', survive: 'Test Survival', marathon: 'Test Marathon', super10: 'Super10' };
const at = (key: string, mode: CareerMode) => TIERS.find(t => t.key === key)!.at[mode];
const measure = (r: DressingRecord, mode: CareerMode) => Math.max(0, Math.floor(tierMeasure(mode, r.careers[mode])));
/** How far past launch a mode's figure has come. */
const since = (r: DressingRecord, mode: CareerMode) => Math.max(0, measure(r, mode) - Math.max(0, r.launch[mode] ?? 0));
const innings = (r: DressingRecord) => r.careers.classic.innings + r.careers.survive.innings + r.careers.marathon.innings + r.careers.super10.innings;
const sixes = (r: DressingRecord) => r.careers.classic.sixes + r.careers.survive.sixes + r.careers.marathon.sixes + r.careers.super10.sixes;
const runs = (r: DressingRecord) => r.careers.classic.runs + r.careers.survive.runs + r.careers.marathon.runs + r.careers.super10.runs;

export const done = (s: Step) => s.now >= s.of;
/** How far along a list is, all its lines together, nought to one. */
export const shareOf = (steps: readonly Step[]) => steps.length ? steps.reduce((a, s) => a + Math.min(1, s.now / s.of), 0) / steps.length : 1;

/** What a weekly reward takes: one count to reach, and for a champion's piece the week won that lends it first. */
export function weeklySteps(id: string, r: DressingRecord): Step[] | null {
  const one = rewardOf(id), counts = r.weekly ?? NO_WEEKS;
  if (!one) return null;
  const keep: Step = { text: rewardText(one), now: counts[one.by], of: one.of };
  return one.by === 'crowns' && one.of > 1 ? [{ text: 'Win a week, wear it for 7 days', now: counts.champion || rewardKept(one, counts) ? 1 : 0, of: 1 }, keep] : [keep];
}
/** A weekly reward they can put on now: kept for good, or the reigning Slogger's till Monday. */
const weeklyOwned = (id: string, r: DressingRecord) => { const one = rewardOf(id)!, counts = r.weekly ?? NO_WEEKS; return rewardKept(one, counts) || rewardLent(one, counts); };

/** What a kit takes; null for the ones that come free (`FREE_OUTFITS`). */
export function outfitSteps(id: OutfitId, r: DressingRecord): Step[] | null {
  switch (id) {
    case 'home': case 'papaya': case 'diwali': case 'diwali-blue': case 'diwali-ivory': case 'diwali-green': case 'diwali-yellow': return null;
    case 'crimson': return [{ text: 'Play 25 finished innings', now: innings(r), of: 25 }];
    case 'forest': return MODES.map(m => ({ text: `Emerging Player in ${MODE_NAME[m]}`, now: measure(r, m), of: at('emerging', m), mode: STEP_MODE[m] }));
    case 'gold': return [
      { text: 'Win 10 Rival Matches', now: r.rivals.won, of: 10, mode: 'rivals' },
      { text: 'Beat 5 different players', now: r.rivals.beaten, of: 5, mode: 'rivals' },
    ];
    case 'violet': return [{ text: 'Make 200 in a Test Marathon', now: r.careers.marathon.highest, of: 200, best: true, mode: 'marathon' }];
    case 'electric': return [
      { text: 'Make 150 in the Blast', now: r.careers.classic.highest, of: 150, best: true, mode: 'blast' },
      { text: 'Score 5,000 runs in the Blast', now: r.careers.classic.runs, of: 5000, mode: 'blast' },
    ];
    case 'lagoon': return [{ text: 'Play 500 finished innings', now: innings(r), of: 500 }];
    default: return weeklySteps(id, r);
  }
}

/** What a bat takes; null for the ones that come free (`FREE_BATS`). Boom takes its key in the room: see `WELCOME_BAT`. */
export function batSteps(id: BatId, r: DressingRecord): Step[] | null {
  const c = r.careers;
  switch (id) {
    case 'plain': case 'goldenarrow': case 'dhoom': case 'chainreaction': case 'angaar': case 'chakri': return null;
    case 'boom': return [{ text: 'Unlock it here, in the Dressing Room', now: r.welcomed ? 1 : 0, of: 1 }];
    case 'rage': return [{ text: 'Hit 100 career sixes', now: sixes(r), of: 100, mode: 'blast' }];
    case 'venom': return [{ text: 'Score 1,000 career runs', now: runs(r), of: 1000, mode: 'blast' }];
    case 'lonewolf': return [{ text: 'Win 10 Test Survivals', now: c.survive.wins, of: 10, mode: 'survival' }];
    case 'meg': return [{ text: 'Win 5 Rival Matches', now: r.rivals.won, of: 5, mode: 'rivals' }];
    case 'icecold': return [{ text: 'Hit 250 career sixes', now: sixes(r), of: 250, mode: 'blast' }];
    case 'roar': {
      // Any one mode will do, shown in the one nearest its Star.
      const m = [...MODES].sort((a, b) => measure(r, b) / at('star', b) - measure(r, a) / at('star', a))[0];
      return [{ text: `Reach Star in ${MODE_NAME[m]}`, now: measure(r, m), of: at('star', m), mode: STEP_MODE[m] }];
    }
    case 'reign': return [{ text: 'Score 10,000 career runs', now: runs(r), of: 10000, mode: 'blast' }];
    case 'savage': return [
      { text: 'A hundred in the Blast', now: c.classic.highest, of: 100, best: true, mode: 'blast' },
      // Survival keeps no top score: a hundred there is a chase completed, a win.
      { text: 'A hundred in Test Survival', now: Math.min(1, c.survive.wins), of: 1, mode: 'survival' },
      { text: 'A hundred in Test Marathon', now: c.marathon.highest, of: 100, best: true, mode: 'marathon' },
    ];
    case 'inferno': {
      const star = MODES.filter(m => measure(r, m) >= at('star', m)).length;
      const quarter = MODES.filter(m => since(r, m) >= at('star', m) / 4).length;
      // The key goes to the mode furthest from its Star.
      const behind = [...MODES].sort((a, b) => measure(r, a) / at('star', a) - measure(r, b) / at('star', b))[0];
      return [
        { text: 'Reach Star in all three modes', now: star, of: 3, mode: STEP_MODE[behind] },
        { text: 'Then a quarter more in each', now: quarter, of: 3, mode: STEP_MODE[behind] },
      ];
    }
    case 'hitman': {
      // Any one mode will do: it is shown in the one nearest done.
      const progress = (m: CareerMode) => (Math.min(1, measure(r, m) / at('hitman', m)) + Math.min(1, since(r, m) / (at('hitman', m) / 4))) / 2;
      const m = [...MODES].sort((a, b) => progress(b) - progress(a))[0];
      return [
        { text: `Reach Hitman in ${MODE_NAME[m]}`, now: measure(r, m), of: at('hitman', m), mode: STEP_MODE[m] },
        { text: 'Then a quarter more, since launch', now: since(r, m), of: Math.round(at('hitman', m) / 4), mode: STEP_MODE[m] },
      ];
    }
    default: return weeklySteps(id, r);
  }
}

/**
 * What a Super10 kit takes (`SUPER10_LADDER`), every figure a team total off
 * the Super10 career; null for the Midnight Panthers, everybody's.
 */
export function super10Steps(id: Super10KitId, r: DressingRecord): Step[] | null {
  const target = SUPER10_LADDER[id], c = r.careers.super10;
  if (!target) return null;
  const n = (figure: number) => figure.toLocaleString('en-IN');
  const steps: Step[] = [];
  if (target.innings) steps.push({ text: `Play ${n(target.innings)} Super10 innings`, now: c.innings, of: target.innings, mode: 'super10' });
  if (target.hundreds) steps.push({ text: `Make 100 or more in ${n(target.hundreds)} Super10 innings`, now: c.hundreds, of: target.hundreds, mode: 'super10' });
  if (target.best) steps.push({ text: `Make ${n(target.best)} in a Super10 innings`, now: c.highest, of: target.best, best: true, mode: 'super10' });
  if (target.sixes) steps.push({ text: `Hit ${n(target.sixes)} sixes in Super10`, now: c.sixes, of: target.sixes, mode: 'super10' });
  if (target.runs) steps.push({ text: `Score ${n(target.runs)} runs in Super10`, now: c.runs, of: target.runs, mode: 'super10' });
  return steps;
}

/** A kit on the kit shelf: one of the room's own, or a Super10 team's. */
export type KitId = OutfitId | Super10KitId;
export const isSuper10Kit = (id: unknown): id is Super10KitId => typeof id === 'string' && (SUPER10_KIT_IDS as readonly string[]).includes(id);
export const super10KitOf = (id: string | null | undefined): Super10Kit => SUPER10_KITS.find(kit => kit.id === id) ?? SUPER10_KITS[0];
/** The Super10 kit everybody has: no target, never celebrated. */
export const FREE_SUPER10: Super10KitId = 's10-purple';
/** What a kit on the kit shelf takes, whichever kind it is. */
export const kitSteps = (id: KitId, r: DressingRecord) => isSuper10Kit(id) ? super10Steps(id, r) : outfitSteps(id, r);

/** A kit is theirs while it is on the shelf (a limited one only till its time) and its steps are done. */
export const outfitOwned = (id: OutfitId, r: DressingRecord, now = Date.now()) => onShelf(id, now) && (rewardOf(id) ? weeklyOwned(id, r) : (outfitSteps(id, r) ?? []).every(done));
/** A bat is theirs while it is on the shelf (a limited one only till its time) and its steps are done. */
export const batOwned = (id: BatId, r: DressingRecord, now = Date.now()) => onShelf(id, now) && (rewardOf(id) ? weeklyOwned(id, r) : (batSteps(id, r) ?? []).every(done));
export const super10Owned = (id: Super10KitId, r: DressingRecord) => (super10Steps(id, r) ?? []).every(done);

/** Earned for good: everything on the shelves this record has won, the free ones included; never what the reigning Slogger has on loan. */
export function earned(r: DressingRecord, now = Date.now()): { outfits: OutfitId[]; bats: BatId[]; super10: Super10KitId[] } {
  const lent = new Set<string>(REWARDS.filter(one => rewardLent(one, r.weekly ?? NO_WEEKS)).map(one => one.id));
  return {
    outfits: ALL_OUTFITS.filter(o => outfitOwned(o.id, r, now) && !lent.has(o.id)).map(o => o.id), bats: ALL_BATS.filter(b => batOwned(b.id, r, now) && !lent.has(b.id)).map(b => b.id),
    super10: SUPER10_KITS.filter(kit => super10Owned(kit.id, r)).map(kit => kit.id),
  };
}

/**
 * The kit a Super10 innings is batted in: the one picked for Super10 in the
 * room while it is still earned, or else any earned one at random — the
 * Panthers alone for a new player. `random` is nought to one.
 */
export function super10KitFor(pick: Super10KitId | null | undefined, r: DressingRecord, random: number): Super10Kit {
  if (pick && super10Owned(pick, r)) return super10KitOf(pick);
  const owned = earned(r).super10;
  return super10KitOf(owned[Math.min(owned.length - 1, Math.floor(random * owned.length))]);
}

/** The locked one on a shelf nearest done, for Next up; null once the shelf is full. */
export function nextUp<T extends string>(ids: readonly T[], steps: (id: T) => Step[] | null): T | null {
  const open = ids.filter(id => !(steps(id) ?? []).every(done));
  return open.sort((a, b) => shareOf(steps(b)!) - shareOf(steps(a)!))[0] ?? null;
}

/** Whether two shirts are near enough in colour to be taken for one side's: the batter's and the fielders' never are. */
export function shirtsClash(one: string, other: string): boolean {
  const rgb = (hex: string) => [1, 3, 5].map(at => parseInt(hex.slice(at, at + 2), 16));
  const a = rgb(one), b = rgb(other);
  return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) < 75;
}
