import { escape } from './Leaderboard';
import { cta } from './Kit';

export { PortalBoardScreen } from './PortalBoard';

/**
 * The portal build's Choose a mode (Figma "Playgama build", APPROVED, section M12:
 * the phone 1612:10327, the desktop 1612:10747, and the states of its card).
 * Drawn inside the game's own `#modes`, whose keys are still there and out of
 * sight: a tile here presses the mode's own key (`data-go`), so everything
 * the game hangs on those keys goes on working.
 *
 * Upright it is the four modes as tiles by format, then MY PROGRESS: the
 * streak, and one card (`#pm-card`) with today's challenge and the week's
 * place on a board (the mode batted last's) as tiles over the next unlock as a row. Wide, the
 * modes are a stage: the picked mode's hero with PLAY, four keys under it to
 * pick with, and MY PROGRESS down the right.
 *
 * A place is a state and not a meter, so the board tile has no bar: where the
 * player is, how far they moved since the last look, and the one score that
 * takes the next place (the owner's call, 14 Dec 2026).
 */
export type PmMode = 'CLASSIC' | 'SUPER10' | 'MARATHON' | 'SURVIVE';

const asset = (file: string) => new URL(`../assets/portal/modes/${file}`, import.meta.url).href;

interface ModeLook { key: string; go: string; name: string; rules: string; art: string; mark: string }
/** The modes in the order the owner set for every screen: the Blast, Super10, the Marathon, Survival. */
export const PM_MODES: Record<PmMode, ModeLook> = {
  CLASSIC: { key: 'blast', go: 'mode-classic', name: 'The Blast', rules: '5 overs  •  3 wickets', art: asset('art-blast.webp'), mark: asset('wordmark-blast.webp') },
  SUPER10: { key: 'super10', go: 'mode-super10-poster', name: 'Super10', rules: '10 overs  •  5 wickets', art: asset('art-super10.webp'), mark: asset('wordmark-super10.svg') },
  MARATHON: { key: 'marathon', go: 'mode-marathon', name: 'Test Marathon', rules: '3 wickets  •  No over limit', art: asset('art-marathon.webp'), mark: asset('wordmark-marathon.webp') },
  SURVIVE: { key: 'survival', go: 'mode-survive', name: 'Test Survival', rules: '60 balls  •  1 wicket', art: asset('art-survival.webp'), mark: asset('wordmark-survival.webp') },
};
export const PM_ORDER: readonly PmMode[] = ['CLASSIC', 'SUPER10', 'MARATHON', 'SURVIVE'];

export interface PortalBoardView {
  /** The mode whose board it is, and its name on the tile: the mode batted last's, or the Blast's. */
  mode: 'CLASSIC' | 'SUPER10' | 'MARATHON';
  name: string;
  /** The place this week, or null with no score yet (or under the list). */
  rank: number | null;
  /** Places gained since the last look; lost, when negative. */
  moved: number;
  line: string;
}

export interface PortalModesView {
  /** Each mode's best as its hero says it (Best 64, Won a chase), or null before the first innings. */
  best: Record<PmMode, string | null>;
  /** The mode batted last, or null for a player who has batted none. */
  last: PmMode | null;
  /** Whether Super10 is played in this build. */
  super10: boolean;
  streak: number;
  week: readonly { done: boolean; today: boolean }[];
  challenge: { short: string; done: boolean; left: string; line: string; picture: string };
  /** The week on the board of the mode batted last (the Blast's if that has none); null where the platform has no board. */
  board: PortalBoardView | null;
  unlock: { name: string; picture: string; share: number; line: string; count: string } | null;
  profile: { runs: number; tier: { key: string; name: string } };
  dressing: { earned: number; of: number };
}

const BALL = (red: boolean) => `<svg class="pm-ball" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="7.5" fill="${red ? '#e23b4a' : '#f4f7ff'}"/>`
  + `<path d="M3.2 2.6c2.6 3 2.6 7.8 0 10.8M5.2 1.5c2.9 3.9 2.9 9.1 0 13" fill="none" stroke="${red ? '#ffd9dc' : '#6b7fa6'}" stroke-width=".9" stroke-linecap="round"/></svg>`;
const FLAME = '<svg class="pm-flame" viewBox="0 0 24 24" aria-hidden="true"><path d="M12.6 2.2c.4 3.1-1.3 4.8-2.9 6.4-1.6 1.6-3.2 3.3-3.2 6.2A5.5 5.5 0 0 0 12 20.3a5.5 5.5 0 0 0 5.5-5.5c0-2.4-1.2-3.9-2.2-5.2-.3 1.3-1 2.1-1.9 2.4.5-3.6-.2-7.1-.8-9.8Z" fill="#FF7A1A"/><path d="M12.3 12.4c-1.5 1.2-2.6 2.3-2.6 4a2.4 2.4 0 0 0 4.8 0c0-1.5-.9-2.5-2.2-4Z" fill="#FFC93C"/></svg>';
const ARROW = (down: boolean) => `<svg viewBox="0 0 10 9" aria-hidden="true"><path d="${down ? 'M0 0h10L5 9z' : 'M5 0l5 9H0z'}" fill="currentColor"/></svg>`;

const tile = (mode: PmMode) => {
  const look = PM_MODES[mode];
  return `<button class="pm-tile is-${look.key}" type="button" data-mode="${mode}" data-go="${look.go}" aria-label="Play ${look.name}: ${look.rules.replace('  •  ', ', ')}">`
    + `<img class="pm-art" src="${look.art}" alt="" decoding="async"><i class="pm-shade"></i>`
    + `<img class="pm-mark" src="${look.mark}" alt="" decoding="async"><span class="pm-rules">${look.rules}</span>`
    + `${mode === 'SUPER10' ? '<span class="pm-new">NEW</span>' : ''}<span class="pm-last">LAST PLAYED</span></button>`;
};
const format = (name: string, red: boolean, modes: readonly PmMode[]) => `<div class="pm-format">`
  + `<h3 class="pm-format-head"><i class="pm-rule"></i>${BALL(red)}<span>${name}</span><i class="pm-rule is-right"></i></h3>`
  + `<div class="pm-pair">${modes.map(tile).join('')}</div></div>`;

const pick = (mode: PmMode) => {
  const look = PM_MODES[mode];
  return `<button class="pm-pick is-${look.key}" type="button" role="tab" data-mode="${mode}" aria-label="${look.name}">`
    + `<img src="${look.art}" alt="" decoding="async"><i class="pm-pick-shade"></i>`
    + `<span>${look.name.replace('Test ', 'Test<br>')}</span>${mode === 'SUPER10' ? '<i class="pm-new">NEW</i>' : ''}</button>`;
};

/** The screen's own block, drawn once inside `.ms-content`. */
export function portalModesMarkup(dressingCard: string): string {
  return `<div id="pm" class="pm">
    <div class="pm-formats">${format('LIMITED OVERS', false, ['CLASSIC', 'SUPER10'])}${format('TEST CRICKET', true, ['MARATHON', 'SURVIVE'])}</div>
    <div class="pm-stage">
      <div id="pm-hero" class="pm-hero"></div>
      <div class="pm-picks" role="tablist" aria-label="Modes">${PM_ORDER.map(pick).join('')}</div>
    </div>
    <div class="pm-side">
      <div class="pm-head"><b>MY PROGRESS</b><span id="pm-streak" class="pm-streak"></span></div>
      <div id="pm-card" class="pm-card"></div>
      <div class="pm-account">
        <button id="pm-profile" class="pm-profile" type="button" data-go="modes-stats"><span class="pm-eye">MY PROFILE</span><b id="pm-runs">0</b><i id="pm-tier" class="pm-tier">DEBUTANT</i></button>
        <button id="pm-dressing" class="pm-dressing" type="button" data-go="modes-dressing"><img src="${dressingCard}" alt="" decoding="async"><i class="pm-dressing-shade"></i>`
          + `<span class="pm-dressing-name">DRESSING ROOM</span><span id="pm-dressing-line" class="pm-dressing-line">3 of 20 earned</span><span class="pm-dressing-bar"><i id="pm-dressing-fill"></i></span></button>
      </div>
      <div class="pm-howto" aria-hidden="true"><span class="pm-eye">HOW TO BAT</span>
        <span class="pm-how"><span class="pm-arrows"><b class="pm-kbd">←</b><b class="pm-kbd">↑</b><b class="pm-kbd">→</b></span><span><b>Arrow keys</b><small>One key, one shot · or W A S D</small></span></span>
        <span class="pm-how is-quiet"><i class="pm-mouse"></i><span><b>Or aim and click</b><small>The shot goes where you point</small></span></span>
      </div>
    </div>
  </div>`;
}

/** The stage's hero for the mode picked: its picture and wordmark, what it is, the best, and PLAY. */
export function portalHeroMarkup(mode: PmMode, view: PortalModesView): string {
  const look = PM_MODES[mode], best = view.best[mode];
  const history = [best ?? 'Not played yet', best && view.last === mode ? 'last played' : ''].filter(Boolean).join('  •  ');
  return `<img class="pm-hero-art is-${look.key}" src="${look.art}" alt="" decoding="async"><i class="pm-hero-shade"></i>`
    + `<img class="pm-hero-mark" src="${look.mark}" alt="${look.name}" decoding="async">`
    + `<span class="pm-hero-rules">${look.rules}</span><span class="pm-hero-history${best ? '' : ' is-unplayed'}"><i></i>${escape(history)}</span>`
    + `<span class="pm-hero-play" data-go="${look.go}">${cta({ kind: 'primary', label: 'PLAY', id: 'pm-play', moving: true })}</span>`;
}

/** The streak beside MY PROGRESS: its length, and the week's days as dots. */
export function portalStreakMarkup(view: PortalModesView): string {
  const dots = view.week.map(day => `<i class="${day.done ? 'is-done' : ''}${day.today ? ' is-today' : ''}"></i>`).join('');
  const said = view.streak > 0 ? `${view.streak}-day streak` : 'Start a streak';
  return `${view.streak > 0 ? FLAME : ''}<b class="${view.streak > 0 ? '' : 'is-none'}">${said}</b><span class="pm-week" aria-hidden="true">${dots}</span>`;
}

/** The card: today's challenge and the week's place as tiles, the next unlock as the row under them. */
export function portalCardMarkup(view: PortalModesView): string {
  const c = view.challenge;
  const challenge = `<button id="pm-challenge" class="pm-t pm-challenge${c.done ? ' is-done' : ''}" type="button" data-go="mode-classic" aria-label="${escape(`Today's challenge: ${c.short}. ${c.line}`)}">`
    // It says what it is on top (the owner's word, 18 December 2026: the time alone read as nothing), and
    // the time under the reward, in the line's own grey, so the card keeps three levels of text.
    + `<span class="pm-t-top">${escape(c.done ? 'Done today' : 'Daily challenge')}</span>`
    + `<span class="pm-t-words"><b>${escape(c.short)}</b><span>${escape(c.line)}${c.done ? '' : `<i class="pm-t-when">${escape(c.left)}</i>`}</span></span>`
    + `${c.picture ? `<span class="pm-t-pic"><img src="${c.picture}" alt=""></span>` : ''}</button>`;
  const b = view.board;
  const moved = b && b.rank && b.moved ? `<i class="pm-moved ${b.moved > 0 ? 'is-up' : 'is-down'}">${ARROW(b.moved < 0)}${Math.abs(b.moved)}</i>` : '';
  // Named for its mode, since the tile shows the board of the mode batted last; the week is said in the list it opens.
  const board = b ? `<button id="pm-board" class="pm-t pm-board${b.rank ? '' : ' is-unranked'}" type="button" data-board="${b.mode}" aria-label="${escape(`${b.name} board this week: ${b.rank ? `place ${b.rank}` : 'no place yet'}. ${b.line}`)}">`
    + `<span class="pm-t-top"><b class="pm-place">${b.rank ? `#${b.rank}` : 'UNRANKED'}</b>${moved}</span>`
    + `<span class="pm-t-words"><b>${escape(b.name)} board</b><span>${escape(b.line)}</span></span></button>` : '';
  const u = view.unlock;
  const unlock = u ? `<button id="pm-unlock" class="pm-row" type="button" data-go="modes-dressing" aria-label="${escape(`Next unlock: ${u.name}. ${u.line}`)}">`
    + `<span class="pm-row-pic">${u.picture ? `<img src="${u.picture}" alt="">` : ''}</span>`
    + `<span class="pm-row-words"><b>${escape(u.name)}</b><span class="pm-bar"><i style="width:${Math.round(Math.max(0, Math.min(1, u.share)) * 1000) / 10}%"></i></span><span>${escape(u.line)}</span></span>`
    + `<b class="pm-row-fig">${escape(u.count)}</b></button>` : '';
  return `<div class="pm-tiles${b ? '' : ' is-one'}">${challenge}${board}</div>${unlock}`;
}
