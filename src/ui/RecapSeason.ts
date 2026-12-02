import { ALL_BATS, ALL_OUTFITS } from '../game/dressing';
import { SUPER10_KITS } from '../game/super10-kits';
import { recapPosters, type Poster, type RecapInput } from '../game/recap-view';

/**
 * The catalogue the posters name kits and bats from, and the one way a season
 * is turned into posters: the game's own year (`openRecapDoor` in `Game.ts`)
 * and the preview's made-up ones (`RecapPreview.ts`) both come through here.
 */
export const KIT_NAMES = Object.fromEntries([...ALL_OUTFITS.map(o => [o.id, o.name]), ...SUPER10_KITS.map(k => [k.id, k.name])]);
export const BAT_NAMES = Object.fromEntries(ALL_BATS.map(b => [b.id, b.name]));
export const KIT_COLOURS = Object.fromEntries([
  ...ALL_OUTFITS.map(o => [o.id, { shirt: o.shirt, trim: o.trim, pads: o.pads }]),
  ...SUPER10_KITS.map(k => [k.id, { shirt: k.shirt, trim: k.trim, pads: k.trousers }]),
]);

export type Season = Omit<RecapInput, 'kitNames' | 'batNames' | 'kitColours'>;

export function seasonPosters(season: Season): Poster[] {
  return recapPosters({ ...season, kitNames: KIT_NAMES, batNames: BAT_NAMES, kitColours: KIT_COLOURS });
}

/** A number fixed for a player, from their id: which of a screen's kits their batter is drawn in. */
export function seedOf(id: string): number {
  let h = 0;
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h % 9973;
}
