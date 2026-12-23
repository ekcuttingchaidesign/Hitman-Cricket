import '../weekly-locker.css';
import { icon } from './Kit';
import { escape } from './Leaderboard';
import { ALL_BATS, ALL_OUTFITS, ready, type DressingRecord } from '../game/dressing';
import { DAYS_A_WEEK, NO_WEEKS, REWARDS, nextWeekly, rewardKept, rewardLent, rewardLine, rewardOf, rewardText, rewardsBy, type Reward } from '../game/week-rewards';

/**
 * The Weekly Slogger's rewards as the Dressing Room draws them (Figma section
 * 12B, `1768:14553`): the pieces the WEEKLY tab, the shelves and an unlock
 * share, and the Weekly Locker, all forty-one on one page behind the grid key.
 *
 * The three days a week are three stumps: a day batted stands one up, and the
 * third brings the bails and the week with it.
 */
const PICTURES = new URL('../assets/weekly/pictures.webp', import.meta.url).href;
/** The sheet's columns and rows (`scripts/weekly-pictures.mjs`), one picture a reward in the order they run. */
export const SHEET = { columns: 7, rows: 6 };

export const nameOf = (one: Pick<Reward, 'id'>) => (ALL_OUTFITS.find(kit => kit.id === one.id) ?? ALL_BATS.find(bat => bat.id === one.id))!.name;

/** A reward's small picture: its square of the sheet, a bat's drawn nearer on the locker's bigger tiles (`near`). */
export function rewardPicture(id: string, near = false): string {
  const at = REWARDS.findIndex(one => one.id === id), bat = REWARDS[at]?.shelf === 'bat';
  const x = at % SHEET.columns / (SHEET.columns - 1) * 100, y = Math.floor(at / SHEET.columns) / (SHEET.rows - 1) * 100;
  return `<span class="wl-pic${near && bat ? ' is-near' : ''}" aria-hidden="true"><i style="background-image:url('${PICTURES}');background-position:${x.toFixed(3)}% ${y.toFixed(3)}%"></i></span>`;
}

const CROWN = '<svg viewBox="0 0 24 16" aria-hidden="true"><path d="M2 14.5V3.2l5.2 4.6L12 1.2l4.8 6.6L22 3.2v11.3z" fill="currentColor"/></svg>';
export const crownIcon = (className = '') => `<span class="wl-crown${className ? ` ${className}` : ''}" aria-hidden="true">${CROWN}</span>`;
const TICK = '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="8" fill="currentColor"/><path d="M4.6 8.3l2.2 2.2 4.6-4.8" fill="none" stroke="#0B0F14" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const LOCK = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 7V5.5a3 3 0 0 1 6 0V7" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><rect x="3.5" y="7" width="9" height="6.5" rx="1.6" fill="currentColor"/></svg>';

/** The figure a reward stands at: weeks in orange, top threes in silver, weeks won in gold under a crown. */
export const plateMarkup = (one: Reward) =>
  `<span class="wl-plate is-${one.by}" aria-hidden="true">${one.by === 'crowns' ? CROWN : one.by === 'top3' ? '×' : ''}${one.of}</span>`;

/** Three stumps, one a day batted this week; the bails go on with the third. */
export function stumpsMarkup(days: number): string {
  const up = Math.max(0, Math.min(DAYS_A_WEEK, days));
  const stump = (i: number) => {
    const x = 8 + i * 24;
    return i < up
      ? `<g class="wl-stump"><rect x="${x}" y="12" width="12" height="62" rx="4" fill="#F2DDB6"/><rect x="${x}" y="12" width="5" height="62" rx="2.5" fill="#FFF6E6"/><rect x="${x}" y="22" width="12" height="4" fill="#ED7044"/><rect x="${x}" y="60" width="12" height="4" fill="#ED7044"/></g>`
      : `<rect x="${x + 1}" y="13" width="10" height="60" rx="4" fill="#ffffff0a" stroke="#6b7681" stroke-width="1.8" stroke-dasharray="5 4"/>`;
  };
  const bails = up === DAYS_A_WEEK ? '<g class="wl-bails"><rect x="8" y="5" width="28" height="7" rx="3.5" fill="#FFB23D"/><rect x="40" y="5" width="28" height="7" rx="3.5" fill="#FFB23D"/></g>' : '';
  return `<svg class="wl-stumps" viewBox="0 0 76 78" role="img" aria-label="${up} of ${DAYS_A_WEEK} days batted this week">${[0, 1, 2].map(stump).join('')}${bails}</svg>`;
}

/** How a reward stands with a player, for its tile and what is read out. */
export type RewardState = 'ready' | 'kept' | 'lent' | 'next' | 'locked';
export function stateOf(one: Reward, record: DressingRecord): RewardState {
  const counts = record.weekly ?? NO_WEEKS;
  if (ready(one.shelf, one.id, record)) return 'ready';
  if (rewardKept(one, counts)) return 'kept';
  if (rewardLent(one, counts)) return 'lent';
  return nextWeekly(counts) === one ? 'next' : 'locked';
}
export const SAID: Record<RewardState, string> = { ready: 'ready to unlock', kept: 'yours', lent: 'yours till Monday', next: 'next', locked: 'locked' };

const tile = (one: Reward, record: DressingRecord) => {
  const state = stateOf(one, record);
  const badge = state === 'kept' ? `<span class="wl-badge is-kept" aria-hidden="true">${TICK}</span>`
    : state === 'ready' ? '<span class="wl-badge is-ready" aria-hidden="true"></span>'
    : state === 'locked' && one.by === 'crowns' ? `<span class="wl-badge is-lock" aria-hidden="true">${LOCK}</span>` : '';
  return `<button type="button" class="wl-tile is-${state} by-${one.by}" data-id="${one.id}" aria-label="${escape(nameOf(one))}, ${SAID[state]}, ${escape(state === 'kept' ? rewardLine(one) : rewardText(one))}">${rewardPicture(one.id, true)}${plateMarkup(one)}${badge}</button>`;
};

/** The Weekly Locker: this week's three days and what they bring, then every reward by how it is won. In their week the reigning Slogger's own locker comes first. */
export function lockerMarkup(record: DressingRecord): string {
  const counts = record.weekly ?? NO_WEEKS, next = nextWeekly(counts);
  const week = `<div class="wl-week">${stumpsMarkup(counts.days)}<div class="wl-days"><span class="dr-eye">This week</span><b>${Math.min(DAYS_A_WEEK, counts.days)}<em> / ${DAYS_A_WEEK}</em></b><span>days batted</span></div>`
    + `${next ? `${icon('chevron-right')}${tile(next, record)}` : ''}</div>`;
  const section = (title: string, by: 'weeks' | 'top3') =>
    `<section class="wl-section by-${by}"><h3>${title}<b>${counts[by]}</b></h3><div class="wl-grid">${rewardsBy(by).map(one => tile(one, record)).join('')}</div></section>`;
  const champion = `<section class="wl-champion${counts.champion ? ' is-open' : ''}"><h3>${crownIcon()}Champion’s locker${counts.champion ? '<b>Till Monday</b>' : ''}</h3><div class="wl-grid">${rewardsBy('crowns').map(one => tile(one, record)).join('')}</div></section>`;
  const weeks = section('Weeks batted', 'weeks'), top3 = section('Top 3 finishes', 'top3');
  return counts.champion ? champion + week + weeks + top3 : week + weeks + top3 + champion;
}

/** The six in the champion's locker on Monday morning, small, the ones kept ticked. */
export function championRow(kept: number): string {
  return `<span class="wl-six">${rewardsBy('crowns').map(one => `<span class="wl-tile is-${one.of <= kept ? 'kept' : 'lent'} by-crowns">${rewardPicture(one.id, true)}${one.of <= kept ? `<span class="wl-badge is-kept" aria-hidden="true">${TICK}</span>` : ''}</span>`).join('')}</span>`;
}

export { rewardOf };
