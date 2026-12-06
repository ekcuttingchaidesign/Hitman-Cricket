import { ALL_BATS, ALL_OUTFITS, batSteps, done, outfitSteps, shareOf, type BatId, type DressingRecord, type OutfitId, type Step } from './dressing.js';
import { onShelf } from './dressing-ids.js';

/**
 * The portal build's end card says what the next unlock takes (Figma "For game
 * portals", v13 · Unlocks, the Next unlock card): one locked item, the one
 * nearest to done by share of its target, not the next on the ladder; ties go
 * to the one earlier on it. Its bar runs from where the career stood before
 * the innings to where it stands now, the part this innings added lit.
 *
 * Ready instead, when something was unlocked this innings and is not being
 * worn: its moment was put off with LATER, and a tap on the card wears it
 * (equips it, for a bat).
 */
export type ShelfKey = `kit:${OutfitId}` | `bat:${BatId}`;

/** The portal's ladder, in the order a new player meets it: the tie-break. */
export const LADDER: readonly ShelfKey[] = [
  'bat:boom', 'kit:crimson', 'bat:venom', 'bat:rage', 'kit:gold', 'bat:lonewolf', 'bat:meg', 'kit:forest', 'bat:icecold',
  'kit:violet', 'bat:roar', 'kit:electric', 'bat:reign', 'kit:lagoon', 'bat:savage', 'bat:inferno', 'bat:hitman',
];

export type NextState = 'progress' | 'almost' | 'ready';

export interface NextUnlock {
  shelf: 'kit' | 'bat';
  id: OutfitId | BatId;
  name: string;
  /** The item's own light, for its tile. */
  glow: string;
  state: NextState;
  /** What it takes: the first line of its list not yet done. */
  goal: string;
  /** How far there is to go, in words: 6 more sixes, 4 runs short!, Yours now. */
  toGo: string;
  /** The bar, nought to one: where the innings found it and where it left it. */
  from: number;
  to: number;
  /** Under the bar on the left: +11 this innings, Best 46 · this innings, or nothing. */
  gain: string;
  /** Under the bar on the right: 19 / 25. */
  count: string;
}

/** Within this share of a target, or a single one short, it is almost there. */
export const ALMOST = 0.15;

const stepsOf = (key: ShelfKey, r: DressingRecord): Step[] | null => {
  const [shelf, id] = key.split(':') as ['kit' | 'bat', string];
  return shelf === 'kit' ? outfitSteps(id as OutfitId, r) : batSteps(id as BatId, r);
};
const owned = (key: ShelfKey, r: DressingRecord, now: number) => onShelf(key.slice(4) as OutfitId | BatId, now) && (stepsOf(key, r) ?? []).every(done);
const itemOf = (key: ShelfKey) => key.startsWith('kit:') ? ALL_OUTFITS.find(o => `kit:${o.id}` === key)! : ALL_BATS.find(b => `bat:${b.id}` === key)!;
const share = (now: number, of: number) => Math.max(0, Math.min(1, of ? now / of : 1));
const plural = (count: number, unit: readonly [string, string]) => `${count.toLocaleString('en-IN')} ${count === 1 ? unit[0] : unit[1]}`;

/**
 * The card's figures for the item it shows, given the record before and after
 * the innings and what the batter wears now. Null once the ladder is done.
 */
export function nextUnlock(before: DressingRecord, after: DressingRecord, wearing: { outfit: string; bat: string }, now = Date.now()): NextUnlock | null {
  const base = (key: ShelfKey) => {
    const item = itemOf(key);
    return { shelf: key.startsWith('kit:') ? 'kit' as const : 'bat' as const, id: item.id, name: item.name, glow: item.glow };
  };
  // Unlocked this innings and not put on: its moment was put off.
  const fresh = LADDER.find(key => owned(key, after, now) && !owned(key, before, now) && key.slice(4) !== (key.startsWith('kit:') ? wearing.outfit : wearing.bat));
  if (fresh) {
    const steps = stepsOf(fresh, after) ?? [], last = steps[steps.length - 1];
    return { ...base(fresh), state: 'ready', goal: last?.text ?? '', toGo: 'Yours now', from: 0, to: 1, gain: fresh.startsWith('bat:') ? 'Unlocked: tap to equip it' : 'Unlocked: tap to wear it', count: last ? `${last.of.toLocaleString('en-IN')} / ${last.of.toLocaleString('en-IN')}` : '' };
  }
  const open = LADDER.filter(key => stepsOf(key, after) && !owned(key, after, now));
  if (!open.length) return null;
  const pick = [...open].sort((a, b) => shareOf(stepsOf(b, after)!) - shareOf(stepsOf(a, after)!) || LADDER.indexOf(a) - LADDER.indexOf(b))[0];
  const steps = stepsOf(pick, after)!, at = steps.findIndex(step => !done(step)), step = steps[at];
  const was = stepsOf(pick, before)?.[at]?.now ?? step.now;
  const left = Math.max(0, step.of - step.now);
  const almost = left <= Math.max(1, step.of * ALMOST);
  const unit = step.unit;
  const toGo = step.best
    ? (step.now > 0 && unit ? `${plural(left, unit)} short` : step.text)
    : unit ? `${plural(left, unit).replace(/^(\S+) /, '$1 more ')}` : `${left.toLocaleString('en-IN')} to go`;
  const gained = step.now - was;
  const gain = step.best ? (gained > 0 ? `Best ${step.now} · this innings` : step.now > 0 ? `Best ${step.now}` : '')
    : gained > 0 ? `+${gained.toLocaleString('en-IN')} this innings` : '';
  return {
    ...base(pick), state: almost ? 'almost' : 'progress', goal: step.text, toGo: almost && step.now > 0 ? `${toGo}!` : toGo,
    from: share(Math.min(was, step.now), step.of), to: share(step.now, step.of), gain,
    count: `${step.now.toLocaleString('en-IN')} / ${step.of.toLocaleString('en-IN')}`,
  };
}
