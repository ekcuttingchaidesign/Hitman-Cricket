/**
 * Choose a mode (Figma "Weekly Leaderboard", 1702:15180): the hub between the
 * cover and an innings.
 *
 * One mode at a time across the top, its picture, its logo, what it is and how
 * the player has done in it over its own PLAY, and the five modes as tiles
 * under it (`ModeHero.ts` moves between them): the Blast, Super10, the Test
 * Marathon, Super Knockout and Test Survival. Then the week's card
 * (`weekCardMarkup`; ALL BOARDS on it is the way to the boards), with the
 * year recap's above it in its month, Rivals, and My profile beside the
 * Dressing Room. A new player sees the same screen with "Not played" on the
 * modes and the Rivals invitation in place of a record.
 *
 * The keys the game listens on keep the ids they have always had: a mode's
 * PLAY is `#mode-classic`, `#mode-super10`, `#mode-marathon`,
 * `#mode-knockout` (which opens Super Knockout's home) and `#mode-survive`.
 * They are drawn once, and what changes with the player is drawn into the
 * screen by `modeSelectParts`, so a key bound at start-up never goes stale.
 */

import { recapCardMarkup } from './RecapStory';
import { avatarSrc } from '../config/board';
import type { RivalsRecord } from '../game/challenge-api';
import { KNOCKOUT } from '../game/knockout';
import type { Player } from '../game/player';
import { escape } from './Leaderboard';
import { cta, icon } from './Kit';
import { KNOCKOUT_HERO, KNOCKOUT_MARK, knockoutStat, type KnockoutTally } from './KnockoutHome';
import type { HeroMode } from './ModeHero';
import { weekCardMarkup } from './WeekBoard';
import blast from '../assets/modes/blast.webp';
import blastLogo from '../assets/modes/blast-logo.webp';
import marathon from '../assets/modes/marathon.webp';
import marathonLogo from '../assets/modes/marathon-logo.webp';
import survival from '../assets/modes/survival.webp';
import survivalLogo from '../assets/modes/survival-logo.webp';
import super10 from '../assets/super10/picture.webp';
import super10Logo from '../assets/super10/logo.svg';
import dressing from '../assets/entry/dressing-card.webp';

/** One mode's figures: nothing played yet, or the best and where it stands. */
export interface PosterView {
  best: string | null;
  rank: number | null;
}

export interface ModeSelectView {
  player: Player | null;
  marathon: PosterView;
  blast: PosterView;
  /** Survival's best is a result, not a score. */
  survive: PosterView;
  /** Super10: its best total (runs/wickets once the store has said) and place. */
  super10: PosterView;
  /** My profile's tile: the Blast career's runs and the rung they are on. */
  stats: { runs: number; tier: { key: string; name: string } };
  rivals: RivalsRecord | null;
  /** Super Knockout's practice rooms in this browser, for its line. */
  knockout: KnockoutTally;
  /** The Dressing Room: how many of the kits and bats are earned, of how many, and whether it has been opened yet. */
  dressing: { earned: number; of: number; visited: boolean };
}

/** "Best 158 · #2", or "Not played". */
export function posterStat(view: PosterView): string {
  if (!view.best) return 'Not played';
  return `Best ${view.best}${view.rank ? ` · #${view.rank}` : ''}`;
}

/** Survival's: "Won a chase · #14", or "Not played". */
export function surviveStat(view: PosterView): string {
  if (!view.best) return 'Not played';
  return `${view.best}${view.rank ? ` · #${view.rank}` : ''}`;
}

/** Rivals' line: the record, or the invitation. */
export function rivalsLine(record: RivalsRecord | null): string {
  if (!record || record.won + record.lost + record.drawn === 0) return 'Same balls. Best score wins.';
  const parts = [`${record.won} won`, `${record.lost} lost`];
  if (record.drawn) parts.push(`${record.drawn} drawn`);
  return parts.join(' · ');
}

const face = (player: Player | null, cls: string) => player
  ? `<img class="${cls}" src="${avatarSrc(player.avatar)}" alt="" width="44" height="44">`
  : `<span class="${cls} is-guest">${icon('user')}</span>`;

/** Everything on the screen that is about this player, by the id it is drawn into. */
export function modeSelectParts(view: ModeSelectView): Record<string, string> {
  // The opponent on the Rivals widget is a kit that is not the player's.
  const rival = ((view.player?.avatar ?? 0) + 3) % 5;
  return {
    'modes-profile': face(view.player, 'modes-profile-face'),
    'mode-marathon-stat': escape(posterStat(view.marathon)),
    'mode-classic-stat': escape(posterStat(view.blast)),
    'mode-survive-stat': escape(surviveStat(view.survive)),
    'mode-super10-stat': escape(posterStat(view.super10)),
    'mode-knockout-stat': escape(knockoutStat(view.knockout)),
    'modes-rivals-faces': `${face(view.player, 'mr-face')}<img class="mr-face is-them" src="${avatarSrc(rival)}" alt="">`,
    'modes-rivals-line': escape(rivalsLine(view.rivals)),
    'modes-dressing-line': `${view.dressing.earned} of ${view.dressing.of} earned`,
    'modes-stats-runs': view.stats.runs.toLocaleString('en-US'),
    'modes-stats-tier': escape(view.stats.tier.name),
  };
}

/** A mode as the screen shows it: its hero, and its tile. */
interface ModeLook {
  mode: HeroMode;
  /** The hero's class and the tile's, which carry its colours (`modes.css`). */
  cls: string;
  /** The id its PLAY key is listened for by. */
  id: string;
  name: string;
  /** The name on the tile, a line at a time. */
  tile: string[];
  picture: string;
  logo: string;
  /** The format in a word or two, on the white tag; and BETA beside it. */
  tag?: string;
  beta?: boolean;
  /** What it is, a line at a time. */
  about: string[];
}

/** In the order the owner set: the Blast first, where a new player starts. */
const MODES: ModeLook[] = [
  { mode: 'CLASSIC', cls: 'is-blast', id: 'mode-classic', name: 'The Blast', tile: ['The Blast'], picture: blast, logo: blastLogo, tag: '5 OVERS', about: ['5 overs, 3 wickets.'] },
  { mode: 'SUPER10', cls: 'is-super10', id: 'mode-super10', name: 'Super10', tile: ['Super10'], picture: super10, logo: super10Logo, tag: '10 OVERS', about: ['10 overs, 5 wickets.'] },
  { mode: 'MARATHON', cls: 'is-marathon', id: 'mode-marathon', name: 'Test Marathon', tile: ['Test', 'Marathon'], picture: marathon, logo: marathonLogo, about: ['One long innings,', 'no over limit.'] },
  // BETA while the mode is still changing (the owner's word, 24 November 2026).
  { mode: 'KNOCKOUT', cls: 'is-knockout', id: 'mode-knockout', name: 'Super Knockout', tile: ['Super', 'Knockout'], picture: KNOCKOUT_HERO, logo: KNOCKOUT_MARK, tag: `${KNOCKOUT.seats} PLAYERS`, beta: true, about: ['One wicket.', 'Lowest totals go.'] },
  { mode: 'SURVIVE', cls: 'is-survival', id: 'mode-survive', name: 'Test Survival', tile: ['Test', 'Survival'], picture: survival, logo: survivalLogo, tag: 'LAST MAN IN', about: ['60 balls, one wicket.', 'Chase or hold out.'] },
];

const hero = (one: ModeLook) => `<section class="mh ${one.cls}" data-mode="${one.mode}" aria-label="${one.name}">
                  <div class="mh-stage">
                    <span class="mh-picture" aria-hidden="true"><img src="${one.picture}" alt="" decoding="async" draggable="false"></span>
                    <div class="mh-words">
                      <span class="mh-tags">${one.tag ? `<b class="mh-tag">${one.tag}</b>` : ''}${one.beta ? '<b class="mh-tag is-beta">BETA</b>' : ''}</span>
                      <img class="mh-logo" src="${one.logo}" alt="${one.name}" decoding="async" draggable="false">
                      <p class="mh-about">${one.about.map(line => `<span>${line}</span>`).join(' ')}</p>
                      <span class="mh-stat"><i></i><span id="${one.id}-stat">Not played</span></span>
                      <button id="${one.id}" class="mh-play" type="button" aria-label="Play ${one.name}"><span>PLAY</span></button>
                    </div>
                  </div>
                </section>`;

const tile = (one: ModeLook) => `<button class="mt-tile ${one.cls}" type="button" data-mode="${one.mode}" aria-pressed="false" aria-label="${one.name}">
                <img src="${one.picture}" alt="" decoding="async" draggable="false"><span>${one.tile.map(line => `<span>${line}</span>`).join('')}</span>
              </button>`;

/** The screen itself, drawn once. */
export function modeSelectMarkup(): string {
  return `
        <div id="modes" class="modal-overlay ms-screen hidden" role="dialog" aria-modal="true" aria-labelledby="modes-title">
          <div id="modes-alert" class="ms-alert hidden" role="status" aria-live="polite"></div>
          <div class="ms-content">
            <div class="ms-hero">
              <div id="modes-rail" class="mh-rail">
                ${MODES.map(hero).join('\n                ')}
              </div>
              <div class="ms-top">
                <button id="modes-cancel" class="k-icon-button" aria-label="Back" title="Back">${icon('arrow-left')}</button>
                <h2 id="modes-title" class="ms-title">CHOOSE A MODE</h2>
                <button id="modes-bell" class="ms-bell hidden" type="button" aria-label="Notifications">${icon('bell')}<i id="modes-bell-count" class="ms-bell-count hidden"></i></button>
                <button id="modes-profile" class="ms-profile" type="button" aria-label="My profile"></button>
              </div>
              <div class="ms-tiles" role="group" aria-label="Modes">
              ${MODES.map(tile).join('\n              ')}
              </div>
            </div>
            ${recapCardMarkup()}
            ${weekCardMarkup()}
            <div class="ms-rivals">
              <button id="modes-challenges" class="ms-rivals-open" type="button" aria-label="Rival matches"></button>
              <span class="ms-versus" aria-hidden="true"><span id="modes-rivals-faces"></span><b>VS</b></span>
              <span class="ms-rivals-text">
                <b class="ms-rivals-name">RIVALS</b>
                <span id="modes-rivals-turn" class="ms-turn hidden"></span>
                <span id="modes-rivals-line" class="ms-note">Same balls. Best score wins.</span>
              </span>
              ${cta({ kind: 'challenge', label: 'Challenge a friend', id: 'mode-challenge' })}
            </div>
            <div class="ms-doors">
              <button id="modes-stats" class="ms-stats tier-debutant" type="button">
                <span class="ms-stats-name">MY PROFILE</span>
                <b id="modes-stats-runs">0</b>
                <i id="modes-stats-tier">DEBUTANT</i>
              </button>
              <button id="modes-dressing" class="ms-dressing" type="button">
                <img src="${dressing}" alt="" decoding="async">
                <span class="ms-tag">NEW</span>
                <span class="ms-dressing-name">DRESSING ROOM</span>
                <span id="modes-dressing-line" class="ms-dressing-line"></span>
                <span class="ms-dressing-bar" aria-hidden="true"><i></i></span>
              </button>
            </div>
            <div id="mode-key" class="key-slot hidden"></div>
          </div>
        </div>`;
}
