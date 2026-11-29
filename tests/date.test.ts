import { describe, expect, it } from 'vitest';
import { addDays, fromDateKey, secondsToClock, startOfWeek, toDateKey, todayISO } from '../src/lib/date';

describe('date utilities', () => {
  it('round-trips date keys', () => {
    expect(toDateKey(fromDateKey('2026-11-29'))).toBe('2026-11-29');
    expect(fromDateKey('2026-11-29').getDate()).toBe(29);
  });

  it('adds days across month and year boundaries', () => {
    expect(addDays('2026-01-31', 1)).toBe('2026-02-01');
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
  });

  it('starts weeks on Monday', () => {
    expect(startOfWeek('2026-11-29')).toBe('2026-11-23');
    expect(startOfWeek('2026-11-23')).toBe('2026-11-23');
  });

  it('formats seconds as a countdown', () => {
    expect(secondsToClock(1500)).toBe('25:00');
    expect(secondsToClock(59)).toBe('00:59');
    expect(secondsToClock(-3)).toBe('00:00');
  });

  it('produces an ISO date key for today', () => {
    expect(todayISO()).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});
