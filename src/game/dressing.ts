import { ON_PORTAL } from './portal.js';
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

/**
 * The portal build's ladder (Figma "For game portals", v13 · Unlocks): a
 * portal's player plays one to three innings and goes, so the first unlocks
 * land in the first innings, the second and the third, and the gaps widen
 * after the sixth for a reason to come back. hitmancricket.in keeps its own:
 * its players earned Crimson in 25 innings, and halving it would cheapen it.
 * Nothing here can ask for what a portal has none of: Rival Matches, Super10.
 */
export const PORTAL_TARGETS = {
  crimson: 2, violetBest: 100, electricBest: 100, electricRuns: 1500, lagoon: 100, goldBest: 50,
  boom: 1, rage: 10, venom: 100, lonewolf: 1, meg: 500, icecold: 25, reign: 2000,
} as const;
const SITE_TARGETS = {
  crimson: 25, violetBest: 200, electricBest: 150, electricRuns: 5000, lagoon: 500, goldBest: 0,
  boom: 1, rage: 100, venom: 1000, lonewolf: 10, meg: 0, icecold: 250, reign: 10000,
} as const;
const T: { readonly [K in keyof typeof SITE_TARGETS]: number } = ON_PORTAL ? PORTAL_TARGETS : SITE_TARGETS;

/** What each changed item says on a portal: what earned it, and in a few words what it takes. */
const PORTAL_WORDS: Partial<Record<OutfitId | BatId, { line: string; short: string }>> = {
  boom: { line: 'Every slogger starts with a Boom.', short: 'First innings' },
  crimson: { line: 'Two innings in. You look the part now.', short: '2 innings' },
  venom: { line: '100 career runs. One bite is all it takes.', short: '100 runs' },
  rage: { line: '10 career sixes. Head down, horns out.', short: '10 sixes' },
  gold: { line: 'Fifty in the Blast. Buzzing.', short: '50 in the Blast' },
  lonewolf: { line: 'A Test Survival won. Out there on your own.', short: 'A Survival win' },
  meg: { line: '500 career runs. Something big in the water.', short: '500 runs' },
  forest: { line: 'Emerging Player in a mode.', short: 'Emerging in a mode' },
  icecold: { line: '25 career sixes. Cool head, hot hands.', short: '25 sixes' },
  violet: { line: 'A hundred in a Test Marathon.', short: 'A Test hundred' },
  electric: { line: 'A 3-day challenge streak, or 100 in a Blast and 1,500 Blast runs.', short: '100 and 1,500 Blast runs' },
  reign: { line: 'A 7-day challenge streak, or 2,000 career runs. Long may it last.', short: '2,000 runs' },
  lagoon: { line: '100 finished innings.', short: '100 innings' },
};
function portalWords<T extends { id: OutfitId | BatId; line: string; short: string }>(items: T[]): T[] {
  return ON_PORTAL ? items.map(item => ({ ...item, ...PORTAL_WORDS[item.id] })) : items;
}

/** Every kit there has ever been, the limited ones past their time too: `outfitOf` reads them all. */
export const ALL_OUTFITS: readonly Outfit[] = portalWords<Outfit>([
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
  { id: 'violet', name: ON_PORTAL ? 'Violet Eclipse' : 'Thanos Eclipse', shirt: '#5232A6', helmet: '#5435A8', trousers: '#ECE8E3', pads: '#E9E4DE', trim: '#5232A6', number: '#FFFFFF', glow: '#8B5CFF', line: 'A double hundred in a Test Marathon.', short: 'A Test double hundred' },
  { id: 'electric', name: 'Electric', shirt: '#0A64D6', helmet: '#176DD3', trousers: '#0B56C0', pads: '#1A4A95', trim: '#F08A2C', number: '#FFFFFF', glow: '#2F8BFF', line: '150 in a Blast, and 5,000 Blast runs.', short: '150 and 5,000 Blast runs' },
  { id: 'lagoon', name: 'Lagoon', shirt: '#0597B0', helmet: '#0197B0', trousers: '#0F2A52', pads: '#183868', trim: '#2B4F86', number: '#FFFFFF', glow: '#1FD1E6', line: '500 finished innings.', short: '500 innings' },
]);

/** Every bat there has ever been, the limited ones past their time too: `batOf` reads them all. */
export const ALL_BATS: readonly BatSkin[] = portalWords<BatSkin>([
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
  { id: 'hitman', name: ON_PORTAL ? 'Super Slogger' : 'Hitman', grip: '#C8FF1E', glow: '#B6FF2E', line: 'Top of the game.', short: ON_PORTAL ? 'Super Slogger tier' : 'Hitman tier', stickers: true },
]);

/** The kits on the shelf, the limited ones only while they are up (as the page loaded). */
export const OUTFITS: readonly Outfit[] = ALL_OUTFITS.filter(o => onShelf(o.id));
/** The shelf at `now`. */
export const outfitsAt = (now: number) => ALL_OUTFITS.filter(o => onShelf(o.id, now));

/** The bats on the shelf, the limited ones only while they are up (as the page loaded). */
export const BATS: readonly BatSkin[] = ALL_BATS.filter(b => onShelf(b.id));
/** The bat shelf at `now`. */
export const batsAt = (now: number) => ALL_BATS.filter(b => onShelf(b.id, now));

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
  (!ON_PORTAL && shelf === 'bat' && id === WELCOME_BAT && !r.welcomed) || !!r.waiting?.includes(`${shelf}:${id}`);

export const outfitOf = (id: string | null | undefined): Outfit => ALL_OUTFITS.find(o => o.id === id) ?? ALL_OUTFITS[0];
export const batOf = (id: string | null | undefined): BatSkin => ALL_BATS.find(b => b.id === id) ?? ALL_BATS.find(b => b.id === FREE_BAT)!;

/** The game a step is played in, for the key under the list. */
export type StepMode = 'blast' | 'survival' | 'marathon' | 'super10' | 'rivals';

/**
 * One line of what an item takes. `best`: `now` is the best score so far, for
 * a one-off (a hundred, a double) where adding up means nothing; it is done
 * when the best reaches `of`.
 */
export interface Step {
  text: string; now: number; of: number; best?: true; mode?: StepMode;
  /** What is counted, one and many (`six`, `sixes`), for a line saying how many more: see `next-unlock.ts`. */
  unit?: readonly [string, string];
}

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
  /**
   * Given outright, ahead of their own targets: the portal's daily challenge
   * streak (`STREAK_REWARDS` in daily.ts), \`kit:electric\` and \`bat:reign\`.
   */
  granted?: readonly string[];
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
/** A figure as the game writes one: 1,000 and 10,000. */
const n = (figure: number) => figure.toLocaleString('en-IN');
const INNINGS = ['innings', 'innings'] as const, RUNS = ['run', 'runs'] as const, SIXES = ['six', 'sixes'] as const, WINS = ['win', 'wins'] as const;

export const done = (s: Step) => s.now >= s.of;
/** How far along a list is, all its lines together, nought to one. */
export const shareOf = (steps: readonly Step[]) => steps.length ? steps.reduce((a, s) => a + Math.min(1, s.now / s.of), 0) / steps.length : 1;

/** What a kit takes; null for the ones that come free (`FREE_OUTFITS`). */
export function outfitSteps(id: OutfitId, r: DressingRecord): Step[] | null {
  switch (id) {
    case 'home': case 'papaya': case 'diwali': case 'diwali-blue': case 'diwali-ivory': case 'diwali-green': case 'diwali-yellow': return null;
    case 'crimson': return [{ text: `Play ${n(T.crimson)} finished innings`, now: innings(r), of: T.crimson, unit: INNINGS }];
    case 'forest': {
      if (!ON_PORTAL) return MODES.map(m => ({ text: `Emerging Player in ${MODE_NAME[m]}`, now: measure(r, m), of: at('emerging', m), mode: STEP_MODE[m] }));
      // Any one mode will do on a portal, shown in the one nearest it.
      const m = [...MODES].sort((a, b) => measure(r, b) / at('emerging', b) - measure(r, a) / at('emerging', a))[0];
      return [{ text: `Emerging Player in ${MODE_NAME[m]}`, now: measure(r, m), of: at('emerging', m), mode: STEP_MODE[m] }];
    }
    case 'gold': return ON_PORTAL ? [{ text: `Make ${T.goldBest} in the Blast`, now: r.careers.classic.highest, of: T.goldBest, best: true, mode: 'blast', unit: RUNS }] : [
      { text: 'Win 10 Rival Matches', now: r.rivals.won, of: 10, mode: 'rivals' },
      { text: 'Beat 5 different players', now: r.rivals.beaten, of: 5, mode: 'rivals' },
    ];
    case 'violet': return [{ text: `Make ${T.violetBest} in a Test Marathon`, now: r.careers.marathon.highest, of: T.violetBest, best: true, mode: 'marathon', unit: RUNS }];
    case 'electric': if (r.granted?.includes('kit:electric')) return [{ text: 'A 3-day challenge streak', now: 1, of: 1 }];
      return [
      { text: `Make ${T.electricBest} in the Blast`, now: r.careers.classic.highest, of: T.electricBest, best: true, mode: 'blast', unit: RUNS },
      { text: `Score ${n(T.electricRuns)} runs in the Blast`, now: r.careers.classic.runs, of: T.electricRuns, mode: 'blast', unit: RUNS },
    ];
    case 'lagoon': return [{ text: `Play ${n(T.lagoon)} finished innings`, now: innings(r), of: T.lagoon, unit: INNINGS }];
  }
}

/** What a bat takes; null for the ones that come free (`FREE_BATS`). Boom takes its key in the room: see `WELCOME_BAT`. */
export function batSteps(id: BatId, r: DressingRecord): Step[] | null {
  const c = r.careers;
  switch (id) {
    case 'plain': case 'goldenarrow': case 'dhoom': case 'chainreaction': case 'angaar': case 'chakri': return null;
    case 'boom': return ON_PORTAL ? [{ text: 'Finish your first innings', now: innings(r), of: T.boom, unit: INNINGS }]
      : [{ text: 'Unlock it here, in the Dressing Room', now: r.welcomed ? 1 : 0, of: 1 }];
    case 'rage': return [{ text: `Hit ${n(T.rage)} career sixes`, now: sixes(r), of: T.rage, mode: 'blast', unit: SIXES }];
    case 'venom': return [{ text: `Score ${n(T.venom)} career runs`, now: runs(r), of: T.venom, mode: 'blast', unit: RUNS }];
    case 'lonewolf': return [{ text: T.lonewolf === 1 ? 'Win a Test Survival' : `Win ${n(T.lonewolf)} Test Survivals`, now: c.survive.wins, of: T.lonewolf, mode: 'survival', unit: WINS }];
    case 'meg': return ON_PORTAL ? [{ text: `Score ${n(T.meg)} career runs`, now: runs(r), of: T.meg, mode: 'blast', unit: RUNS }]
      : [{ text: 'Win 5 Rival Matches', now: r.rivals.won, of: 5, mode: 'rivals' }];
    case 'icecold': return [{ text: `Hit ${n(T.icecold)} career sixes`, now: sixes(r), of: T.icecold, mode: 'blast', unit: SIXES }];
    case 'roar': {
      // Any one mode will do, shown in the one nearest its Star.
      const m = [...MODES].sort((a, b) => measure(r, b) / at('star', b) - measure(r, a) / at('star', a))[0];
      return [{ text: `Reach Star in ${MODE_NAME[m]}`, now: measure(r, m), of: at('star', m), mode: STEP_MODE[m] }];
    }
    case 'reign': if (r.granted?.includes('bat:reign')) return [{ text: 'A 7-day challenge streak', now: 1, of: 1 }];
      return [{ text: `Score ${n(T.reign)} career runs`, now: runs(r), of: T.reign, mode: 'blast', unit: RUNS }];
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
        { text: `Reach ${ON_PORTAL ? 'Super Slogger' : 'Hitman'} in ${MODE_NAME[m]}`, now: measure(r, m), of: at('hitman', m), mode: STEP_MODE[m] },
        { text: 'Then a quarter more, since launch', now: since(r, m), of: Math.round(at('hitman', m) / 4), mode: STEP_MODE[m] },
      ];
    }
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
export const outfitOwned = (id: OutfitId, r: DressingRecord, now = Date.now()) => onShelf(id, now) && (outfitSteps(id, r) ?? []).every(done);
/** A bat is theirs while it is on the shelf (a limited one only till its time) and its steps are done. */
export const batOwned = (id: BatId, r: DressingRecord, now = Date.now()) => onShelf(id, now) && (batSteps(id, r) ?? []).every(done);
export const super10Owned = (id: Super10KitId, r: DressingRecord) => (super10Steps(id, r) ?? []).every(done);

/** Everything on the shelves this record has earned, the free ones included. */
export function earned(r: DressingRecord, now = Date.now()): { outfits: OutfitId[]; bats: BatId[]; super10: Super10KitId[] } {
  return {
    outfits: ALL_OUTFITS.filter(o => outfitOwned(o.id, r, now)).map(o => o.id), bats: ALL_BATS.filter(b => batOwned(b.id, r, now)).map(b => b.id),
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
