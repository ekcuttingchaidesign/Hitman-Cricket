import { escape } from './Leaderboard';
import type { NextUnlock } from '../game/next-unlock';

/**
 * The Next unlock card on a portal's end card, and the teaser under an
 * unlock's keys (Figma "For game portals", v13 · Unlocks: the card's three
 * states, U1, U2, P3, P4). The pictures are the shelf's own, taken off the
 * models once and kept as files, so the end card draws no 3D for them.
 */
const PICTURES = import.meta.glob('../assets/portal/unlocks/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
export const pictureOf = (shelf: 'kit' | 'bat', id: string) => PICTURES[`../assets/portal/unlocks/${shelf}-${id}.webp`] ?? '';

const EYEBROW = { progress: 'Next unlock', almost: 'Almost there', ready: 'Unlocked this innings' } as const;
const pct = (share: number) => `${Math.round(share * 1000) / 10}%`;

export function nextUnlockMarkup(u: NextUnlock): string {
  const picture = pictureOf(u.shelf, u.id);
  return `<button type="button" class="nu-card is-${u.state}" id="next-unlock" data-shelf="${u.shelf}" data-id="${escape(u.id)}" style="--glow:${u.glow};--from:${pct(u.from)};--to:${pct(u.to)}"`
    + ` aria-label="${escape(`${EYEBROW[u.state]}: ${u.name}. ${u.goal}. ${u.toGo}`)}">`
    + `<span class="nu-eye">${EYEBROW[u.state]}</span><span class="nu-kind">${u.shelf === 'kit' ? 'KIT' : 'BAT'}</span>`
    + `<span class="nu-tile">${picture ? `<img src="${picture}" alt="">` : ''}</span>`
    + `<span class="nu-words"><b class="nu-name">${escape(u.name)}</b><span class="nu-goal">${escape(u.goal)}</span><span class="nu-togo">${escape(u.toGo)}</span></span>`
    + `<span class="nu-bar" aria-hidden="true"><i class="nu-was"></i><i class="nu-now"></i></span>`
    + `<span class="nu-gain">${escape(u.gain)}</span><span class="nu-count">${escape(u.count)}</span>`
    + `</button>`;
}

/** What comes after this unlock, under its keys: NEXT · CRIMSON KIT, 1 more innings. */
export function unlockTeaserMarkup(u: NextUnlock): string {
  const picture = pictureOf(u.shelf, u.id);
  return `<div class="nu-tease" style="--glow:${u.glow};--to:${pct(u.to)}">`
    + `<span class="nu-tile">${picture ? `<img src="${picture}" alt="">` : ''}</span>`
    + `<span class="nu-tease-words"><span class="nu-eye">Next · ${escape(u.name)} ${u.shelf}</span><b>${escape(u.toGo)}</b></span>`
    + `<span class="nu-count">${escape(u.count)}</span><span class="nu-bar" aria-hidden="true"><i class="nu-now"></i></span></div>`;
}
