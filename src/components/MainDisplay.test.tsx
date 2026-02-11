import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { MainDisplay } from './MainDisplay';
import { AppContext } from '../hooks/useAppContext';
import { AppContextValue } from '../types';

describe('MainDisplay Component', () => {
  let mockContextValue: AppContextValue;

  beforeEach(() => {
    // タイマーをモック化
    vi.useFakeTimers();

    // コンテキスト値を初期化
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
    vi.clearAllMocks();
  });

  const renderWithContext = (contextValue: AppContextValue) => {
    return render(
      <AppContext.Provider value={contextValue}>
        <MainDisplay />
      </AppContext.Provider>
    );
  };

  describe('Display', () => {
    it('should render the component without crashing', () => {
      renderWithContext(mockContextValue);
      expect(screen.getByText(/累積金額/)).toBeInTheDocument();
    });

    it('should display money in Japanese yen format', () => {
      mockContextValue.money = 1234567;
      renderWithContext(mockContextValue);
      // 日本円フォーマットを含むテキストを検索
      const displayText = screen.getByText(/[¥￥]1,234,567/);
      expect(displayText).toBeInTheDocument();
    });

    it('should display zero yen when money is 0', () => {
      mockContextValue.money = 0;
      renderWithContext(mockContextValue);
      const displayText = screen.getByText(/[¥￥]0/);
      expect(displayText).toBeInTheDocument();
    });

    it('should display current pregnancy weeks when startDate is set', () => {
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - 14); // 2 weeks ago
      mockContextValue.startDate = startDate;

      renderWithContext(mockContextValue);
      // 妊娠週数の表示を確認
      const weekText = screen.queryByText(/週/);
      expect(weekText).toBeInTheDocument();
    });

    it('should show placeholder when startDate is not set', () => {
      mockContextValue.startDate = null;
      renderWithContext(mockContextValue);
      // startDate が設定されていない場合、適切なメッセージまたはプレースホルダーが表示される
      const element = screen.getByText(/累積金額/);
      expect(element).toBeInTheDocument();
    });
  });

  describe('Timer Behavior', () => {
    it('should not start timer when rate is 0 or less', () => {
      mockContextValue.money = 0;
      mockContextValue.rate = 0;
      mockContextValue.startDate = new Date();

      const setMoneyMock = vi.fn();
      mockContextValue.setMoney = setMoneyMock;

      renderWithContext(mockContextValue);

      vi.advanceTimersByTime(5000);

      // Timer should not increment when rate <= 0
      expect(setMoneyMock).not.toHaveBeenCalled();
    });

    it('should have timer when rate is positive', () => {
      const setIntervalSpy = vi.spyOn(global, 'setInterval');
      mockContextValue.money = 0;
      mockContextValue.rate = 0.5;
      mockContextValue.startDate = new Date();

      renderWithContext(mockContextValue);

      expect(setIntervalSpy).toHaveBeenCalledWith(expect.any(Function), 1000);
      setIntervalSpy.mockRestore();
    });

    it('should clear interval on unmount', () => {
      const clearIntervalSpy = vi.spyOn(global, 'clearInterval');
      mockContextValue.money = 0;
      mockContextValue.rate = 0.5;
      mockContextValue.startDate = new Date();

      const { unmount } = renderWithContext(mockContextValue);

      unmount();

      expect(clearIntervalSpy).toHaveBeenCalled();
      clearIntervalSpy.mockRestore();
    });

    it('should restart timer when rate changes', () => {
      const setIntervalSpy = vi.spyOn(global, 'setInterval');
      mockContextValue.money = 0;
      mockContextValue.rate = 0.5;
      mockContextValue.startDate = new Date();

      const { rerender } = renderWithContext(mockContextValue);

      const initialCallCount = setIntervalSpy.mock.calls.length;

      // Rate を変更
      mockContextValue.rate = 1.0;
      rerender(
        <AppContext.Provider value={mockContextValue}>
          <MainDisplay />
        </AppContext.Provider>
      );

      // Timer が再開されることを確認
      expect(setIntervalSpy.mock.calls.length).toBeGreaterThan(initialCallCount);
      setIntervalSpy.mockRestore();
    });
  });

  describe('Money Updates', () => {
    it('should display updated money when props change', () => {
      const { rerender } = renderWithContext(mockContextValue);

      mockContextValue.money = 1000;
      rerender(
        <AppContext.Provider value={mockContextValue}>
          <MainDisplay />
        </AppContext.Provider>
      );

      // 金額が更新されていることを確認
      expect(screen.getByText(/1,000|1000/)).toBeInTheDocument();
    });
  });

  describe('Edge Cases', () => {
    it('should handle large money values', () => {
      mockContextValue.money = 999999999999;
      renderWithContext(mockContextValue);
      const element = screen.getByText(/累積金額/);
      expect(element).toBeInTheDocument();
    });

    it('should handle decimal money values', () => {
      mockContextValue.money = 1234.56;
      renderWithContext(mockContextValue);
      const element = screen.getByText(/累積金額/);
      expect(element).toBeInTheDocument();
    });
  });
});
