/**
 * The week's end (Figma "Weekly Leaderboard", the chosen set P2 to P6, its
 * motion U1 to U3): the first visit of a new week shows one screen, by where
 * the player finished the week before. The Slogger of the Week gets the
 * winner's banner in the top three's kits; second and third their place as a
 * monument in their own kit's colour; everybody else the view the game always
 * gives them, their batter from behind at the crease with the podium at the
 * far end. What each says is `weekEndView` (`week-view.ts`); this is the
 * markup, the batters and the keys.
 *
 * The batters are the game's own, rendered as stills (`recap-render.ts`) in
 * the kit and bat each last batted in that week, where the store kept one, and
 * cut out with the cream edge; a face stands in until a still is drawn, and
 * for anybody the store has no kit for. Every move is CSS on one clock from
 * when the screen went up: a tap puts it at its last frame, and under reduced
 * motion that frame is all there is.
 */

import { avatarSrc } from '../config/board';
import { ALL_OUTFITS } from '../game/dressing';
import { SUPER10_KITS } from '../game/super10-kits';
import type { StillAsk, StillRenderer } from '../game/recap-render';
import type { WeekEndBatter, WeekEndView } from '../game/week-view';
import { dieCut } from './die-cut';
import { escape } from './Leaderboard';

const art = (file: string) => new URL(`../assets/entry/${file}`, import.meta.url).href;
const CROWN = art('crown.svg');
/** The plinths' own colours, where a batter's kit is not known: first red, second gold, third blue. */
const PLACE_COLOURS = ['#e8394a', '#f5b83d', '#2f6fe0'];

/** A kit's shirt colour, the colour its owner's banner, monument or column is drawn in. */
export function kitColour(kit: string | null | undefined, fallback: string): string {
  if (!kit) return fallback;
  return ALL_OUTFITS.find(one => one.id === kit)?.shirt ?? SUPER10_KITS.find(one => one.id === kit)?.shirt ?? fallback;
}

/** How each figure stands: the winner with the bat raised, second in his guard side on, third looking up at the sky, you from behind at the crease. */
const POSES: Record<'winner' | 'second' | 'third' | 'podium' | 'crease', StillAsk> = {
  winner: { shot: 'celebrate:aloft', age: 1800, az: 20, el: -12 },
  second: { shot: 'GUARD', az: 55, el: -6 },
  third: { shot: 'after:sky', age: 900, az: 40, el: -10 },
  podium: { shot: 'GUARD', az: 25, el: -6 },
  crease: { shot: 'GUARD', az: 180, el: 4 },
};

interface Figure { batter: WeekEndBatter; pose: keyof typeof POSES; size: 'big' | 'small' }

const face = (b: WeekEndBatter) => `<img class="wo-face" src="${avatarSrc(b.avatar)}" alt="">`;
const fig = (i: number, f: Figure) => `<span class="wo-fig is-${f.size}" data-fig="${i}">${face(f.batter)}</span>`;
const crown = (cls = 'wo-crown') => `<img class="${cls}" src="${CROWN}" alt="">`;

function sloggerCard(view: WeekEndView): string {
  if (!view.slogger) return `<div class="wo-slogger is-none"><b>${escape(view.noCrown ?? 'NO CROWN THIS WEEK')}</b><button id="week-over-see" type="button">See the week</button></div>`;
  return `<div class="wo-slogger">
      <span class="wo-slogger-face"><img src="${avatarSrc(view.slogger.avatar)}" alt="">${crown('wo-slogger-crown')}</span>
      <span class="wo-slogger-say"><small>SLOGGER OF THE WEEK</small><b>${escape(view.slogger.name)} · ${view.slogger.points} pts</b></span>
      <button id="week-over-see" type="button">See the week</button>
    </div>`;
}

const playKeys = `<div class="wo-keys"><button id="week-over-play" class="k-cta k-cta--primary is-wide" type="button"><span class="k-cta-face"><span>PLAY THIS WEEK</span></span></button></div>`;

/** The screen's markup and the figures to render into it, in the order they are wanted. */
export function weekEndMarkup(view: WeekEndView): { html: string; figures: Figure[] } {
  if (view.kind === 'winner') {
    const [a, b] = view.sides;
    const main = kitColour(view.you.look?.kit, PLACE_COLOURS[0]);
    const sliver = (one: WeekEndBatter | undefined, side: string, i: number) => one
      ? `<span class="wo-sliver is-${side}" style="--k:${kitColour(one.look?.kit, PLACE_COLOURS[i])}"><b>${one.place}</b><small>${escape(one.name.toUpperCase())}<br>${one.points}</small></span>`
      : `<span class="wo-sliver is-${side}" style="--k:${PLACE_COLOURS[i]}"></span>`;
    const figures: Figure[] = [{ batter: view.you, pose: 'winner', size: 'big' }];
    return {
      figures,
      html: `<div class="wo is-winner" style="--k:${main}">
        <div class="wo-banners" aria-hidden="true">${sliver(a, 'left', 1)}<span class="wo-main"><i class="wo-chevrons"></i></span>${sliver(b, 'right', 2)}</div>
        <span class="wo-label">${escape(view.label)}</span>
        <div class="wo-stage">${fig(0, figures[0])}</div>
        <div class="wo-foot">
          <span class="wo-stat"><i>${escape(view.figure + view.suffix)}</i>${escape(view.stat ?? '')}</span>
          <b class="wo-name" data-fit>${escape(view.you.name.toUpperCase())}</b>
          <span class="wo-title">${crown()}SLOGGER OF THE WEEK</span>
        </div>
        <div class="wo-keys is-pair">
          <button id="week-over-share" class="wo-share" type="button">SHARE</button>
          <button id="week-over-go" class="wo-continue" type="button">CONTINUE</button>
        </div>
      </div>`,
    };
  }
  const head = `<div class="wo-head"><small>${escape(view.over)}</small><b>YOU FINISHED</b></div>`;
  if (view.kind === 'podium') {
    const k = kitColour(view.you.look?.kit, PLACE_COLOURS[view.place - 1] ?? PLACE_COLOURS[0]);
    const figures: Figure[] = [{ batter: view.you, pose: view.place === 3 ? 'third' : 'second', size: 'big' }];
    return {
      figures,
      html: `<div class="wo is-podium" style="--k:${k}">
        <i class="wo-beam" aria-hidden="true"></i><i class="wo-sparks" aria-hidden="true"></i>
        ${head}
        <div class="wo-monument">
          <span class="wo-numeral" data-figure="${escape(view.figure)}" aria-hidden="true">${escape(view.figure)}</span>
          <span class="wo-suffix">${escape(view.suffix)}</span>
          ${fig(0, figures[0])}
        </div>
        <p class="wo-line">${escape(view.line)}</p>
        ${sloggerCard(view)}
        <p class="wo-new">${escape(view.newWeek)}</p>
        ${playKeys}
      </div>`,
    };
  }
  const k = kitColour(view.you.look?.kit, '#4d8bff');
  const order = [1, 0, 2];
  const figures: Figure[] = order.map(i => view.podium[i]).filter(Boolean).map(b => ({ batter: b, pose: b.crowned ? 'winner' : 'podium', size: 'small' }));
  figures.push({ batter: view.you, pose: 'crease', size: 'big' });
  const columns = order.map(i => view.podium[i]).filter(Boolean).map((b, n) => `<span class="wo-col is-${b.place}" style="--k:${kitColour(b.look?.kit, PLACE_COLOURS[b.place - 1])}">
      <small>${b.crowned ? crown('wo-col-crown') : ''}${escape(b.name.toUpperCase())} · ${b.points}</small>${fig(n, figures[n])}<b>${b.place}</b></span>`).join('');
  return {
    figures,
    html: `<div class="wo is-field" style="--k:${k}">
      ${head}
      <span class="wo-big">${escape(view.figure)}<small>${escape(view.suffix)}</small></span>
      <p class="wo-line">${escape(view.line)}</p>
      <div class="wo-podium">${columns}</div>
      ${view.pill ? `<span class="wo-pill">${escape(view.pill)}</span>` : ''}
      <div class="wo-pitch">${fig(figures.length - 1, figures[figures.length - 1])}<span class="wo-you"><b>YOU</b><small>${view.you.points} PTS</small></span></div>
      <p class="wo-new">${escape(view.newWeek)}</p>
      ${playKeys}
    </div>`,
  };
}

export interface WeekEndHandlers {
  play: () => void;
  close: () => void;
  see: () => void;
  share: () => void;
  /** Builds the still renderer when the first figure is wanted; the checks hand in none to skip the 3D. */
  renderer?: (() => Promise<StillRenderer>) | null;
}

/** Puts the screen up over everything; hands back what takes it down. */
export function showWeekEnd(host: HTMLElement, view: WeekEndView, on: WeekEndHandlers): () => void {
  const { html, figures } = weekEndMarkup(view);
  const layer = document.createElement('div');
  layer.id = 'week-over';
  layer.className = 'wo-layer';
  layer.setAttribute('role', 'dialog');
  layer.setAttribute('aria-modal', 'true');
  layer.setAttribute('aria-label', view.kind === 'winner' ? 'Slogger of the Week' : `You finished ${view.figure}${view.suffix.toLowerCase()}`);
  layer.innerHTML = html;
  host.appendChild(layer);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) layer.classList.add('is-done');
  fitName(layer);
  let closed = false;
  const close = () => {
    if (closed) return;
    closed = true;
    removeEventListener('keydown', key);
    layer.classList.add('is-leaving');
    setTimeout(() => layer.remove(), 220);
    stills?.dispose();
  };
  const key = (event: KeyboardEvent) => {
    if (event.key === 'Escape') { close(); on.close(); }
    else if (!layer.classList.contains('is-done')) layer.classList.add('is-done');
  };
  addEventListener('keydown', key);
  // A tap before the keys have landed puts the screen at its last frame; a tap on a key does what it says.
  layer.addEventListener('click', event => {
    const target = (event.target as HTMLElement).closest('button');
    if (!target) { layer.classList.add('is-done'); return; }
    if (target.id === 'week-over-play') { close(); on.play(); }
    else if (target.id === 'week-over-go') { close(); on.close(); }
    else if (target.id === 'week-over-see') { close(); on.see(); }
    else if (target.id === 'week-over-share') on.share();
  });

  let stills: StillRenderer | null = null;
  void (async () => {
    if (on.renderer === null) return;
    try {
      for (const [i, one] of figures.entries()) {
        if (closed || !one.batter.look) continue;
        stills ??= await (on.renderer ?? (async () => (await import('../game/recap-render')).createStillRenderer()))();
        if (closed) break;
        const big = one.size === 'big';
        const still = await stills.render({
          ...POSES[one.pose], kit: one.batter.look.kit, bat: one.batter.look.bat, finish: 'studio',
          width: big ? 560 : 300, height: big ? 840 : 450, margin: 4, dist: .8,
        });
        const box = layer.querySelector<HTMLElement>(`[data-fig="${i}"]`);
        if (!box || closed) continue;
        box.replaceChildren(dieCut(still, Math.max(4, Math.round(still.height * .009))));
        box.classList.add('is-drawn');
      }
    } catch (error) {
      console.error('A batter on the week’s end could not be drawn.', error);
    } finally {
      stills?.dispose();
      stills = null;
    }
  })();
  return close;
}

/** A long name is fitted to the width before it is slammed (U1). */
function fitName(layer: HTMLElement) {
  const name = layer.querySelector<HTMLElement>('[data-fit]');
  if (!name) return;
  const letters = name.textContent?.length ?? 1;
  name.style.setProperty('--fit', String(Math.min(1, 7 / Math.max(4, letters))));
}
