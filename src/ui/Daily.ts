import { escape } from './Leaderboard';
import { pictureOf } from './NextUnlock';
import type { Challenge, Progress } from '../game/daily';

/**
 * The daily challenge as the screens show it (Figma "For game portals", v14,
 * the Portal / Daily challenge, Challenge chip and Target tab components): a
 * card on the cover, a chip under the scoreboard while batting, a card on the
 * end card in the career card's place, and the target on PLAY AGAIN.
 */
const FLAME = '<svg class="dc-flame" viewBox="0 0 24 24" aria-hidden="true"><path d="M12.6 2.2c.4 3.1-1.3 4.8-2.9 6.4-1.6 1.6-3.2 3.3-3.2 6.2A5.5 5.5 0 0 0 12 20.3a5.5 5.5 0 0 0 5.5-5.5c0-2.4-1.2-3.9-2.2-5.2-.3 1.3-1 2.1-1.9 2.4.5-3.6-.2-7.1-.8-9.8Z" fill="#FF7A1A"/><path d="M12.3 12.4c-1.5 1.2-2.6 2.3-2.6 4a2.4 2.4 0 0 0 4.8 0c0-1.5-.9-2.5-2.2-4Z" fill="#FFC93C"/></svg>';
const TARGET = '<svg class="dc-target" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="none" stroke="#FFC93C" stroke-width="2"/><circle cx="12" cy="12" r="6.4" fill="none" stroke="#FFC93C" stroke-width="2"/><circle cx="12" cy="12" r="3.2" fill="#D4142A"/><path d="M10.6 10.2c1 .9 1.8 2.2 1.9 3.8" stroke="#fff" stroke-width=".9" fill="none"/></svg>';
const TICK = '<svg class="dc-tick" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#3DDC84" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';

const streakPill = (streak: number) => streak > 0 ? `<span class="dc-streak" aria-label="${streak}-day streak">${FLAME}<b>${streak}</b></span>` : '';

/** On the cover, over PLAY (under HOW TO PLAY in landscape): today's, or done for today. */
export function coverDailyMarkup(challenge: Challenge, doneToday: boolean, streak: number): string {
  if (doneToday) {
    return `<div class="dc-card is-done" role="status"><span class="dc-tile">${TICK}</span>`
      + `<span class="dc-words"><span class="dc-eye">Done for today</span><b>Come back tomorrow</b></span>${streakPill(streak)}</div>`;
  }
  return `<div class="dc-card" role="status"><span class="dc-tile">${TARGET}</span>`
    + `<span class="dc-words"><span class="dc-eye">Today's challenge</span><b>${escape(challenge.title)}</b></span>${streakPill(streak)}</div>`;
}

/** Under the scoreboard while batting: the challenge in a word or two and a dot a step, green once done. */
export function dailyChipMarkup(challenge: Challenge, progress: Progress, doneToday: boolean): string {
  if (doneToday || progress.done) return `<span class="dc-chip is-done">${TICK}<b>CHALLENGE DONE</b></span>`;
  const steps = Math.min(challenge.of, 5);
  const lit = Math.floor(progress.now / challenge.of * steps);
  const dots = challenge.of <= 5
    ? `<span class="dc-dots">${Array.from({ length: steps }, (_, i) => `<i${i < lit ? ' class="is-lit"' : ''}></i>`).join('')}</span>`
    : `<span class="dc-count">${progress.now}/${challenge.of}</span>`;
  return `<span class="dc-chip${progress.gone ? ' is-gone' : ''}">${TARGET}<b>TODAY · ${escape(challenge.chip)}</b>${dots}</span>`;
}

export interface DailyResult {
  challenge: Challenge;
  progress: Progress;
  /** Done today, in this innings or before it. */
  done: boolean;
  streak: number;
  week: readonly { done: boolean; today: boolean }[];
  /** What one more day brings, or null. */
  reward: { key: string; name: string } | null;
  /** How far this was, in words: "2 more sixes". */
  left: string;
}

const LETTERS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

/** On the end card, in the career card's place: done (the week, the streak, tomorrow) or not yet (how far, and go again). */
export function dailyResultMarkup(r: DailyResult): string {
  if (!r.done) {
    const share = Math.max(0, Math.min(1, r.progress.now / r.challenge.of));
    const line = r.progress.gone ? 'Not this innings. Try again!' : `${r.left}. One more innings?`;
    return `<div class="dc-result is-open" style="--share:${Math.round(share * 1000) / 10}%">`
      + `<span class="dc-eye">Today's challenge</span>${streakPill(r.streak)}`
      + `<b class="dc-title">${escape(r.challenge.title)}</b>`
      + `<span class="dc-togo">${escape(line)}</span><span class="dc-count">${r.progress.now} / ${r.challenge.of}</span>`
      + `<span class="dc-bar" aria-hidden="true"><i></i></span></div>`;
  }
  const week = r.week.map((d, i) => `<i class="${d.done ? 'is-done' : ''}${d.today ? ' is-today' : ''}">${LETTERS[i]}</i>`).join('');
  const picture = r.reward ? pictureOf(r.reward.key.startsWith('kit:') ? 'kit' : 'bat', r.reward.key.slice(4)) : '';
  const tomorrow = r.reward
    ? `<span class="dc-next"><span class="dc-next-tile">${picture ? `<img src="${picture}" alt="">` : ''}</span>`
      + `<span class="dc-next-words"><span class="dc-eye">Tomorrow · day ${r.streak + 1} of your streak</span><b>Do it again to unlock ${escape(r.reward.name)}</b></span></span>`
    : `<span class="dc-next is-plain"><span class="dc-next-words"><span class="dc-eye">Tomorrow</span><b>A new challenge at midnight. Keep the streak going</b></span></span>`;
  return `<div class="dc-result is-done">`
    + `<span class="dc-eye">Challenge done</span>${streakPill(r.streak)}`
    + `<b class="dc-title">${escape(r.challenge.title)} ${TICK}</b>`
    + `<span class="dc-week" aria-label="This week">${week}<em>${r.streak}-day streak</em></span>${tomorrow}</div>`;
}

/** The tab on top of PLAY AGAIN: the score to beat next innings. */
export const targetTabMarkup = (target: number, best: number) => `<span class="tg-tab" aria-hidden="true"><b>TARGET</b><em>${target}</em><span>${target === best + 1 ? 'one more than your best' : 'to set your best'}</span></span>`;
