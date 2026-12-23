/**
 * The Weekly Slogger Leaderboard on screen (Figma "Weekly Leaderboard"):
 * the card on Choose a mode (W7, and its states W4 to W6), the board with its
 * three weeks (Q1, S1 to S5), how points work, and the player's own week
 * (S6). What each says is `week-view.ts`; this is only the markup.
 *
 * The board is the leaderboard's own screen (`boardScreenMarkup`), its pills
 * swapped for three tabs, so the podium folding into chips, the list, the dock
 * and a profile opening over a row are the boards' own. The podium is its own:
 * the top three as batters in their kits (`WeekPodium.ts`).
 */

import { avatarSrc } from '../config/board';
import type { CoverWeekLine, EndWeekView, PauseWeekView, WeekCardView, WeekChip, WeekLateView, WeekScreenView, YourWeekView } from '../game/week-view';
import { boardScreenMarkup, type BoardEntry, type BoardScreen } from './Board';
import { cta, icon } from './Kit';
import { escape, kitMarkup } from './Leaderboard';
import { weekPodiumMarkup } from './WeekPodium';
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
              <span class="mw-text">
                <span class="mw-eyebrow"><b>WEEKLY SLOGGER</b><i id="modes-week-new" class="mw-new hidden">NEW</i><span id="modes-week-crowns" class="mw-crowns"></span></span>
                <b id="modes-week-title" class="mw-title">WEEKLY SLOGGER</b>
                <span id="modes-week-line" class="mw-line">Fetching this week’s race…</span>
                <span class="mw-bar" aria-hidden="true"><span class="mw-track"><i></i></span><span id="modes-week-ahead" class="mw-ahead"></span></span>
              </span>
              <span id="modes-week-podium" class="mw-podium" aria-hidden="true"></span>
              <span class="mw-foot"><span id="modes-week-left" class="mw-left"></span><button id="modes-week-all" class="mw-all" type="button">ALL BOARDS${icon('arrow-left')}</button></span>
            </div>`;
}

/** The mini podium: 2–1–3 on gold, red and blue plinths, the reigning Slogger crowned, a step dashed where nobody stands. */
function podium(view: WeekCardView): string {
  return [1, 0, 2].map(i => {
    const one = view.podium[i];
    const place = i + 1;
    const face = one
      ? `${one.crowned ? `<img class="mw-crown" src="${CROWN}" alt="">` : ''}<img class="mw-face" src="${avatarSrc(one.avatar)}" alt="">`
      : '<span class="mw-face is-open"></span>';
    return `<span class="mw-step is-${place}${one ? '' : ' is-open'}">${face}<b class="mw-plinth">${place}</b></span>`;
  }).join('');
}

/** Everything on the card that is about the week and the player, by id; and the card's classes. */
export function weekCardParts(view: WeekCardView): { parts: Record<string, string>; cls: string; fill: number } {
  return {
    parts: {
      'modes-week-podium': podium(view),
      'modes-week-crowns': view.crowns ? `<img src="${CROWN}" alt="">×${view.crowns}` : '',
      'modes-week-title': escape(view.title),
      // Too long for one line, it turns at the dot and never inside a figure.
      'modes-week-line': view.line.split(' · ').map(part => `<span>${escape(part)}</span>`).join(' · '),
      'modes-week-left': escape(view.left),
      'modes-week-ahead': view.ahead !== null ? `<img src="${avatarSrc(view.ahead)}" alt="">` : '',
    },
    cls: `ms-week is-${view.state}${view.urgent ? ' is-urgent' : ''}${view.fresh ? ' is-fresh' : ''}${view.progress === null ? ' no-bar' : ''}`,
    fill: view.progress ?? 0,
  };
}

// ── The board (Q1, S1 to S5) ────────────────────────────────────────────────

function tabsMarkup(view: WeekScreenView): string {
  const tabs = view.tabs.map(tab => `<button type="button" role="tab" class="wk-tab${tab.on ? ' is-on' : ''}${!tab.ago && (view.clock.urgent || view.closing) ? ' is-urgent' : ''}" aria-selected="${tab.on}" data-ago="${tab.ago}">
          <b>${escape(tab.label)}</b><small>${tab.ago && tab.line && tab.line !== 'No crown' ? `<img src="${CROWN}" alt="">` : ''}${escape(tab.line)}</small></button>`).join('');
  // This week's time left is on its tab; a closed week says it is final, and crowned where somebody was.
  const chip = view.clock.closed ? `<span class="wk-clock is-final">${view.banner?.tone === 'gold' ? 'CROWNED · FINAL' : 'FINAL'}</span>` : '';
  return `<div class="wk-tabs" role="tablist" aria-label="Which week">${tabs}</div>${chip ? `<div class="wk-clock-row">${chip}</div>` : ''}`;
}

/** The week as the board's own screen. */
export function weekScreenMarkup(view: WeekScreenView): string {
  const rows: BoardEntry[] = view.rows.map(row => ({
    place: row.place, name: row.name, avatar: row.avatar, sub: row.sub, score: String(row.points), you: row.you, handle: row.handle,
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
      cls: view.closing ? 'week is-closing' : 'week', colour: WEEK_GOLD, art: artBlast, name: 'Weekly Slogger', title: 'WEEKLY SLOGGER', ladder: '',
      few: !view.clock.closed
        ? { none: view.empty?.line ?? 'Nobody has batted yet this week.', one: 'Only one batter this week. Any innings that counts takes second.', two: 'Only two batters this week. Any innings that counts takes third.' }
        : { none: 'Nobody batted that week.', one: 'Only one batter that week.', two: 'Only two batters that week.' },
    },
    filters: tabsMarkup(view),
    podium: weekPodiumMarkup(view.rows.slice(0, 3), view.state === 'loading'),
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

// ── In the game (Figma R) ───────────────────────────────────────────────────

/** The crown the race wears everywhere small. */
const crown = (cls = 'wk-crown') => `<img class="${cls}" src="${CROWN}" alt="">`;

/** The live chip under the scoreboard (R4, R6): what the innings is worth so far, then the next thing that pays. */
export function weekChipMarkup(chip: WeekChip): string {
  return `<span class="wk-chip is-${chip.tone}" role="status">${crown()}<span class="wk-chip-text">${chip.lead ? `<b>${escape(chip.lead)}</b>${chip.rest ? ' · ' : ''}` : ''}${escape(chip.rest)}</span></span>`;
}

/** The chip's one pop as a band is crossed (R5). */
export function weekPopMarkup(text: string): string {
  return `<span class="wk-chip is-pop" role="status">${crown()}<span class="wk-chip-text"><b>${escape(text)}</b></span></span>`;
}

/** Before the first ball of an innings that will likely outlast the week (AD7): a sheet over the ground, a Blast offered, and nobody stopped. */
export function weekLateMarkup(view: WeekLateView): string {
  const bat = cta({ kind: view.blast ? 'secondary' : 'primary', label: view.bat, id: 'week-late-bat', wide: true });
  return `<section class="wk-late" role="dialog" aria-modal="true" aria-label="${escape(view.title)}">
    <span class="wk-late-eyebrow">${crown()}${escape(view.eyebrow)}</span>
    <h3>${escape(view.title)}</h3>
    <p>${escape(view.line)}</p>
    ${view.blast ? cta({ kind: 'primary', label: 'PLAY A BLAST INSTEAD', id: 'week-late-blast', wide: true }) : ''}
    ${bat}
  </section>`;
}

/** The end card's widget (R7, R8): what the innings did to the week. */
export function endWeekMarkup(view: EndWeekView): string {
  const head = `<span class="ew-head">${crown()}<b>WEEKLY SLOGGER</b>${view.left ? `<span class="ew-left">${escape(view.left)}</span>` : ''}</span>`;
  if (view.state === 'sending') {
    return `<div class="ew is-sending">${head}<span class="ew-wait" aria-hidden="true"><i></i><i></i><i></i></span>
      <span class="ew-foot-say"><b>ADDING TO YOUR WEEK…</b><small>WAITING FOR THE BOARD</small></span></div>`;
  }
  const lines = view.lines.map(l => `<span class="ew-line${l.gold ? ' is-gold' : ''}${l.quiet ? ' is-quiet' : ''}"><span>${escape(l.label)}</span><b>${escape(l.value)}</b></span>`).join('');
  const note = view.note ? `<span class="ew-note">${escape(view.note)}</span>` : '';
  const big = `<span class="ew-big"><b>${escape(view.big)}</b><small>PTS</small></span>`;
  if (view.state === 'held') return `<div class="ew is-held">${head}<span class="ew-mid">${big}<span class="ew-lines">${lines}${note}</span></span></div>`;
  if (view.state === 'guest') {
    return `<div class="ew is-guest">${head}<span class="ew-mid">${big}<span class="ew-lines">${lines}</span></span>
      <span class="ew-foot"><span class="ew-claim-say">A name puts this innings in the race</span><button id="week-end-claim" class="ew-claim" type="button">CLAIM A NAME</button></span></div>`;
  }
  const boxes = view.boxes.map(b => b.points === null ? '<i class="ew-box is-open">+</i>' : `<i class="ew-box${b.fresh ? ' is-fresh' : ''}">${b.points}</i>`).join('');
  const place = view.place ? `<span class="ew-place"><b>${escape(view.place)}</b><small>${view.move ? `<em class="is-${view.move.tone}">${escape(view.move.text)}</em>${view.total ? ' · ' : ''}` : ''}${escape(view.total)}</small></span>`
    : `<span class="ew-place"><small>${escape(view.total)} THIS WEEK</small></span>`;
  const passed = view.passed ? `<span class="ew-passed"><span class="rh-faces">${view.passed.faces.map(one => `<span data-handle="${escape(one.handle)}">${kitMarkup(one.avatar, one.name)}</span>`).join('')}</span>
      <span class="ew-passed-say">${view.passed.lead} <b>${escape(view.passed.name)}</b>${view.passed.more ? ` ${view.passed.more}` : ''}</span></span>` : '';
  return `<div class="ew${view.hot ? ' is-hot' : ''}">${head}<span class="ew-mid">${big}<span class="ew-lines">${lines}${note}</span></span>
    <span class="ew-foot"><span class="ew-boxes" aria-label="Your best five">${boxes}</span>${place}</span>${passed}</div>`;
}

/** The pause card's widget (R9): two boxes, what finishing banks and what walking out does. */
export function pauseWeekMarkup(view: PauseWeekView): string {
  return `<div class="pw">
    <span class="pw-head">${crown()}<b>WEEKLY SLOGGER</b><span>${escape(view.line)}</span></span>
    <span class="pw-boxes"><span class="pw-box is-finish"><small>FINISH THE INNINGS</small><b>${escape(view.finish)}</b></span><span class="pw-box is-leave"><small>RESTART OR LEAVE</small><b>0</b></span></span>
  </div>`;
}

/** The cover's mini podium for the weekly line (R3): three bars in the plinths' colours with the top three's faces on top. */
export function coverPodiumMarkup(line: CoverWeekLine): string {
  const order = line.podium.length === 1 ? [0] : [1, 0, 2];
  return `<span class="cw-podium">${order.map(i => {
    const one = line.podium[i];
    const place = line.podium.length === 1 ? 1 : i + 1;
    return `<span class="cw-step is-${place}">${one ? `<img src="${avatarSrc(one.avatar)}" alt="">${one.crowned ? crown('cw-crown') : ''}` : ''}<i></i></span>`;
  }).join('')}</span>`;
}
