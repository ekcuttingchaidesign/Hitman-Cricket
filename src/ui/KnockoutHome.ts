/**
 * Super Knockout's way in (Figma "Super Knockout · Final", F1): its home (K2),
 * opened by its PLAY on Choose a mode, and how it works (K2b). Until rooms with real players come (stage two) a
 * match is a practice room against eleven subs, which QUICK MATCH walks out
 * into; PLAY WITH FRIENDS is drawn and waits, marked SOON. The home's card
 * of figures is this browser's practice rooms, since practice scores no points.
 */
import { cta, icon } from './Kit';
import { KNOCKOUT } from '../game/knockout';

export const KNOCKOUT_MARK = new URL('../assets/knockout/mark.webp', import.meta.url).href;
export const KNOCKOUT_HERO = new URL('../assets/knockout/hero.webp', import.meta.url).href;

/** The practice rooms this browser has played, for the home's card: how many, the best finish, and how many won. */
export interface KnockoutTally { played: number; best: number | null; wins: number }
/**
 * What the home's card says once matches with friends have counted for this player (K2 as designed): points this
 * week, the best finish and the wins, off the store's record. Until then the card is the browser's practice rooms.
 */
export interface KnockoutHomeCareer { weekPoints: number; bestPlace: number; wins: number; played: number }

const TALLY_KEY = 'hitman-knockout';
export function readTally(): KnockoutTally {
  try {
    const kept = JSON.parse(localStorage.getItem(TALLY_KEY) ?? 'null');
    if (kept && typeof kept.played === 'number') {
      return { played: Math.max(0, kept.played | 0), best: typeof kept.best === 'number' ? kept.best : null, wins: Math.max(0, kept.wins | 0) };
    }
  } catch { /* A fresh tally. */ }
  return { played: 0, best: null, wins: 0 };
}
/** One finished room added to the tally: the place it ended in. */
export function tallyRoom(place: number, kept: KnockoutTally = readTally()): KnockoutTally {
  const next = { played: kept.played + 1, best: kept.best === null ? place : Math.min(kept.best, place), wins: kept.wins + (place === 1 ? 1 : 0) };
  try { localStorage.setItem(TALLY_KEY, JSON.stringify(next)); } catch { /* Kept for this visit only. */ }
  return next;
}

/** Whether a browser has seen how it works: it opens by itself the first time a player chooses Super Knockout. */
const RULES_SEEN_KEY = 'hitman-knockout-rules';
export function rulesSeen(): boolean { try { return localStorage.getItem(RULES_SEEN_KEY) === '1'; } catch { return true; } }
export function markRulesSeen(): void { try { localStorage.setItem(RULES_SEEN_KEY, '1'); } catch { /* Shown again next time. */ } }

/** What Choose a mode says of this browser's practice rooms: the wins, or the best finish so far. */
export function knockoutStat(tally: KnockoutTally): string {
  if (!tally.played) return 'Not played';
  return tally.best === 1 ? `Won ${tally.wins}` : `Best #${tally.best}`;
}

/**
 * The picture's six floodlight beams, from the lamps along the roof to the turf, each laid over its own in the picture and swaying on its
 * own clock (`.ko-beams` in `src/knockout.css`). Places in design pixels: the picture's x at 160, 243, 328, 697, 777 and 857 of 1024.
 */
const BEAMS = `<span class="ko-beams">${[[63, 3], [95, 2], [129, 1], [274, -1], [305, -2], [337, -3]]
  .map(([x, lean], i) => `<i style="--x:${x};--lean:${lean};--n:${i}"></i>`).join('')}</span>`;

/**
 * The home (K2): the picture, the mark, the format in two lines, your rooms, and at the thumb PLAY WITH FRIENDS,
 * the hero key, over PRACTICE (a room of subs; it was QUICK MATCH and the hero until matches with friends were
 * live, and the owner had the two changed places and the name changed, 19 November 2026).
 */
export function knockoutHomeMarkup(): string {
  return `<div id="knockout-home" class="modal-overlay ko-screen hidden" role="dialog" aria-modal="true" aria-label="Super Knockout">
          <div class="ko-scroll">
            <div class="ko-hero is-poster" aria-hidden="true">
              <div class="ko-stage"><img src="${KNOCKOUT_HERO}" alt="" decoding="async">${BEAMS}<i class="ko-lamp is-left"></i><i class="ko-lamp is-right"></i></div>
              <span class="ko-haze"><i></i><i></i></span>
            </div>
            <div class="ko-grain" aria-hidden="true"></div>
            <canvas class="ko-air" id="ko-home-air" aria-hidden="true"></canvas>
            <div class="ko-top">
              <button id="ko-home-back" class="k-icon-button" type="button" aria-label="Back">${icon('arrow-left')}</button>
              <button id="ko-home-info" class="k-icon-button" type="button" aria-label="How Super Knockout works">${icon('info')}</button>
            </div>
            <div class="ko-home-body">
              <span class="ko-mark-wrap" style="--mark:url('${KNOCKOUT_MARK}')"><img class="ko-mark" src="${KNOCKOUT_MARK}" alt="Super Knockout" decoding="async"><i class="ko-mark-glint" aria-hidden="true"></i></span>
              <p class="ko-lede">Twelve players. Same balls. One wicket.</p>
              <p class="ko-sub">The bottom totals go after every over. The last two play the final.</p>
              <button class="ko-card ko-figures" id="ko-home-figures" type="button" aria-label="Super Knockout leaderboard">
                <span><b id="ko-home-played">0</b><i id="ko-home-played-label">Practice rooms</i></span>
                <span><b id="ko-home-best" class="is-gold">–</b><i>Best finish</i></span>
                <span><b id="ko-home-wins">0</b><i>Wins</i></span>
                <em class="ko-figures-go" aria-hidden="true">${icon('chevron-right')}</em>
              </button>
              <p class="ko-practice" id="ko-home-note">Practice is you and eleven subs: no points.</p>
            </div>
          </div>
          <div class="ko-keys">
            <button id="ko-friends" class="k-cta k-cta--primary is-wide ko-hero-key" type="button" disabled aria-disabled="true"><span class="k-cta-face"><i class="k-cta-chevrons" aria-hidden="true"></i>${icon('users')}<span>PLAY WITH FRIENDS</span><i class="ko-soon">SOON</i></span></button>
            <button id="ko-quick" class="ko-friends ko-practice-key" type="button"><span>PRACTICE</span><small>vs 11 subs</small></button>
          </div>
        </div>`;
}

const LADDER: ReadonlyArray<{ over: string; left: number; note: string; final?: boolean }> = (() => {
  let left: number = KNOCKOUT.seats;
  const rows: { over: string; left: number; note: string; final?: boolean }[] = KNOCKOUT.cuts.map((go, i) => {
    const row = { over: `Over ${i + 1}`, left, note: `Bottom ${go} out` };
    left -= go;
    return row;
  });
  rows.push({ over: `Over ${KNOCKOUT.cuts.length + 1}`, left, note: 'The final', final: true });
  return rows;
})();

const RULES: ReadonlyArray<[string, string]> = [
  ['Same balls', 'Everybody faces the same deliveries, in the same order. Nobody gets an easier bowler.'],
  ['One wicket', 'Out once and you stop batting. Your total stands.'],
  ['Wickets go first', 'At the end of an over, those out go before the lowest totals.'],
  ['Level on the line', 'A tie at the knockout line takes both players through.'],
  ['Free hit', 'Finish an over in the top 3 and one ball of the next is a free hit. It will be a hard one.'],
  ['The final', 'The last two bat the fifth over. The higher total wins.'],
  ['Subs', 'Empty seats get subs. A room of only subs is practice: no points.'],
  ['Points', 'With 3 or more real players in the room, the top 3 score: 10, 5 and 2 in a full room, fewer in a smaller one.'],
];

/** How it works (K2b): the promise, the format in three figures, the match as a ladder, the eight rules, and the two things to know while batting. */
export function knockoutRulesMarkup(): string {
  const most = KNOCKOUT.seats;
  return `<div id="knockout-rules" class="modal-overlay ko-screen is-rules hidden" role="dialog" aria-modal="true" aria-label="How Super Knockout works">
          <div class="ko-scroll">
            <div class="ko-hero" aria-hidden="true"><img src="${KNOCKOUT_HERO}" alt="" decoding="async"></div>
            <div class="ko-grain" aria-hidden="true"></div>
            <div class="ko-top">
              <button id="ko-rules-back" class="k-icon-button" type="button" aria-label="Back">${icon('arrow-left')}</button>
            </div>
            <div class="ko-rules-body">
              <img class="ko-mark is-left" src="${KNOCKOUT_MARK}" alt="Super Knockout" decoding="async">
              <h2 class="ko-promise">LAST ONE STANDING WINS.</h2>
              <p class="ko-intro">Twelve players bat the same balls at the same time. One wicket each. After every over the bottom totals are knocked out, until two are left for the final over.</p>
              <div class="ko-three">
                <span class="ko-card"><b>${KNOCKOUT.seats}</b><i>players</i></span>
                <span class="ko-card"><b class="is-red">1</b><i>wicket</i></span>
                <span class="ko-card"><b>${KNOCKOUT.cuts.length + 1}</b><i>overs</i></span>
              </div>
              <h3 class="ko-head">THE MATCH</h3>
              <ol class="ko-card ko-ladder">${LADDER.map(row => `
                <li${row.final ? ' class="is-final"' : ''}><span class="ko-over">${row.over}</span><span class="ko-bar" style="--w:${(row.left / most).toFixed(3)}"><b>${row.left}</b></span><span class="ko-note">${row.note}</span></li>`).join('')}
              </ol>
              <h3 class="ko-head">THE RULES</h3>
              <ol class="ko-card ko-rules">${RULES.map(([title, line], i) => `
                <li><b class="ko-n">${i + 1}</b><span><b>${title}</b><span>${line}</span></span></li>`).join('')}
              </ol>
              <h3 class="ko-head">WHILE YOU BAT</h3>
              <div class="ko-card ko-bat">
                <span class="ko-edge-demo" aria-hidden="true"></span>
                <span><b class="ko-see-red">SEE RED? SCORE.</b><span>Red edges mean this over ends you. The bar along the foot says how many you need.</span>
                <b class="ko-hold-line">Hold the scoreboard between balls to see everyone.</b></span>
              </div>
            </div>
          </div>
          <div class="ko-keys is-pinned">
            ${cta({ kind: 'primary', label: 'PRACTICE', id: 'ko-rules-quick', moving: true })}
          </div>
        </div>`;
}
