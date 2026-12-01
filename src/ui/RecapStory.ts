/**
 * The year recap's two ways in, the pink sunset (Figma Year Recap page,
 * "Getting in": S1 for the story, T1 for the tile; `recap-door.ts` for when).
 *
 * - The What's new card (`Story.sunset`): a batsman in silhouette at the top
 *   of a six against a marigold sun setting into the crease, on a pink sky,
 *   देखो वो आ गया! over him, and YOUR HITMAN RECAP IS HERE. printed on two
 *   plates under it, as the posters' figures are. It holds, OPEN MY RECAP over
 *   LATER.
 * - The tile on Choose a mode, in My Profile's place beside Leaderboards
 *   (`#modes-recap`), the same sky, sun and batsman shrunk to a square.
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

/** The batsman's shape: a mask, so one picture is both the ink and the cream edge. */
export const BATTER_SIX = new URL('../assets/recap/batter-six.png', import.meta.url).href;
const X_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';

const sky = (cls: string) => `
      <div class="${cls}" style="--batter:url('${BATTER_SIX}')" aria-hidden="true">
        <i class="rd-sun"></i>
        <i class="rd-batter is-edge"></i><i class="rd-batter"></i>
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
      <div class="rds-stage" role="img" aria-label="${escape(story.alt)}">${sky('rd-sky')}
        <p class="rds-hindi" lang="hi" aria-hidden="true"><span>देखो वो</span><span>आ गया!</span></p>
      </div>
      ${bars}
      <p class="rds-eyebrow">${escape(story.eyebrow)}</p>
      <button id="whatsnew-back" class="whatsnew-half is-back" type="button" aria-label="Previous"></button>
      <button id="whatsnew-next" class="whatsnew-half is-next" type="button" aria-label="Next"></button>
      <button id="whatsnew-done" class="rds-x" type="button" aria-label="${leave}">${X_ICON}</button>
      <div class="rds-words">
        <h2 class="rds-title"><span>${escape(first)}</span><span>${escape(second)}</span></h2>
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

/** The tile, in My Profile's place in the pair beside Leaderboards. */
export function recapTileMarkup(): string {
  return `
              <button id="modes-recap" class="ms-card ms-recap hidden" type="button" aria-label="Your Hitman recap is here. Open it.">${sky('rd-sky is-tile')}
                <span class="ms-recap-words">
                  <span class="ms-recap-eyebrow">SEASON ’26</span>
                  <b class="ms-recap-title">YOUR HITMAN<br>RECAP IS HERE</b>
                </span>
                <span class="ms-recap-open" aria-hidden="true">OPEN</span>
              </button>`;
}
