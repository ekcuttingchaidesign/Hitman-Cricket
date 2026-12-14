import { describe, expect, it } from 'vitest';
import { STARTER, STARTER_TRIES, playedAsAsked, starterOutcome } from '../src/game/starter';
import type { ShotOutcome } from '../src/game/types';

const outcome = (over: Partial<ShotOutcome> = {}): ShotOutcome => ({
  runs: 1, isWicket: false, quality: .5, feedback: '1 RUN', timingGrade: 'OK', timingDeltaMs: 40,
  compatibility: 1, madeBatContact: true, aerial: false, ...over,
});

describe('the portal starter balls', () => {
  it('are a straight drive, a cover drive, a pull and then the charge, in that order', () => {
    expect(STARTER.map(step => step.shots[0])).toEqual(['STRAIGHT', 'COVER_LONG_OFF', 'LEG', 'STRAIGHT']);
    expect(STARTER[2].style).toBe('SHORT');
    expect(STARTER.filter(step => step.charge)).toHaveLength(1);
    expect(STARTER[3].charge).toBe(true);
    expect(STARTER[3].shots).toEqual(['STRAIGHT', 'LONG_ON', 'COVER_LONG_OFF']);
    expect(STARTER[3].pays('POOR')).toBe(6);
    expect(STARTER_TRIES).toBeGreaterThan(1);
  });

  it('pay the first ball six for perfect timing and four otherwise', () => {
    expect(STARTER[0].pays('PERFECT')).toBe(6);
    expect(STARTER[0].pays('GOOD')).toBe(4);
    expect(STARTER[0].pays('POOR')).toBe(4);
    expect(STARTER[1].pays('POOR')).toBe(4);
    expect(STARTER[2].pays('OK')).toBe(6);
  });

  it('count only the stroke asked for, and only when it found the ball', () => {
    expect(playedAsAsked(STARTER[1], 'COVER_LONG_OFF', 'OK')).toBe(true);
    expect(playedAsAsked(STARTER[1], 'STRAIGHT', 'PERFECT')).toBe(false);
    expect(playedAsAsked(STARTER[2], 'LEG', 'MISS')).toBe(false);
    expect(playedAsAsked(STARTER[2], 'HOOK', 'GOOD')).toBe(true);
  });

  it('take the first resolution worth what the step pays', () => {
    let n = 0;
    const tries = [outcome({ runs: 2 }), outcome({ runs: 6, isWicket: true }), outcome({ runs: 6, feedback: 'SIX!' })];
    const result = starterOutcome(STARTER[2], outcome({ isWicket: true }), 'LEG', 'POOR', () => tries[n++ % tries.length], 30);
    expect(result.paid).toBe(true);
    expect(result.outcome.runs).toBe(6);
    expect(result.outcome.isWicket).toBe(false);
  });

  it('set the runs when no resolution pays, and is never a wicket', () => {
    const result = starterOutcome(STARTER[1], outcome({ runs: 0, isWicket: true }), 'COVER_LONG_OFF', 'POOR', () => outcome({ runs: 1 }), 30);
    expect(result.paid).toBe(true);
    expect(result.outcome).toMatchObject({ runs: 4, isWicket: false, feedback: 'FOUR!' });
  });

  it('turn a wicket into a ball beaten when the stroke was not the one asked for', () => {
    const result = starterOutcome(STARTER[0], outcome({ runs: 0, isWicket: true, wicketType: 'BOWLED' }), 'SQUARE_CUT', 'GOOD', () => outcome(), 30);
    expect(result.paid).toBe(false);
    expect(result.outcome).toMatchObject({ runs: 0, isWicket: false, madeBatContact: false });
    const left = starterOutcome(STARTER[0], outcome({ runs: 0, isWicket: true }), null, 'MISS', () => outcome(), 30);
    expect(left.outcome.isWicket).toBe(false);
  });

  it('leave a ball not played as asked as it was when it was not a wicket', () => {
    const real = outcome({ runs: 2 });
    expect(starterOutcome(STARTER[0], real, 'COVER_LONG_OFF', 'GOOD', () => outcome({ runs: 6 }), 30)).toEqual({ outcome: real, paid: false });
  });
});
