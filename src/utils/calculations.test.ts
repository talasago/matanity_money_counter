import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  calculateElapsedSeconds,
  calculateMoneyFromElapsed,
  calculatePregnancyWeeks,
  calculateFutureDate,
  calculateInitialMoney,
  predictFutureMoney,
} from './calculations';

describe('Calculation Utilities', () => {
  // テスト用の基準日時
  let baseDate: Date;

  beforeEach(() => {
    // テスト時刻を固定する
    baseDate = new Date('2025-06-01T00:00:00.000Z');
    vi.useFakeTimers();
    vi.setSystemTime(baseDate);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe('calculateElapsedSeconds', () => {
    it('should return 0 for the same date', () => {
      const elapsed = calculateElapsedSeconds(baseDate);
      expect(elapsed).toBe(0);
    });

    it('should return positive seconds for past dates', () => {
      const pastDate = new Date('2025-05-01T00:00:00.000Z');
      const elapsed = calculateElapsedSeconds(pastDate);
      expect(elapsed).toBeGreaterThan(0);
    });

    it('should calculate seconds correctly for 1 day', () => {
      const oneDayAgo = new Date(baseDate.getTime() - 24 * 60 * 60 * 1000);
      const elapsed = calculateElapsedSeconds(oneDayAgo);
      expect(elapsed).toBe(24 * 60 * 60);
    });

    it('should calculate seconds correctly for 1 week', () => {
      const oneWeekAgo = new Date(baseDate.getTime() - 7 * 24 * 60 * 60 * 1000);
      const elapsed = calculateElapsedSeconds(oneWeekAgo);
      expect(elapsed).toBe(7 * 24 * 60 * 60);
    });

    it('should handle different timezones by using UTC', () => {
      const date1 = new Date('2025-06-01T00:00:00.000Z');
      const date2 = new Date('2025-06-02T00:00:00.000Z');
      const elapsed = calculateElapsedSeconds(date1);
      const elapsed2 = calculateElapsedSeconds(date2);
      expect(Math.abs(elapsed - elapsed2)).toBeLessThan(24 * 60 * 60 + 1); // Allow 1 second margin
    });
  });

  describe('calculateMoneyFromElapsed', () => {
    it('should return 0 for 0 seconds', () => {
      const money = calculateMoneyFromElapsed(0, 0.5);
      expect(money).toBe(0);
    });

    it('should calculate money correctly for 1 hour', () => {
      const oneHourSeconds = 60 * 60;
      const rate = 0.5;
      const money = calculateMoneyFromElapsed(oneHourSeconds, rate);
      expect(money).toBe(oneHourSeconds * rate);
    });

    it('should calculate money correctly for 1 day', () => {
      const oneDaySeconds = 24 * 60 * 60;
      const rate = 0.5;
      const money = calculateMoneyFromElapsed(oneDaySeconds, rate);
      expect(money).toBe(oneDaySeconds * rate);
    });

    it('should handle decimal rates', () => {
      const seconds = 100;
      const rate = 0.25;
      const money = calculateMoneyFromElapsed(seconds, rate);
      expect(money).toBe(25);
    });

    it('should handle high rates', () => {
      const seconds = 100;
      const rate = 100;
      const money = calculateMoneyFromElapsed(seconds, rate);
      expect(money).toBe(10000);
    });
  });

  describe('calculatePregnancyWeeks', () => {
    it('should return 0 for today', () => {
      const weeks = calculatePregnancyWeeks(baseDate);
      expect(weeks).toBe(0);
    });

    it('should return 1 for 7 days ago', () => {
      const oneWeekAgo = new Date(baseDate.getTime() - 7 * 24 * 60 * 60 * 1000);
      const weeks = calculatePregnancyWeeks(oneWeekAgo);
      expect(weeks).toBe(1);
    });

    it('should return 4 for 4 weeks (28 days) ago', () => {
      const fourWeeksAgo = new Date(baseDate.getTime() - 4 * 7 * 24 * 60 * 60 * 1000);
      const weeks = calculatePregnancyWeeks(fourWeeksAgo);
      expect(weeks).toBe(4);
    });

    it('should return 40 for 280 days ago (40 weeks)', () => {
      const fortyWeeksAgo = new Date(baseDate.getTime() - 40 * 7 * 24 * 60 * 60 * 1000);
      const weeks = calculatePregnancyWeeks(fortyWeeksAgo);
      expect(weeks).toBe(40);
    });

    it('should return 41 for 41 weeks (post-due date)', () => {
      const fortyOneWeeksAgo = new Date(baseDate.getTime() - 41 * 7 * 24 * 60 * 60 * 1000);
      const weeks = calculatePregnancyWeeks(fortyOneWeeksAgo);
      expect(weeks).toBe(41);
    });

    it('should round down for partial weeks', () => {
      // 8 days ago (1 week + 1 day)
      const eightDaysAgo = new Date(baseDate.getTime() - 8 * 24 * 60 * 60 * 1000);
      const weeks = calculatePregnancyWeeks(eightDaysAgo);
      expect(weeks).toBe(1);
    });
  });

  describe('calculateFutureDate', () => {
    it('should return the same date for 0 weeks ahead', () => {
      const futureDate = calculateFutureDate(baseDate, 0);
      expect(futureDate.toISOString()).toBe(baseDate.toISOString());
    });

    it('should return 7 days later for 1 week ahead', () => {
      const futureDate = calculateFutureDate(baseDate, 1);
      const expected = new Date(baseDate.getTime() + 7 * 24 * 60 * 60 * 1000);
      expect(futureDate.toISOString()).toBe(expected.toISOString());
    });

    it('should return 14 days later for 2 weeks ahead', () => {
      const futureDate = calculateFutureDate(baseDate, 2);
      const expected = new Date(baseDate.getTime() + 2 * 7 * 24 * 60 * 60 * 1000);
      expect(futureDate.toISOString()).toBe(expected.toISOString());
    });

    it('should return 280 days later for 40 weeks ahead (delivery date)', () => {
      const futureDate = calculateFutureDate(baseDate, 40);
      const expected = new Date(baseDate.getTime() + 40 * 7 * 24 * 60 * 60 * 1000);
      expect(futureDate.toISOString()).toBe(expected.toISOString());
    });
  });

  describe('calculateInitialMoney', () => {
    it('should return 0 for today', () => {
      const money = calculateInitialMoney(baseDate, 0.5);
      expect(money).toBe(0);
    });

    it('should calculate money for past date', () => {
      const oneWeekAgo = new Date(baseDate.getTime() - 7 * 24 * 60 * 60 * 1000);
      const rate = 0.5;
      const money = calculateInitialMoney(oneWeekAgo, rate);
      const expectedSeconds = 7 * 24 * 60 * 60;
      expect(money).toBe(expectedSeconds * rate);
    });

    it('should handle high rates', () => {
      const oneDayAgo = new Date(baseDate.getTime() - 24 * 60 * 60 * 1000);
      const rate = 100;
      const money = calculateInitialMoney(oneDayAgo, rate);
      const expectedSeconds = 24 * 60 * 60;
      expect(money).toBe(expectedSeconds * rate);
    });
  });

  describe('predictFutureMoney', () => {
    it('should predict money for 1 week ahead', () => {
      const oneDayAgo = new Date(baseDate.getTime() - 24 * 60 * 60 * 1000);
      const rate = 0.5;
      const futureDate = calculateFutureDate(oneDayAgo, 1);

      const predicted = predictFutureMoney(oneDayAgo, rate, 1);
      const expected = calculateMoneyFromElapsed(
        calculateElapsedSeconds(oneDayAgo) + 7 * 24 * 60 * 60,
        rate
      );

      expect(predicted).toBe(expected);
    });

    it('should predict money for 2 weeks ahead', () => {
      const twoDaysAgo = new Date(baseDate.getTime() - 2 * 24 * 60 * 60 * 1000);
      const rate = 1.0;
      const predicted = predictFutureMoney(twoDaysAgo, rate, 2);

      const expectedSeconds = calculateElapsedSeconds(twoDaysAgo) + 2 * 7 * 24 * 60 * 60;
      expect(predicted).toBe(expectedSeconds);
    });

    it('should predict money for 40 weeks ahead (delivery)', () => {
      const startDate = new Date(baseDate.getTime() - 10 * 24 * 60 * 60 * 1000);
      const rate = 0.5;
      const predicted = predictFutureMoney(startDate, rate, 40);

      const expectedSeconds = calculateElapsedSeconds(startDate) + 40 * 7 * 24 * 60 * 60;
      const expectedMoney = expectedSeconds * rate;

      expect(predicted).toBe(expectedMoney);
    });

    it('should handle 0 weeks ahead', () => {
      const oneDayAgo = new Date(baseDate.getTime() - 24 * 60 * 60 * 1000);
      const rate = 0.5;
      const predicted = predictFutureMoney(oneDayAgo, rate, 0);

      const expected = calculateInitialMoney(oneDayAgo, rate);
      expect(predicted).toBe(expected);
    });
  });
});
