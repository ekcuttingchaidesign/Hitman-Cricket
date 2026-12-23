import { describe, expect, it } from 'vitest';
import { diwaliOn } from '../src/game/diwali';
import { DIWALI_SIX_MS } from '../src/scene/diwaliSix';
import { CUES } from '../src/scene/arena';

const DIWALI_WEEK = Date.parse('2026-11-08T20:00:00+05:30');
const LAST_MINUTE = Date.parse('2026-11-11T12:29:00+05:30');
const AFTER_DIWALI = Date.parse('2026-11-11T12:30:00+05:30');

describe('Diwali week', () => {
  it('is Diwali week to the end of 11 November in India, and not after', () => {
    expect(diwaliOn(DIWALI_WEEK)).toBe(true);
    expect(diwaliOn(LAST_MINUTE)).toBe(true);
    expect(diwaliOn(AFTER_DIWALI)).toBe(false);
  });
});

describe('the Diwali six on the big screen', () => {
  it('lasts exactly the six\'s moment, so the screen hands back to the score on time', () => {
    expect(DIWALI_SIX_MS).toBe(CUES.six.ms);
  });
});
