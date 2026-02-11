import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useStorage } from './useStorage';

describe('useStorage Hook', () => {
  beforeEach(() => {
    // localStorage モックをクリア
    localStorage.clear();
  });

  afterEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  describe('loadConfig', () => {
    it('should return null when localStorage is empty', () => {
      const { result } = renderHook(() => useStorage());
      const config = result.current.loadConfig();
      expect(config).toBeNull();
    });

    it('should return null when only rate is stored', () => {
      localStorage.setItem('maternity_counter_rate', JSON.stringify(0.5));
      const { result } = renderHook(() => useStorage());
      const config = result.current.loadConfig();
      expect(config).toBeNull();
    });

    it('should return null when only startDate is stored', () => {
      localStorage.setItem('maternity_counter_start_date', '2025-06-01T00:00:00.000Z');
      const { result } = renderHook(() => useStorage());
      const config = result.current.loadConfig();
      expect(config).toBeNull();
    });

    it('should load config when both rate and startDate are stored', () => {
      const rate = 0.5;
      const startDate = '2025-06-01T00:00:00.000Z';
      localStorage.setItem('maternity_counter_rate', JSON.stringify(rate));
      localStorage.setItem('maternity_counter_start_date', startDate);

      const { result } = renderHook(() => useStorage());
      const config = result.current.loadConfig();

      expect(config).not.toBeNull();
      expect(config?.rate).toBe(rate);
      expect(config?.startDate).toBe(startDate);
    });

    it('should return null when rate is invalid JSON', () => {
      localStorage.setItem('maternity_counter_rate', 'invalid-json');
      localStorage.setItem('maternity_counter_start_date', '2025-06-01T00:00:00.000Z');

      const { result } = renderHook(() => useStorage());
      const config = result.current.loadConfig();

      expect(config).toBeNull();
    });

    it('should handle decimal rate correctly', () => {
      const rate = 0.75;
      const startDate = '2025-06-01T00:00:00.000Z';
      localStorage.setItem('maternity_counter_rate', JSON.stringify(rate));
      localStorage.setItem('maternity_counter_start_date', startDate);

      const { result } = renderHook(() => useStorage());
      const config = result.current.loadConfig();

      expect(config?.rate).toBe(0.75);
    });
  });

  describe('saveRate', () => {
    it('should save rate to localStorage as JSON', () => {
      const { result } = renderHook(() => useStorage());
      act(() => {
        result.current.saveRate(0.5);
      });

      const stored = localStorage.getItem('maternity_counter_rate');
      expect(stored).toBe('0.5');
      expect(JSON.parse(stored!)).toBe(0.5);
    });

    it('should save decimal rate correctly', () => {
      const { result } = renderHook(() => useStorage());
      act(() => {
        result.current.saveRate(0.25);
      });

      const stored = localStorage.getItem('maternity_counter_rate');
      expect(JSON.parse(stored!)).toBe(0.25);
    });

    it('should overwrite existing rate', () => {
      localStorage.setItem('maternity_counter_rate', JSON.stringify(0.5));

      const { result } = renderHook(() => useStorage());
      act(() => {
        result.current.saveRate(0.3);
      });

      const stored = localStorage.getItem('maternity_counter_rate');
      expect(JSON.parse(stored!)).toBe(0.3);
    });

    it('should throw error when localStorage is unavailable', () => {
      const { result } = renderHook(() => useStorage());

      // localStorage を無効にする
      const originalSetItem = Storage.prototype.setItem;
      Storage.prototype.setItem = vi.fn(() => {
        throw new Error('QuotaExceededError');
      });

      expect(() => {
        act(() => {
          result.current.saveRate(0.5);
        });
      }).toThrow('設定を保存できませんでした');

      Storage.prototype.setItem = originalSetItem;
    });
  });

  describe('saveStartDate', () => {
    it('should save startDate to localStorage in ISO 8601 format', () => {
      const date = new Date('2025-06-01T00:00:00.000Z');
      const { result } = renderHook(() => useStorage());

      act(() => {
        result.current.saveStartDate(date);
      });

      const stored = localStorage.getItem('maternity_counter_start_date');
      expect(stored).toBe('2025-06-01T00:00:00.000Z');
    });

    it('should save current date in ISO format', () => {
      const now = new Date();
      const { result } = renderHook(() => useStorage());

      act(() => {
        result.current.saveStartDate(now);
      });

      const stored = localStorage.getItem('maternity_counter_start_date');
      expect(stored).toBe(now.toISOString());
    });

    it('should overwrite existing startDate', () => {
      localStorage.setItem('maternity_counter_start_date', '2025-01-01T00:00:00.000Z');

      const newDate = new Date('2025-06-01T00:00:00.000Z');
      const { result } = renderHook(() => useStorage());

      act(() => {
        result.current.saveStartDate(newDate);
      });

      const stored = localStorage.getItem('maternity_counter_start_date');
      expect(stored).toBe('2025-06-01T00:00:00.000Z');
    });

    it('should throw error when localStorage is unavailable', () => {
      const date = new Date('2025-06-01T00:00:00.000Z');
      const { result } = renderHook(() => useStorage());

      // localStorage を無効にする
      const originalSetItem = Storage.prototype.setItem;
      Storage.prototype.setItem = vi.fn(() => {
        throw new Error('QuotaExceededError');
      });

      expect(() => {
        act(() => {
          result.current.saveStartDate(date);
        });
      }).toThrow('設定を保存できませんでした');

      Storage.prototype.setItem = originalSetItem;
    });
  });

  describe('integration', () => {
    it('should save and load rate and startDate together', () => {
      const rate = 0.5;
      const date = new Date('2025-06-01T00:00:00.000Z');

      const { result } = renderHook(() => useStorage());

      act(() => {
        result.current.saveRate(rate);
        result.current.saveStartDate(date);
      });

      const config = result.current.loadConfig();

      expect(config?.rate).toBe(rate);
      expect(config?.startDate).toBe('2025-06-01T00:00:00.000Z');
    });

    it('should handle clearing and re-saving', () => {
      const rate = 0.5;
      const date = new Date('2025-06-01T00:00:00.000Z');

      const { result } = renderHook(() => useStorage());

      // 最初の保存
      act(() => {
        result.current.saveRate(rate);
        result.current.saveStartDate(date);
      });

      let config = result.current.loadConfig();
      expect(config).not.toBeNull();

      // クリア
      localStorage.clear();

      config = result.current.loadConfig();
      expect(config).toBeNull();

      // 再保存
      act(() => {
        result.current.saveRate(0.3);
        result.current.saveStartDate(new Date('2025-12-01T00:00:00.000Z'));
      });

      config = result.current.loadConfig();
      expect(config?.rate).toBe(0.3);
      expect(config?.startDate).toBe('2025-12-01T00:00:00.000Z');
    });
  });
});
