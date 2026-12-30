/**
 * The January update: Hitman Cricket becomes Super Slogger Cricket (Figma Year
 * Recap page, "Important January Update", section `1794:6982`; `rename.ts` for
 * what it says and when it stands).
 *
 * - The notice on Choose a mode (`noticeCardMarkup`, `#modes-notice`), under
 *   the rail in the year recap's card's old place: the whole card is one key
 *   and opens the story.
 * - The What's new story, three cards on the stories' own shell (`storyShell`):
 *   `name`, the cover players know with its logo handing over to the new one,
 *   the ball flying out of the old and bringing the new back; `address`, the
 *   same cover in a browser, the address typing itself in; `stays`, the
 *   player's own career card with only its logo changed, over what stays.
 *
 * Every picture is the game's own. The new logo is the portal build's
 * (`src/assets/portal/title.webp` on its branch), and the ball is cut off it.
 * Every move is CSS (`rename.css`); under reduced motion each card stands as
 * the design has it.
 */
import { NEW_ADDRESS, NEW_NAME } from '../game/rename';
import type { RenameScene, Story } from '../game/whats-new';
import { storyShell } from './KnockoutStory';
import { cta, icon } from './Kit';

const LOGO = new URL('../assets/rename/logo.webp', import.meta.url).href;
const BALL = new URL('../assets/rename/ball.webp', import.meta.url).href;
const OLD_LOGO = new URL('../assets/title.webp', import.meta.url).href;
const COVER = new URL('../assets/entry/cover-poster.webp', import.meta.url).href;

const LOCK = '<svg class="rn-lock" viewBox="0 0 16 18" aria-hidden="true"><path d="M4.2 7.5V5a3.8 3.8 0 0 1 7.6 0v2.5" fill="none" stroke="currentColor" stroke-width="2"/><rect x="1" y="7.5" width="14" height="9.5" rx="2.5" fill="currentColor"/></svg>';
const TICK = '<svg viewBox="0 0 22 22" aria-hidden="true"><circle cx="11" cy="11" r="11" fill="#25b363"/><path d="M6.5 11.3l3 3 6-6.3" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

/** What does not change, as the last card ticks it off. */
const STAYS = ['Runs and records', 'Kits and bats', 'Rivals and ranks', 'Name and password'];

/** The career card's corner on the last card: the logo players have now turning over to the new one, outlined and tagged. */
export const CARD_LOGO = `<span class="rn-mark"><img class="is-old" src="${OLD_LOGO}" alt=""><img class="is-new" src="${LOGO}" alt=""></span>`;

const SCENES: Record<RenameScene, (card: string) => { stage: string; mid: string }> = {
  name: () => ({
    stage: `<span class="rn-sky"></span><img class="rn-cover" src="${COVER}" alt="" decoding="async" draggable="false">`,
    mid: `
        <span class="rn-old"><img src="${OLD_LOGO}" alt="" draggable="false"></span>
        <b class="rn-becomes">BECOMES</b>
        <span class="rn-new"><i class="rn-flash"></i><img src="${LOGO}" alt="" draggable="false"><img class="rn-ball" src="${BALL}" alt="" draggable="false"></span>`,
  }),
  address: () => ({
    stage: `<span class="rn-glow"></span><div class="rn-page"><img class="rn-page-cover" src="${COVER}" alt="" decoding="async" draggable="false"><img class="rn-page-logo" src="${LOGO}" alt="" draggable="false"></div>`,
    mid: `
        <div class="rn-bar">${LOCK}<b class="rn-address">${[...NEW_ADDRESS].map((letter, i) => `<i style="--i:${i}">${letter}</i>`).join('')}</b></div>`,
  }),
  stays: card => ({
    stage: '<span class="rn-glow is-warm"></span>',
    mid: `
        <div class="rn-own">${card}<i class="rn-ring"></i><b class="rn-tag">ONLY THIS IS NEW</b></div>
        <ul class="rn-stays">${STAYS.map((one, i) => `<li style="--i:${i}">${TICK}<span>${one}</span></li>`).join('')}</ul>`,
  }),
};

export function renameStoryMarkup({ story, bars, where, card }: { story: Story; bars: string; where: 'intro' | 'board'; card: string }): string {
  const scene = story.rename!;
  return storyShell({
    story, bars, where, scene: `rename-${scene}`, kind: ' is-rn', ...SCENES[scene](card),
    keys: story.holds ? cta({ kind: 'primary', label: 'GOT IT', id: 'whatsnew-got', wide: true }) : '',
  });
}

/** The story's pictures fetched while the cover is up, so the first card does not open on an empty sky. */
export function warmRename(): void {
  for (const src of [LOGO, BALL]) new Image().src = src;
}

/** The notice under the rail on Choose a mode: one title, one line and one way in. */
export function noticeCardMarkup(): string {
  return `
            <button id="modes-notice" class="ms-notice hidden" type="button" aria-label="Important January update. Hitman Cricket is becoming ${NEW_NAME}: a new name and address, and everything else stays. See what changes.">
              <span class="ms-notice-sky" style="background-image:url('${COVER}')"></span>
              <span class="ms-notice-logo" style="--logo:url('${LOGO}')"><img src="${LOGO}" alt="" decoding="async" draggable="false"></span>
              <span class="ms-notice-words" aria-hidden="true">
                <b class="ms-notice-title">IMPORTANT<br>JANUARY UPDATE</b>
                <span class="ms-notice-line">New name and address.<br>Everything else stays.</span>
                <span class="ms-notice-open">SEE WHAT CHANGES${icon('chevron-right')}</span>
              </span>
            </button>`;
}
