import { describe, expect, it } from 'vitest';
import { calculateGlucoseStats } from '../src/services/reportService.js';
import {
  getLocalTodayString,
  getMonthToDateRange,
  getPreviousMonthRange,
  isFutureDate,
  isValidDateString,
} from '../src/utils/dateUtils.js';
import {
  createReadingSchema,
  updateReadingSchema,
} from '../src/validators/readingValidator.js';

describe('Date & Report Range Utilities', () => {
  it('validates YYYY-MM-DD dates and rejects invalid calendar dates', () => {
    expect(isValidDateString('2026-10-15')).toBe(true);
    expect(isValidDateString('2024-02-29')).toBe(true); // leap year
    expect(isValidDateString('2025-02-29')).toBe(false); // non-leap year
    expect(isValidDateString('2026-04-31')).toBe(false); // April has 30 days
    expect(isValidDateString('2026-13-01')).toBe(false);
    expect(isValidDateString('15-10-2026')).toBe(false);
  });

  it('computes month-to-date range from 1st of month through selected date', () => {
    expect(getMonthToDateRange('2026-10-15')).toEqual({
      startDate: '2026-10-01',
      endDate: '2026-10-15',
    });
  });

  it('computes previous month range for 30-day, 31-day, Jan rollover, and leap Feb', () => {
    expect(getPreviousMonthRange('2026-10-15')).toEqual({
      startDate: '2026-09-01',
      endDate: '2026-09-30',
    });
    expect(getPreviousMonthRange('2026-08-10')).toEqual({
      startDate: '2026-07-01',
      endDate: '2026-07-31',
    });
    expect(getPreviousMonthRange('2026-01-10')).toEqual({
      startDate: '2025-12-01',
      endDate: '2025-12-31',
    });
    expect(getPreviousMonthRange('2024-03-15')).toEqual({
      startDate: '2024-02-01',
      endDate: '2024-02-29',
    });
    expect(getPreviousMonthRange('2025-03-15')).toEqual({
      startDate: '2025-02-01',
      endDate: '2025-02-28',
    });
  });

  it('detects future dates accurately', () => {
    const fixedNow = new Date(2026, 9, 15, 10, 0, 0); // Oct 15, 2026 local
    expect(getLocalTodayString(fixedNow)).toBe('2026-10-15');
    expect(isFutureDate('2026-10-16', fixedNow)).toBe(true);
    expect(isFutureDate('2026-10-15', fixedNow)).toBe(false);
  });
});

describe('Report Statistics Calculations', () => {
  it('handles empty readings array', () => {
    expect(calculateGlucoseStats([])).toEqual({
      totalReadings: 0,
      highest: null,
      lowest: null,
      average: null,
    });
  });

  it('calculates highest, lowest, total, and rounds average to 1 decimal place', () => {
    const stats = calculateGlucoseStats([
      { value: 100 },
      { value: 135 },
      { value: 141 },
    ]);
    // (100 + 135 + 141) / 3 = 376 / 3 = 125.3333 -> 125.3
    expect(stats).toEqual({
      totalReadings: 3,
      highest: 141,
      lowest: 100,
      average: 125.3,
    });
  });
});

describe('Glucose Reading Validators', () => {
  const today = getLocalTodayString();

  it('accepts valid whole numbers between 40 and 600', () => {
    const res = createReadingSchema.safeParse({
      date: today,
      slot: 'Morning (fasting)',
      value: 112,
    });
    expect(res.success).toBe(true);
  });

  it('rejects empty glucose values with exact error message', () => {
    for (const emptyVal of ['', null, undefined]) {
      const res = createReadingSchema.safeParse({
        date: today,
        slot: 'Morning (fasting)',
        value: emptyVal,
      });
      expect(res.success).toBe(false);
      expect(res.error.issues[0].message).toBe('Please enter a glucose value.');
    }
  });

  it('rejects values below 40, above 600, and decimals with exact error message', () => {
    for (const invalidVal of [39, 601, 120.5, '115.2']) {
      const res = updateReadingSchema.safeParse({
        date: today,
        slot: 'After lunch',
        value: invalidVal,
      });
      expect(res.success).toBe(false);
      expect(res.error.issues[0].message).toBe(
        'Value must be between 40 and 600 mg/dl.'
      );
    }
  });

  it('rejects future dates with exact error message', () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowStr = getLocalTodayString(tomorrow);

    const res = createReadingSchema.safeParse({
      date: tomorrowStr,
      slot: 'Morning (fasting)',
      value: 110,
    });
    expect(res.success).toBe(false);
    expect(res.error.issues[0].message).toBe('Date cannot be in the future.');
  });
});
