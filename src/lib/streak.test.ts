import { describe, expect, it } from 'vitest';
import { dateKey, streak, week } from './streak.ts';

const now = new Date(2026, 2, 1, 23, 30); // 1 March, late in the evening

describe('streak', () => {
  it.each([
    ['nothing yet', [], 0],
    ['only today', ['2026-03-01'], 1],
    ['across a month end', ['2026-02-27', '2026-02-28', '2026-03-01'], 3],
    ['yesterday, with today still open', ['2026-02-27', '2026-02-28'], 2],
    ['broken two days ago', ['2026-02-26', '2026-02-27'], 0],
    ['a gap in the middle', ['2026-02-26', '2026-02-28', '2026-03-01'], 2],
    ['days out of order', ['2026-03-01', '2026-02-28'], 2],
  ])('%s', (_, days, expected) => {
    expect(streak(days, now)).toBe(expected);
  });

  it('uses the local day, even just before midnight', () => {
    expect(dateKey(now)).toBe('2026-03-01');
  });
});

describe('week', () => {
  it('ends today and marks the days learned', () => {
    const days = week(['2026-02-28'], now);
    expect(days.map((d) => d.key)).toEqual(['2026-02-23', '2026-02-24', '2026-02-25', '2026-02-26', '2026-02-27', '2026-02-28', '2026-03-01']);
    expect(days.filter((d) => d.learned).map((d) => d.key)).toEqual(['2026-02-28']);
    expect(days.at(-1)!.today).toBe(true);
  });
});
