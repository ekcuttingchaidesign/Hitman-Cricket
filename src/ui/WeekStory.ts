/**
 * The Weekly Slogger's What's new, three cards (Figma "Weekly Leaderboard",
 * section Z, node `1436:6869`; `WEEKLY_STORIES` in `src/game/whats-new.ts`).
 *
 * The chrome, the words and the fitting are Super Knockout's story's
 * (`KnockoutStory.ts`), which draws these the same way; what is here is each
 * card's picture:
 *
 * - `race`: three batters on their plinths in their kits, the week's seven
 *   days under them, Monday lit and the crown over Sunday. The third is the
 *   player, with their own face.
 * - `points`: the batting screen itself, a picture of the game with its own
 *   scoreboard and the weekly chip over it. He hits four straight sixes, a
 *   film cut from the game (`scripts/weekly-story-shots.mjs`), the runs climb
 *   the Blast's table a band at a time, and what the innings is now worth
 *   flies off the bat into the chip, which pops as it does in play.
 * - `win`: the winner's banner, in the winner's kit, over the lockup.
 *
 * The three batters are the game's own renders, cut out with the cream edge,
 * kept as pictures: a card at PLAY has no time to build a renderer. The bands
 * are read off `POINTS_TABLES`, so the card can never teach another table.
 * Moves are CSS; the score and the chip are timers handed back to be let go.
 * Under reduced motion each card stands as drawn.
 */
import { avatarSrc } from '../config/board';
import { readPlayer } from '../game/player';
import { POINTS_TABLES } from '../game/week-race';
import { chipPop } from '../game/week-view';
import type { WeekScene } from '../game/whats-new';
import { icon } from './Kit';
import { weekChipMarkup, weekPopMarkup } from './WeekBoard';

const pic = (file: string) => new URL(`../assets/week/${file}`, import.meta.url).href;
const BATTERS = [1, 2, 3].map(n => new URL(`../assets/week/story-batter-${n}.webp`, import.meta.url).href);
const GROUND = pic('story-ground.webp');
const SWING_STRIP = pic('story-swing.webp');
const CROWN = new URL('../assets/entry/crown.svg', import.meta.url).href;
const ART = new URL('../assets/board/art-blast.webp', import.meta.url).href;

/** The cards' pictures fetched while the cover is up, so a card opens on its batters and not on empty plinths. */
export function warmWeekStory() {
  for (const src of [...BATTERS, GROUND, SWING_STRIP]) new Image().src = src;
}

/** Where the film stands on the ground's picture, in its 402 by 874, as `weekly-story-shots.mjs` prints it. */
export const SWING = { x: 0, y: 363, w: 288, h: 224, frames: 16 } as const;
/** The four hits: when the first begins, how long each is, how far into it the bat meets the ball, and the figure's flight to the chip. */
export const HITS = { from: 500, every: 900, meets: 380, flight: 560 } as const;

/** The Blast's first bands as an innings climbs them: 40 runs for 10, up to a hundred for 55. */
export function climb(): { runs: number; points: number }[] {
  return [...POINTS_TABLES.classic].reverse().slice(0, 4).map(([runs, points]) => ({ runs, points }));
}
/** The scoreboard before the first hit and then at each: an innings gone by fast. */
export const BATTED: readonly { runs: number; wickets: number; overs: string }[] = [
  { runs: 34, wickets: 0, overs: '1.0' },
  ...climb().map(({ runs }, i) => ({ runs, wickets: [0, 1, 1, 2][i], overs: ['1.1', '1.5', '2.3', '3.0'][i] })),
];

type Scene = { stage: string; mid: string };
const crown = (cls: string) => `<img class="${cls}" src="${CROWN}" alt="">`;
const PAUSE = '<svg class="k-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6v12M15 6v12" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>';
const grain = '<span class="wst-grain"></span>';

function raceScene(): Scene {
  const you = readPlayer()?.avatar ?? 1;
  const step = (place: 1 | 2 | 3, name: string, points: number, face: number, extra = '', more = '') => `
          <div class="wst-step is-${place}">
            <i class="wst-light"></i><b class="wst-plinth">${place}</b>
            <img class="wst-batter" src="${BATTERS[place - 1]}" alt="" decoding="async" draggable="false">
            <span class="wst-who">${extra}<img class="wst-face" src="${avatarSrc(face)}" alt="" decoding="async"><span><b>${name}</b><small>${points} PTS${more}</small></span></span>
          </div>`;
  return {
    stage: `<span class="wst-art" style="--art:url('${ART}')"></span>${grain}`,
    mid: `
        <div class="wst-podium">${step(2, 'KABIR', 265, 2, crown('wst-crown'))}${step(3, 'YOU', 251, you)}${step(1, 'RIYA', 414, 0, '', '<em>BATTING</em>')}
        </div>
        <ol class="wst-days">${[...'MTWTFSS'].map((day, i) => `<li style="--i:${i}"${i === 0 ? ' class="is-on"' : i === 6 ? ' class="is-last"' : ''}>${i === 6 ? crown('wst-crown') : ''}${day}</li>`).join('')}</ol>`,
  };
}

function pointsScene(): Scene {
  const steps = climb(), end = steps[steps.length - 1], at = BATTED[BATTED.length - 1];
  const modes = [['blast', 'THE BLAST'], ['marathon', 'TEST MARATHON'], ['super10', 'SUPER10']];
  return {
    stage: `
        <div class="wst-phone"><div class="wst-screen">
          <div class="wst-ground"><img src="${GROUND}" alt="" decoding="async" draggable="false">
            <span class="wst-film" style="--fx:${SWING.x};--fy:${SWING.y};--fw:${SWING.w};--fh:${SWING.h};--frames:${SWING.frames}"><img src="${SWING_STRIP}" alt="" decoding="async" draggable="false"></span></div>
          <div class="wst-score">
            <div class="score-bug">
              <div class="scoreboard">
                <span class="bug-total"><span data-runs>${end.runs}</span><span class="bug-slash">/</span><span class="bug-wkts" data-wickets>${at.wickets}</span></span>
                <span class="bug-cell"><b data-overs>${at.overs}</b><i>OVERS</i></span>
                <span class="bug-cell"><b class="bug-last boundary-color">6</b><i>LAST</i></span>
              </div>
              <div class="meters"><div class="confidence"><span class="confidence-inner"><span class="confidence-label">CONFIDENCE</span><span class="confidence-track"><i style="width:58%"></i></span></span></div></div>
            </div>
            <div class="wst-chip-row"><span class="wst-chip" data-chip>${weekPopMarkup(chipPop(steps[steps.length - 2].points, end.points))}</span><span class="wst-tag">YOUR POINTS, LIVE</span></div>
          </div>
          <span class="wst-keys"><i>${icon('volume')}</i><i>${icon('trophy')}</i><i>${PAUSE}</i></span>
        </div></div>
        <div class="wst-nums">${steps.map((one, i) => `<b style="--i:${i}">${one.points}</b>`).join('')}</div>
        ${grain}`,
    mid: `
        <div class="wst-modes"><i>COUNTS IN</i><ul>${modes.map(([tone, name], i) => `<li class="is-${tone}" style="--i:${i}">${name}</li>`).join('')}</ul></div>`,
  };
}

function winScene(): Scene {
  return {
    stage: `
        <span class="wst-banner is-left"></span><span class="wst-banner is-right"></span>
        <span class="wst-banner is-main"><svg class="wst-chevrons" viewBox="0 0 300 700" aria-hidden="true">${[5, 145, 285, 425, 565, 705].map(y => `<path d="M10 ${y} 150 ${y - 100} 290 ${y}"/>`).join('')}</svg></span>
        <img class="wst-winner" src="${BATTERS[0]}" alt="" decoding="async" draggable="false">
        <span class="wst-scrim"></span>${grain}`,
    mid: `
        <div class="wst-lockup"><span class="wst-lockup-face">${crown('wst-crown')}<img class="wst-face" src="${avatarSrc(0)}" alt="" decoding="async"></span><span><b>SLOGGER OF THE WEEK</b><small>RIYA · 454 PTS · 3RD CROWN</small></span></div>`,
  };
}

export const WEEK_SCENES: Record<WeekScene, () => Scene> = { race: raceScene, points: pointsScene, win: winScene };

/**
 * The points card's score and chip, kept to the film's clock: put back to
 * before the first hit, then a band up as the bat meets each ball and the
 * chip's own pop as the figure reaches it.
 */
export function playWeekScene(sheet: HTMLElement, scene: WeekScene, after: (ms: number, run: () => void) => void) {
  if (scene !== 'points') return;
  const put = (what: string, to: string | number) => { const box = sheet.querySelector(`[data-${what}]`); if (box) box.textContent = String(to); };
  const chip = sheet.querySelector<HTMLElement>('[data-chip]');
  const steps = climb();
  const board = (one: typeof BATTED[number]) => { put('runs', one.runs); put('wickets', one.wickets); put('overs', one.overs); };
  board(BATTED[0]);
  if (chip) chip.innerHTML = weekChipMarkup({ lead: '', rest: `${steps[0].runs} runs = your first points`, tone: 'live', points: 0, counts: true });
  steps.forEach((one, i) => {
    const met = HITS.from + i * HITS.every + HITS.meets;
    after(met, () => board(BATTED[i + 1]));
    after(met + HITS.flight, () => { if (chip) chip.innerHTML = weekPopMarkup(chipPop(steps[i - 1]?.points ?? 0, one.points)); });
  });
}
