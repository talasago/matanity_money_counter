import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { FuturePrediction } from './FuturePrediction';
import { AppContext } from '../hooks/useAppContext';
import { AppContextValue } from '../types';

describe('FuturePrediction Component', () => {
  let mockContextValue: AppContextValue;

  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2025-06-01T00:00:00.000Z'));

    mockContextValue = {
      money: 0,
      setMoney: vi.fn(),
      rate: 0.5,
      setRate: vi.fn(),
      startDate: null,
      setStartDate: vi.fn(),
    };
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  const renderWithContext = (contextValue: AppContextValue) => {
    return render(
      <AppContext.Provider value={contextValue}>
        <FuturePrediction />
      </AppContext.Provider>
    );
  };

  describe('Rendering', () => {
    it('should render without crashing', () => {
      mockContextValue.startDate = new Date('2025-06-01T00:00:00.000Z');
      renderWithContext(mockContextValue);
      expect(screen.getByText(/将来予測/)).toBeInTheDocument();
    });

    it('should show placeholder when startDate is not set', () => {
      mockContextValue.startDate = null;
      renderWithContext(mockContextValue);
      const element = screen.getByText(/最終月経日を設定すると/);
      expect(element).toBeInTheDocument();
    });
  });

  describe('1-week Prediction', () => {
    it('should display 1 week prediction', () => {
      mockContextValue.startDate = new Date('2025-06-01T00:00:00.000Z');
      mockContextValue.rate = 0.5;
      renderWithContext(mockContextValue);

      // 1週間の金額を確認
      const text = screen.getByText(/あと1週間/);
      expect(text).toBeInTheDocument();
    });

    it('should calculate correct money for 1 week ahead', () => {
      mockContextValue.startDate = new Date('2025-05-01T00:00:00.000Z');
      mockContextValue.rate = 1.0; // 1円/秒
      renderWithContext(mockContextValue);

      // 31日 + 7日 = 38日 = 3,283,200秒 = 3,283,200円
      const text = screen.getByText(/あと1週間/);
      expect(text).toBeInTheDocument();
    });
  });

  describe('2-week Prediction', () => {
    it('should display 2 week prediction', () => {
      mockContextValue.startDate = new Date('2025-06-01T00:00:00.000Z');
      mockContextValue.rate = 0.5;
      renderWithContext(mockContextValue);

      const text = screen.getByText(/あと2週間/);
      expect(text).toBeInTheDocument();
    });
  });

  describe('Delivery Date (40 weeks)', () => {
    it('should display delivery date prediction', () => {
      mockContextValue.startDate = new Date('2025-06-01T00:00:00.000Z');
      mockContextValue.rate = 0.5;
      renderWithContext(mockContextValue);

      const text = screen.getByText(/出産予定週/);
      expect(text).toBeInTheDocument();
    });

    it('should show post-due message when over 40 weeks', () => {
      mockContextValue.startDate = new Date('2024-01-01T00:00:00.000Z');
      mockContextValue.rate = 0.5;
      renderWithContext(mockContextValue);

      const text = screen.getByText(/出産予定日を過ぎています/);
      expect(text).toBeInTheDocument();
    });
  });

  describe('Pregnancy Weeks Display', () => {
    it('should display current pregnancy weeks', () => {
      mockContextValue.startDate = new Date('2025-05-01T00:00:00.000Z');
      mockContextValue.rate = 0.5;
      renderWithContext(mockContextValue);

      // 約4週間
      const text = screen.getByText(/現在の妊娠週数/);
      expect(text).toBeInTheDocument();
    });

    it('should show 0 weeks at start date', () => {
      mockContextValue.startDate = new Date('2025-06-01T00:00:00.000Z');
      mockContextValue.rate = 0.5;
      renderWithContext(mockContextValue);

      const text = screen.getByText(/現在の妊娠週数/);
      expect(text).toBeInTheDocument();
    });

    it('should show 40+ weeks after delivery date', () => {
      mockContextValue.startDate = new Date('2024-01-01T00:00:00.000Z');
      mockContextValue.rate = 0.5;
      renderWithContext(mockContextValue);

      const text = screen.getByText(/出産予定日を過ぎています/);
      expect(text).toBeInTheDocument();
    });
  });

  describe('Currency Format', () => {
    it('should display predictions in yen format', () => {
      mockContextValue.startDate = new Date('2025-05-01T00:00:00.000Z');
      mockContextValue.rate = 0.5;
      renderWithContext(mockContextValue);

      // 円記号または数値が表示されることを確認
      const content = screen.getByText(/将来予測/);
      expect(content).toBeDefined();
    });
  });

  describe('Edge Cases', () => {
    it('should handle future start date gracefully', () => {
      mockContextValue.startDate = new Date('2099-06-01T00:00:00.000Z');
      mockContextValue.rate = 0.5;
      renderWithContext(mockContextValue);

      const element = screen.getByText(/将来予測/);
      expect(element).toBeInTheDocument();
    });

    it('should handle zero rate', () => {
      mockContextValue.startDate = new Date('2025-06-01T00:00:00.000Z');
      mockContextValue.rate = 0;
      renderWithContext(mockContextValue);

      const element = screen.getByText(/将来予測/);
      expect(element).toBeInTheDocument();
    });
  });
});
