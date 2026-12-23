/**
 * The weekly board's podium (Figma "Weekly Leaderboard", P1, S1 to S5): the top
 * three as batters on plinths in their kits' colours, first in the pull, second
 * in the cover drive, third in his guard. The What's new story draws
 * its podium out of the same step, with pictures kept for it.
 *
 * On the board each batter is the game's own render (`recap-render.ts`) in the
 * kit and bat the player last batted in that week, cut out with the cream edge.
 * They are made once the board is up, one at a time, first place first, and
 * kept for the visit: the board is drawn again at every answer and every tab,
 * and a batter drawn once goes straight back up. Until his picture is made a
 * plinth stands with the name and face over it, and it stays that way where
 * the renderer cannot run.
 */
import { ALL_OUTFITS } from '../game/dressing';
import type { StillAsk, StillRenderer } from '../game/recap-render';
import type { WeekBoardRow } from '../game/week-view';
import { opens } from './Board';
import { dieCut } from './die-cut';
import { escape, kitMarkup } from './Leaderboard';
import { kitColour } from './WeekEnd';

const CROWN = new URL('../assets/entry/crown.svg', import.meta.url).href;
type Place = 1 | 2 | 3;
type Look = { kit: string; bat: string };

/**
 * How each stands, the owner's picks (23 December 2026). First is the pull's
 * version three on its way up into the wrap: 480 ms after the swipe, which is
 * 864 on the study's clock (`PULL_CLOCK`), the moment they stopped it at, from
 * the bowler's end. Second is cover drive version three just after the ball:
 * the long stride, the front elbow high, the blade hanging under the hands.
 */
export const PODIUM_POSES: Record<Place, StillAsk> = {
  1: { shot: 'PULL_V3', age: 480, az: 86, el: 7 },
  2: { shot: 'COVER', age: 225, az: 30, el: -8 },
  3: { shot: 'GUARD', az: 35, el: -6 },
};
/** What he is built in, for a week's record from before looks were kept. */
const BUILT_IN: Look = { kit: ALL_OUTFITS[0].id, bat: 'plain' };

export interface PodiumStep {
  place: Place;
  /** Markup, all of it: the name, the line under it, the face and the batter. */
  name: string; line: string; face: string; batter: string;
  crowned?: boolean;
  cls?: string; style?: string; attrs?: string;
}

export function podiumStep(s: PodiumStep): string {
  return `
          <div class="wst-step is-${s.place}${s.cls ? ` ${s.cls}` : ''}"${s.style ? ` style="${s.style}"` : ''}${s.attrs ?? ''}>
            <i class="wst-light"></i><b class="wst-plinth" aria-hidden="true">${s.place}</b>
            ${s.batter}
            <span class="wst-who">${s.crowned ? `<img class="wst-crown" src="${CROWN}" alt="">` : ''}${s.face}<span><b>${s.name}</b><small>${s.line}</small></span></span>
          </div>`;
}

/** Ink on a light plinth, cream on a dark one: OG Navy and British Racing Green swallow the ink. */
export function plinthInk(colour: string): string {
  const [r, g, b] = [1, 3, 5].map(at => parseInt(colour.slice(at, at + 2), 16));
  return r * .299 + g * .587 + b * .114 < 92 ? '#f5efe6' : '#14100ce0';
}

/** A figure's own name, by which its picture is kept and its plinths are found. */
const figureOf = (place: Place, look: Look) => `${place}|${look.kit}|${look.bat}`;
const drawn = new Map<string, string>();

const openStep = (place: Place, waiting: boolean) => podiumStep({
  place, cls: 'is-open', name: '', line: '', face: '', batter: waiting ? '' : '<span class="wst-spot" aria-hidden="true"></span>',
});

/** The podium in the board's own place, 2–1–3; a plinth grey with a dashed spot where nobody stands, and with none while the week is being asked for. */
export function weekPodiumMarkup(rows: readonly WeekBoardRow[], waiting: boolean): string {
  const steps = ([2, 1, 3] as const).map(place => {
    const row = rows[place - 1];
    if (!row) return openStep(place, waiting);
    const look = row.look ?? BUILT_IN, figure = figureOf(place, look), colour = kitColour(look.kit, '#2f5a88');
    const name = row.you ? 'YOU' : row.name.toUpperCase();
    const src = drawn.get(figure);
    return podiumStep({
      place, crowned: row.crowned, cls: row.you ? 'is-you' : '',
      style: `--k:${colour};--edge:color-mix(in srgb,${colour} 62%,#fff);--num-ink:${plinthInk(colour)};--fit:${Math.min(1, (place === 1 ? 11 : 9) / name.length).toFixed(2)}`,
      attrs: `${row.you ? ' aria-current="true"' : ''}${opens({ place, name: row.name, avatar: row.avatar, sub: '', score: '', you: row.you, handle: row.handle })}`,
      name: escape(name), line: `${row.points} PTS`,
      face: `<span class="wst-face">${kitMarkup(row.avatar, row.name)}</span>`,
      batter: `<span class="wst-figure" data-figure="${escape(figure)}">${src ? pictureOf(src) : ''}</span>`,
    });
  });
  return `<div class="lb-podium is-lineup"><div class="wst-podium">${steps.join('')}</div></div>`;
}

const pictureOf = (src: string, landing = false) => `<img class="wst-batter${landing ? ' is-landing' : ''}" src="${src}" alt="" draggable="false">`;

/** Stands a picture on every plinth waiting for it, whichever drawing of the board it is on now. */
function stand(figure: string, src: string) {
  for (const spot of document.querySelectorAll<HTMLElement>('.wst-figure[data-figure]')) {
    if (spot.dataset.figure === figure && !spot.firstElementChild) spot.innerHTML = pictureOf(src, true);
  }
}

const wanted: string[] = [];
let drawing = false;

/** Makes the pictures the board on screen still wants, first place first; called after every drawing of it. */
export async function drawPodium(root: ParentNode, renderer?: () => Promise<StillRenderer>): Promise<void> {
  wanted.length = 0;
  for (const spot of root.querySelectorAll<HTMLElement>('.wst-figure[data-figure]')) {
    if (!spot.firstElementChild) wanted.push(spot.dataset.figure!);
  }
  wanted.sort();
  if (drawing || !wanted.length) return;
  drawing = true;
  let stills: StillRenderer | null = null;
  try {
    stills = await (renderer ?? (async () => (await import('../game/recap-render')).createStillRenderer()))();
    // The board drawn again, or put away, while one is made changes what is wanted next.
    for (let figure = wanted.shift(); figure; figure = wanted.shift()) {
      if (!document.querySelector('.wst-figure')) break;
      const [place, kit, bat] = figure.split('|');
      const still = await stills.render({ ...PODIUM_POSES[Number(place) as Place], kit, bat, finish: 'studio', width: 800, height: 1200, margin: 4, dist: .8 });
      const cut = dieCut(still, Math.round(still.height * .012));
      const blob = await new Promise<Blob | null>(done => cut.toBlob(done));
      if (!blob) continue;
      const src = URL.createObjectURL(blob);
      drawn.set(figure, src);
      stand(figure, src);
    }
  } catch (error) {
    console.error('A batter on the weekly podium could not be drawn.', error);
  } finally {
    stills?.dispose();
    drawing = false;
  }
}
