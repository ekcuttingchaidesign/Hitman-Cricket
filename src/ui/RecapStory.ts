/**
 * The year recap's two ways in, the pink sunset (Figma Year Recap page,
 * "Getting in": S1 for the story, T1 for the tile; `recap-door.ts` for when).
 *
 * - The What's new card (`Story.sunset`): a batsman in silhouette at the top
 *   of a six against a marigold sun setting into the crease, on a pink sky,
 *   देखो वो आ गया! over him, and YOUR HITMAN RECAP IS HERE. printed on two
 *   plates under it, as the posters' figures are. It holds, OPEN MY RECAP over
 *   LATER.
 * - The card on Choose a mode, under the rail above Super Knockout's
 *   (`#modes-recap`), the same sky, sun and batsman, wide.
 * - For a player under the line (`RECAP_LINE` in `recap-door.ts`), a new one
 *   included, the card's other state, YOUR FIRST RECAP COMES IN ’27 with a
 *   PLAY key (`#modes-recap-play`), and a screen of its own behind it
 *   (`recapEarlyMarkup`, Figma "Not enough season yet", L2 and L3): the sun
 *   lower, one line saying their recap is next year's, and a key to play. No
 *   target: nothing on either says how far they are from one.
 *
 * Nothing of the player's recap is on either: the batter is the game's own
 * lofted six (`LOFTED` at 560 ms from 40 degrees round and 12 below, rendered
 * by `recap-stills` and kept as a mask, `assets/recap/batter-six.png`), drawn
 * in ink with a cream edge where the light catches him. Every move is CSS
 * (`recap-door.css`), and still under reduced motion.
 */
import '../recap-door.css';
import { escape } from './Leaderboard';
import type { Story } from '../game/whats-new';
import { NEXT_SEASON } from '../game/recap-door';

/** The batsman's shape: a mask, so one picture is both the ink and the cream edge. */
export const BATTER_SIX = new URL('../assets/recap/batter-six.png', import.meta.url).href;
const X_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';

/** The stumps on an empty crease, waiting for a new player: ink with the batter's cream edge. */
const STUMPS = (() => {
  const set = (fill: string, dx: number, dy: number) => [0, 23, 46].map(x => `<rect x="${7 + x + dx}" y="${22 + dy}" width="10" height="118" rx="2" fill="${fill}"/>`).join('')
    + `<rect x="${7 + dx}" y="${14 + dy}" width="32" height="6" rx="3" fill="${fill}"/><rect x="${31 + dx}" y="${14 + dy}" width="32" height="6" rx="3" fill="${fill}"/>`;
  return `<svg class="rd-stumps" viewBox="0 0 70 140" aria-hidden="true">${set('#f2e8d5', 4, -3)}${set('#0b0b0f', 0, 0)}</svg>`;
})();

const sky = (cls: string, hindi = '', stumps = false) => `
      <div class="${cls}" style="--batter:url('${BATTER_SIX}')" aria-hidden="true">
        <div class="rd-scene"><i class="rd-sun"></i>${stumps ? STUMPS : '<i class="rd-batter is-edge"></i><i class="rd-batter"></i>'}${hindi}</div>
        <i class="rd-ground"></i>
        <i class="rd-grain"></i>
      </div>`;

export interface RecapStoryView {
  story: Story;
  /** The segmented bar across the top, drawn by the stories' own screen. */
  bars: string;
  where: 'intro' | 'board';
  /** What the way in says. */
  opens: string;
}

export function recapStoryMarkup({ story, bars, where, opens }: RecapStoryView): string {
  const leave = where === 'board' ? 'Close' : 'Skip';
  const [first, second] = splitTitle(story.title);
  return `
    <div class="whatsnew-sheet is-recap" role="document" aria-roledescription="story">
      <div class="rds-stage" role="img" aria-label="${escape(story.alt)}">${sky('rd-sky', '<p class="rds-hindi" lang="hi"><span>देखो वो</span><span>आ गया!</span></p>')}
      </div>
      ${bars}
      <p class="rds-eyebrow">${escape(story.eyebrow)}</p>
      <button id="whatsnew-back" class="whatsnew-half is-back" type="button" aria-label="Previous"></button>
      <button id="whatsnew-next" class="whatsnew-half is-next" type="button" aria-label="Next"></button>
      <button id="whatsnew-done" class="rds-x" type="button" aria-label="${leave}">${X_ICON}</button>
      <div class="rds-words">
        <h2 class="rds-title" aria-label="${escape(story.title)}"><span aria-hidden="true">${escape(first)}</span><span aria-hidden="true">${escape(second)}</span></h2>
        <p class="rds-say">${escape(story.body ?? '')}</p>
        <div class="rds-keys">
          <button id="whatsnew-open" class="rds-open" type="button">${escape(opens)}</button>
          <button id="whatsnew-later" class="rds-later" type="button">${where === 'board' ? 'CLOSE' : 'LATER'}</button>
        </div>
      </div>
    </div>`;
}

/** The title on two lines, broken where the design breaks it: YOUR HITMAN / RECAP IS HERE. */
export function splitTitle(title: string): [string, string] {
  const words = title.split(' ');
  const cut = Math.max(1, words.findIndex(word => word === 'RECAP'));
  return [words.slice(0, cut).join(' '), words.slice(cut).join(' ')];
}

/**
 * The story's sky as the design draws it, scaled as one piece to the room
 * between the chrome and the crease (`--s`): on a short screen the sun, the
 * batter and the Hindi shrink together, never into each other. It hands back
 * what lets go of the resize.
 */
export function fitRecapStory(sheet: HTMLElement): () => void {
  const fit = () => {
    const scene = sheet.querySelector<HTMLElement>('.rd-scene'), ground = sheet.querySelector<HTMLElement>('.rd-ground');
    if (!scene || !ground) return;
    const top = sheet.querySelector<HTMLElement>('.rds-eyebrow')?.getBoundingClientRect().bottom ?? 0;
    const room = ground.getBoundingClientRect().top - top - 8, tall = scene.offsetHeight;
    sheet.style.setProperty('--s', tall > 0 ? String(Math.min(1, room / tall)) : '1');
  };
  fit();
  addEventListener('resize', fit);
  return () => removeEventListener('resize', fit);
}

/**
 * The card under the rail on Choose a mode, above Super Knockout's: the pink
 * sunset, wide (Figma "Getting in", S1's card). Its slot carries the state
 * (`is-early`, set by `HUD.showRecapCard`): here, OPEN; not this year, its own
 * title and a PLAY key of its own beside the card, a button not being allowed
 * inside another.
 */
export function recapCardMarkup(): string {
  return `
            <div id="modes-recap-slot" class="ms-recap-slot hidden">
              <button id="modes-recap" class="ms-recap" type="button" aria-label="Your Hitman recap is here. Open it.">${sky('rd-sky is-wide')}
                <span class="ms-recap-words">
                  <span class="ms-recap-eyebrow">SEASON ’26</span>
                  <b class="ms-recap-title is-here">YOUR HITMAN<br>RECAP IS HERE</b>
                  <b class="ms-recap-title is-early">YOUR FIRST RECAP<br>COMES IN ${NEXT_SEASON}</b>
                </span>
                <span class="ms-recap-open" aria-hidden="true">OPEN</span>
              </button>
              <button id="modes-recap-play" class="ms-recap-play" type="button" aria-label="Play a Blast">PLAY</button>
            </div>`;
}

/** Which not-this-year screen: a few innings in (L2), or none yet (L3). */
export type EarlyKind = 'few' | 'new';

const EARLY: Record<EarlyKind, { hindi: [string, string]; title: [string, string]; say: string; key: string; alt: string }> = {
  few: {
    hindi: ['पिक्चर अभी', 'बाकी है!'], title: ['YOUR SEASON’S', 'JUST STARTING.'],
    say: 'Not enough season for a recap this time. Keep batting: next December’s is all yours.', key: 'PLAY NOW',
    alt: 'A batsman in silhouette at the top of a six, the sun half set behind him into the crease.',
  },
  new: {
    hindi: ['खाता तो', 'खोलो!'], title: ['YOUR SEASON', 'STARTS HERE.'],
    say: 'Your first recap comes next December, and every innings you bat from today is in it.', key: 'PLAY YOUR FIRST INNINGS',
    alt: 'Three stumps waiting on an empty crease, a sliver of sun rising behind them.',
  },
};

/**
 * The screen behind the card for a player under the line (Figma "Not enough
 * season yet", L2 and L3): the story's sunset with the sun lower, one line
 * saying the recap is next year's, a key to play and LATER. No target.
 */
export function recapEarlyMarkup(kind: EarlyKind): string {
  const say = EARLY[kind];
  const title = say.title.join(' ');
  return `
    <div class="whatsnew-sheet is-recap is-early is-${kind}" role="dialog" aria-modal="true" aria-label="${escape(title)}">
      <div class="rds-stage" role="img" aria-label="${escape(say.alt)}">${sky(`rd-sky is-early is-${kind}`, `<p class="rds-hindi" lang="hi"><span>${say.hindi[0]}</span><span>${say.hindi[1]}</span></p>`, kind === 'new')}
      </div>
      <p class="rds-eyebrow">YOUR RECAP · SEASON ’26</p>
      <button id="recap-early-x" class="rds-x" type="button" aria-label="Close">${X_ICON}</button>
      <div class="rds-words">
        <h2 class="rds-title" aria-label="${escape(title)}"><span aria-hidden="true">${escape(say.title[0])}</span><span aria-hidden="true">${escape(say.title[1])}</span></h2>
        <p class="rds-say">${escape(say.say)}</p>
        <div class="rds-keys">
          <button id="recap-early-play" class="rds-open" type="button">${escape(say.key)}</button>
          <button id="recap-early-later" class="rds-later" type="button">LATER</button>
        </div>
      </div>
    </div>`;
}
