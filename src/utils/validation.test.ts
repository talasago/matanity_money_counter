import { describe, it, expect } from 'vitest';
import {
  isValidRate,
  isValidDate,
  validateRate,
  validateStartDate,
} from './validation';

describe('validation utilities', () => {
  describe('isValidRate', () => {
    it('should return true for positive numbers', () => {
      expect(isValidRate(0.5)).toBe(true);
      expect(isValidRate(1)).toBe(true);
      expect(isValidRate(0.01)).toBe(true);
      expect(isValidRate(100)).toBe(true);
    });

    it('should return false for zero', () => {
      expect(isValidRate(0)).toBe(false);
    });

    it('should return false for negative numbers', () => {
      expect(isValidRate(-0.5)).toBe(false);
      expect(isValidRate(-1)).toBe(false);
    });

    it('should return false for NaN', () => {
      expect(isValidRate(NaN)).toBe(false);
    });

    it('should return false for Infinity', () => {
      expect(isValidRate(Infinity)).toBe(false);
    });

    it('should handle string inputs correctly', () => {
      expect(isValidRate('0.5')).toBe(true);
      expect(isValidRate('0')).toBe(false);
      expect(isValidRate('-1')).toBe(false);
      expect(isValidRate('abc')).toBe(false);
    });
  });

  describe('isValidDate', () => {
    it('should return true for past dates', () => {
      const pastDate = new Date();
      pastDate.setFullYear(pastDate.getFullYear() - 1);
      expect(isValidDate(pastDate)).toBe(true);
    });

    it('should return false for future dates', () => {
      const futureDate = new Date();
      futureDate.setFullYear(futureDate.getFullYear() + 1);
      expect(isValidDate(futureDate)).toBe(false);
    });

    it('should return false for invalid dates', () => {
      expect(isValidDate(new Date('invalid'))).toBe(false);
    });

    it('should accept dates that are very close to now but in the past', () => {
      const now = new Date();
      const oneSec = new Date(now.getTime() - 1000);
      expect(isValidDate(oneSec)).toBe(true);
    });
  });

  describe('validateRate', () => {
    it('should return valid result for positive numbers', () => {
      const result = validateRate(0.5);
      expect(result.valid).toBe(true);
      expect(result.error).toBeUndefined();
    });

    it('should return invalid result with error message for zero', () => {
      const result = validateRate(0);
      expect(result.valid).toBe(false);
      expect(result.error).toBe('有効な正の数値を入力してください');
    });

    it('should return invalid result with error message for negative numbers', () => {
      const result = validateRate(-1);
      expect(result.valid).toBe(false);
      expect(result.error).toBe('有効な正の数値を入力してください');
    });

    it('should return invalid result with error message for NaN', () => {
      const result = validateRate(NaN);
      expect(result.valid).toBe(false);
      expect(result.error).toBe('有効な正の数値を入力してください');
    });

    it('should handle string conversion', () => {
      const result = validateRate('0.5');
      expect(result.valid).toBe(true);
    });

    it('should handle non-numeric string input', () => {
      const result = validateRate('abc');
      expect(result.valid).toBe(false);
      expect(result.error).toBe('有効な正の数値を入力してください');
    });
  });

  describe('validateStartDate', () => {
    it('should return valid result for past dates', () => {
      const pastDate = new Date();
      pastDate.setFullYear(pastDate.getFullYear() - 1);
      const result = validateStartDate(pastDate);
      expect(result.valid).toBe(true);
      expect(result.error).toBeUndefined();
    });

    it('should return invalid result with error message for future dates', () => {
      const futureDate = new Date();
      futureDate.setFullYear(futureDate.getFullYear() + 1);
      const result = validateStartDate(futureDate);
      expect(result.valid).toBe(false);
      expect(result.error).toBe('最終月経日は現在より過去の日付を入力してください');
    });

    it('should return invalid result with error message for invalid dates', () => {
      const result = validateStartDate(new Date('invalid'));
      expect(result.valid).toBe(false);
      expect(result.error).toBe('最終月経日は現在より過去の日付を入力してください');
    });

    it('should handle string date inputs (ISO format)', () => {
      const pastDateStr = '2025-06-01';
      const result = validateStartDate(pastDateStr);
      expect(result.valid).toBe(true);
    });

    it('should handle invalid string date inputs', () => {
      const result = validateStartDate('invalid-date');
      expect(result.valid).toBe(false);
      expect(result.error).toBe('最終月経日は現在より過去の日付を入力してください');
    });

    it('should handle empty string', () => {
      const result = validateStartDate('');
      expect(result.valid).toBe(false);
      expect(result.error).toBe('最終月経日は現在より過去の日付を入力してください');
    });
  });
});
