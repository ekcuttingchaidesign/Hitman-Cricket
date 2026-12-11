/**
 * The Weekly Slogger Leaderboard on screen (Figma "Weekly Leaderboard"):
 * the card on Choose a mode (W7, and its states W4 to W6), the board with its
 * three weeks (Q1, S1 to S5), how points work, and the player's own week
 * (S6). What each says is `week-view.ts`; this is only the markup.
 *
 * The board is the leaderboard's own screen (`boardScreenMarkup`), its pills
 * swapped for three tabs, so the podium folding into chips, the list, the dock
 * and a profile opening over a row are the boards' own. The podium's faces are
 * the players' avatars for now; the figures in their kits the design draws
 * are still to come.
 */

import { avatarSrc } from '../config/board';
import type { WeekCardView, WeekScreenView, YourWeekView } from '../game/week-view';
import { boardScreenMarkup, type BoardEntry, type BoardScreen } from './Board';
import { icon } from './Kit';
import { escape } from './Leaderboard';
import artBlast from '../assets/board/art-blast.webp';

/** The race's gold, beside the modes' own colours. */
export const WEEK_GOLD = '#f5b83d';
const art = (file: string) => new URL(`../assets/entry/${file}`, import.meta.url).href;
const CROWN = art('crown.svg');

// ── The card on Choose a mode (W7) ──────────────────────────────────────────

/** Drawn once; what changes is drawn into its ids by `weekCardParts`. */
export function weekCardMarkup(): string {
  return `<div id="modes-week" class="ms-week is-loading">
              <button id="modes-week-open" class="ms-week-open" type="button" aria-label="Weekly Slogger leaderboard"></button>
              <span id="modes-week-podium" class="mw-podium" aria-hidden="true"></span>
              <span class="mw-text">
                <span class="mw-eyebrow"><b>WEEKLY SLOGGER</b><i id="modes-week-new" class="mw-new hidden">NEW</i><span id="modes-week-crowns" class="mw-crowns"></span></span>
                <b id="modes-week-title" class="mw-title">WEEKLY SLOGGER</b>
                <span id="modes-week-line" class="mw-line">Fetching this week’s race…</span>
                <span class="mw-bar" aria-hidden="true"><i id="modes-week-fill"></i><span id="modes-week-you" class="mw-you"></span></span>
                <span class="mw-foot"><span id="modes-week-left" class="mw-left"></span><button id="modes-week-all" class="mw-all" type="button">ALL BOARDS${icon('chevron-right')}</button></span>
              </span>
            </div>`;
}

/** The mini podium: 2–1–3 on gold, red and blue plinths, the winner crowned, a step dashed where nobody stands. */
function podium(view: WeekCardView): string {
  return [1, 0, 2].map(i => {
    const one = view.podium[i];
    const place = i + 1;
    const face = one
      ? `<img class="mw-face" src="${avatarSrc(one.avatar)}" alt="">${one.crowned || place === 1 ? `<img class="mw-crown" src="${CROWN}" alt="">` : ''}`
      : '<span class="mw-face is-open"></span>';
    return `<span class="mw-step is-${place}${one ? '' : ' is-open'}">${face}<b class="mw-plinth">${place}</b></span>`;
  }).join('');
}

/** Everything on the card that is about the week and the player, by id; and the card's classes. */
export function weekCardParts(view: WeekCardView, avatar: number | null): { parts: Record<string, string>; cls: string; fill: number } {
  return {
    parts: {
      'modes-week-podium': podium(view),
      'modes-week-crowns': view.crowns ? `<img src="${CROWN}" alt="">×${view.crowns}` : '',
      'modes-week-title': escape(view.title),
      'modes-week-line': escape(view.line),
      'modes-week-left': escape(view.left),
      'modes-week-you': view.progress !== null && avatar !== null ? `<img src="${avatarSrc(avatar)}" alt="">` : '',
    },
    cls: `ms-week is-${view.state}${view.urgent ? ' is-urgent' : ''}${view.fresh ? ' is-fresh' : ''}${view.progress === null ? ' no-bar' : ''}`,
    fill: view.progress ?? 0,
  };
}

// ── The board (Q1, S1 to S5) ────────────────────────────────────────────────

function tabsMarkup(view: WeekScreenView): string {
  const tabs = view.tabs.map(tab => `<button type="button" role="tab" class="wk-tab${tab.on ? ' is-on' : ''}${!tab.ago && view.clock.urgent ? ' is-urgent' : ''}" aria-selected="${tab.on}" data-ago="${tab.ago}">
          <b>${escape(tab.label)}</b><small>${tab.ago && tab.line && tab.line !== 'No crown' ? `<img src="${CROWN}" alt="">` : ''}${escape(tab.line)}</small></button>`).join('');
  // This week's time left is on its tab; a closed week says it is final, and crowned where somebody was.
  const chip = view.clock.closed ? `<span class="wk-clock is-final">${view.banner?.tone === 'gold' ? 'CROWNED · FINAL' : 'FINAL'}</span>` : '';
  return `<div class="wk-tabs" role="tablist" aria-label="Which week">${tabs}</div>${chip ? `<div class="wk-clock-row">${chip}</div>` : ''}`;
}

/** The week as the board's own screen. */
export function weekScreenMarkup(view: WeekScreenView): string {
  const rows: BoardEntry[] = view.rows.map(row => ({
    place: row.place, name: row.name, avatar: row.avatar, sub: row.sub, score: String(row.points), you: row.you, handle: row.handle,
    podiumSub: 'pts',
    tag: row.crowns ? { text: `♛ ×${row.crowns}`, tone: 'best' } : null,
  }));
  const dock = view.dock;
  const screen: BoardScreen = {
    mode: 'classic', modes: [], ladder: 'week', ladders: [], rows, state: view.state,
    banner: view.banner ? { icon: '♛', tone: view.banner.tone, title: view.banner.title, line: view.banner.line } : null,
    dock: dock ? {
      avatar: dock.avatar, sentence: dock.sentence, detail: dock.detail, score: dock.score, ghost: dock.ghost, noAdd: dock.ghost,
      opens: dock.mine ? 'Your week' : undefined,
    } : null,
    play: view.key, focus: 'top', rules: '',
    look: {
      cls: 'week', colour: WEEK_GOLD, art: artBlast, name: 'Weekly Slogger', title: 'WEEKLY SLOGGER', ladder: '',
      few: view.empty
        ? { none: view.empty.line, one: 'Only one batter this week. Any innings that counts takes second.', two: 'Only two batters this week. Any innings that counts takes third.' }
        : { none: 'Nobody batted that week.', one: 'Only one batter that week.', two: 'Only two batters that week.' },
    },
    filters: tabsMarkup(view),
  };
  return boardScreenMarkup(screen);
}

/** How points work, from the (i). */
export function weekRulesMarkup(lines: readonly string[]): string {
  return `<div class="lb-scrim" data-close></div>
    <div id="week-rules" class="lb-pick" role="dialog" aria-label="How points work" tabindex="-1">
      <i class="lb-grab" aria-hidden="true"></i>
      <h3 class="lb-pick-title">HOW POINTS WORK</h3>
      ${lines.map(line => `<p class="lb-rules">${escape(line)}</p>`).join('')}
    </div>`;
}

/** The player's own week (S6): the five that count, the bonuses, the crown, today. */
export function yourWeekMarkup(view: YourWeekView): string {
  const slots = view.slots.map(slot => slot
    ? `<li><span class="wk-day">${escape(slot.day)}</span><span class="wk-mode">${escape(slot.mode)}</span><span class="wk-runs">${slot.runs}</span><b>+${slot.points}</b></li>`
    : '<li class="is-empty"><span class="wk-day">–</span><span class="wk-mode">Open slot</span><span class="wk-runs"></span><b>0</b></li>').join('');
  const bonuses = view.bonuses.length
    ? view.bonuses.map(one => `<li><span>${escape(one.label)}</span><b>+${one.points}</b></li>`).join('')
    : '<li class="is-empty"><span>Finish an innings: +2 each</span><b>0</b></li>';
  return `<div class="lb-scrim" data-close></div>
    <div id="week-yours" class="lb-pick wk-yours" role="dialog" aria-label="Your week" tabindex="-1">
      <i class="lb-grab" aria-hidden="true"></i>
      <div class="wk-total"><b>${view.points}</b><span>PTS</span></div>
      <p class="wk-place">${escape(view.placeLine)}</p>
      <h4 class="wk-head">YOUR 5 BEST · 2 A DAY</h4>
      <ol class="wk-slots">${slots}</ol>
      <h4 class="wk-head">BONUSES</h4>
      <ul class="wk-bonus">${bonuses}</ul>
      <p class="wk-crown${view.crown.can ? ' is-can' : ''}"><img src="${CROWN}" alt="">${escape(view.crown.line)}</p>
      <p class="wk-today">${escape(view.today)}</p>
      <button id="week-how" type="button" class="lb-link">HOW POINTS WORK</button>
    </div>`;
}
