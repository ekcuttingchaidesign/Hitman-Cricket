import { describe, expect, it } from 'vitest';
import {
  CHALLENGES, EMPTY_DAILY, challengeOf, dayOf, leftOf, markDone, nextReward, shiftDay, streakOf, targetOf, weekOf, type DailyBall,
} from '../src/game/daily';

/** The portal's daily challenge (Figma "For game portals", v14). */
const balls = (...runs: (number | 'W')[]): DailyBall[] => runs.map(r => ({ runs: r === 'W' ? 0 : r, isWicket: r === 'W' }));
const of = (id: string) => CHALLENGES.find(c => c.id === id)!;

describe('the day and its challenge', () => {
  it('is the same challenge for a date wherever it is asked, a weekday from the weekday pool and a weekend from the weekend one', () => {
    expect(challengeOf('2026-12-09').id).toBe(challengeOf('2026-12-09').id);
    const weekdays = new Set(['sixes3', 'runs40', 'fours5', 'firstOverSix', 'noWicket', 'sixesInARow', 'over15']);
    const weekend = new Set(['runs60', 'sixes5', 'lastTwo25']);
    for (let d = 0; d < 28; d++) {
      const day = shiftDay('2026-12-07', d), sat = d % 7 === 5 || d % 7 === 6;
      expect((sat ? weekend : weekdays).has(challengeOf(day).id)).toBe(true);
    }
  });

  it('writes a date as the player\'s own day, and steps over a month\'s end', () => {
    expect(dayOf(new Date(2026, 11, 9, 23, 59))).toBe('2026-12-09');
    expect(shiftDay('2026-12-31', 1)).toBe('2027-01-01');
    expect(shiftDay('2026-03-01', -1)).toBe('2026-02-28');
  });
});

describe('the challenges', () => {
  it('counts sixes, runs and fours', () => {
    expect(of('sixes3').progress(balls(6, 1, 6), 30)).toEqual({ now: 2, done: false });
    expect(of('sixes3').progress(balls(6, 1, 6, 0, 6), 30)).toEqual({ now: 3, done: true });
    expect(of('runs40').progress(balls(6, 6, 6, 6, 6, 6, 4), 30).done).toBe(true);
    expect(of('fours5').progress(balls(4, 4, 4, 4), 30)).toEqual({ now: 4, done: false });
  });

  it('wants its six inside the first over, and says when that has gone', () => {
    expect(of('firstOverSix').progress(balls(0, 0, 0, 0, 0, 6), 30).done).toBe(true);
    expect(of('firstOverSix').progress(balls(0, 0, 0, 0, 0, 0, 6), 30)).toMatchObject({ done: false, gone: true });
  });

  it('wants every ball batted without a wicket, and is gone with the first', () => {
    const clean = balls(...Array<number>(30).fill(1));
    expect(of('noWicket').progress(clean, 30).done).toBe(true);
    expect(of('noWicket').progress(clean.slice(0, 29), 30).done).toBe(false);
    expect(of('noWicket').progress(balls(1, 'W'), 30)).toMatchObject({ done: false, gone: true });
  });

  it('wants two sixes one after the other, and fifteen inside one over of six', () => {
    expect(of('sixesInARow').progress(balls(6, 1, 6), 30).done).toBe(false);
    expect(of('sixesInARow').progress(balls(1, 6, 6), 30).done).toBe(true);
    expect(of('over15').progress(balls(1, 1, 1, 1, 6, 4, 6, 6), 30).done).toBe(false);
    expect(of('over15').progress(balls(6, 6, 4, 0, 0, 0), 30).done).toBe(true);
  });

  it('counts the last two overs only from where they start', () => {
    const early = balls(...Array<number>(18).fill(6), ...Array<number>(12).fill(1));
    expect(of('lastTwo25').progress(early, 30)).toMatchObject({ now: 12, done: false, gone: true });
    const late = balls(...Array<number>(18).fill(0), 6, 6, 6, 1, 1, 0);
    expect(of('lastTwo25').progress(late, 30).done).toBe(false);
    expect(of('lastTwo25').progress([...late, ...balls(6)], 30).done).toBe(true);
  });

  it('says what is left in the challenge\'s own words', () => {
    expect(leftOf(of('sixes3'), { now: 1, done: false })).toBe('2 more sixes');
    expect(leftOf(of('runs40'), { now: 39, done: false })).toBe('1 more run');
  });
});

describe('the streak', () => {
  it('counts days in a row up to today, or up to yesterday while today is still to do', () => {
    const state = { done: ['2026-12-07', '2026-12-08'], granted: [] };
    expect(streakOf(state, '2026-12-09')).toBe(2);
    expect(streakOf(markDone(state, '2026-12-09').state, '2026-12-09')).toBe(3);
  });

  it('starts again from nought after a missed day: no free miss', () => {
    const state = { done: ['2026-12-05', '2026-12-06', '2026-12-07'], granted: [] };
    expect(streakOf(state, '2026-12-09')).toBe(0);
    expect(markDone(state, '2026-12-09').streak).toBe(1);
  });

  it('gives Electric at three days and Reign at seven, each once', () => {
    let state = EMPTY_DAILY, granted: string[] = [];
    for (let d = 0; d < 8; d++) { const r = markDone(state, shiftDay('2026-12-01', d)); state = r.state; granted.push(...r.granted.map(k => `${d + 1}:${k}`)); }
    expect(granted).toEqual(['3:kit:electric', '7:bat:reign']);
    expect(markDone(state, '2026-12-08').granted).toEqual([]);
  });

  it('names tomorrow\'s reward only where it is one day off and not had', () => {
    expect(nextReward(2, () => false)?.name).toBe('Electric');
    expect(nextReward(2, key => key === 'kit:electric')).toBeNull();
    expect(nextReward(3, () => false)).toBeNull();
    expect(nextReward(6, () => false)?.name).toBe('Reign');
  });

  it('lays the week out Monday to Sunday with today marked', () => {
    const week = weekOf({ done: ['2026-12-07', '2026-12-09'], granted: [] }, '2026-12-09');
    expect(week.map(d => d.day)).toEqual(['2026-12-07', '2026-12-08', '2026-12-09', '2026-12-10', '2026-12-11', '2026-12-12', '2026-12-13']);
    expect(week.map(d => d.done)).toEqual([true, false, true, false, false, false, false]);
    expect(week.findIndex(d => d.today)).toBe(2);
  });
});

describe('the target to beat', () => {
  it('is one more than the best, and never under twenty', () => {
    expect(targetOf(87)).toBe(88);
    expect(targetOf(4)).toBe(20);
  });
});
