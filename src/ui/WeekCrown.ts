/**
 * What the Weekly Slogger leaves on a player (Figma "Weekly Leaderboard",
 * section AB): the count of weeks won and of finishes in the top three, kept
 * for good under the rung on My profile and on another player's; the week's
 * card on My profile; and the gold badge the reigning Slogger's face carries
 * for the one week, which `LiveMarks.ts` paints wherever a face names them.
 */
import type { ProfileWeekView } from '../game/week-view';
import { icon } from './Kit';
import { escape } from './Leaderboard';

const CROWN = new URL('../assets/entry/crown.svg', import.meta.url).href;

/** The gold badge, at a face's lower left: the live mark has the right, and a board's #1 the top. */
export const CROWN_MARK = '<i class="crown-mark" role="img" aria-label="Slogger of the Week"></i>';

/** 2× SLOGGER OF THE WEEK and TOP 3 ×5; a count of nought says nothing. */
export function honoursMarkup(count: { crowns?: number; top3?: number } | null | undefined): string {
  const crowns = count?.crowns ?? 0, top3 = count?.top3 ?? 0;
  if (!crowns && !top3) return '';
  return `<p class="wk-honours">${crowns ? `<span class="wk-honour"><i class="wk-crown-icon" aria-hidden="true"></i>${crowns}× SLOGGER OF THE WEEK</span>` : ''}${
    top3 ? `<span class="wk-honour is-top3">TOP 3 ×${top3}</span>` : ''}</p>`;
}

/** This week's race on My profile; a tap opens the weekly board. */
export function profileWeekMarkup(view: ProfileWeekView): string {
  return `<button id="mp-week-open" type="button" class="mp-news is-week">
      <span class="mp-week-crown" aria-hidden="true"><img src="${CROWN}" alt=""></span>
      <span class="mp-news-text"><b>WEEKLY SLOGGER</b><span class="mp-news-where">${escape(view.title)}</span>
        <small class="mp-week-five"><span aria-hidden="true">${Array.from({ length: view.of }, (_, i) => `<i${i < view.slots ? ' class="is-on"' : ''}></i>`).join('')}</span>${escape(view.line)}</small></span>${icon('chevron-right')}</button>`;
}
