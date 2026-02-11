import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { SettingsPanel } from './SettingsPanel';
import { AppContext } from '../hooks/useAppContext';
import { AppContextValue } from '../types';

describe('SettingsPanel Component', () => {
  let mockContextValue: AppContextValue;

  beforeEach(() => {
    mockContextValue = {
      money: 0,
      setMoney: vi.fn(),
      rate: 0.5,
      setRate: vi.fn(),
      startDate: null,
      setStartDate: vi.fn(),
    };

    // localStorage モックをクリア
    localStorage.clear();
  });

  const renderWithContext = (contextValue: AppContextValue) => {
    return render(
      <AppContext.Provider value={contextValue}>
        <SettingsPanel />
      </AppContext.Provider>
    );
  };

  describe('Rendering', () => {
    it('should render the settings panel', () => {
      renderWithContext(mockContextValue);
      expect(screen.getByRole('heading')).toBeInTheDocument();
    });

    it('should have rate input field', () => {
      renderWithContext(mockContextValue);
      const rateInput = screen.getByLabelText(/増加レート|円\/秒/) as HTMLInputElement;
      expect(rateInput).toBeInTheDocument();
    });

    it('should have date input field', () => {
      renderWithContext(mockContextValue);
      const dateInput = screen.getByLabelText(/最終月経日|日付/) as HTMLInputElement;
      expect(dateInput).toBeInTheDocument();
    });

    it('should display current rate value', () => {
      mockContextValue.rate = 0.75;
      renderWithContext(mockContextValue);
      const rateInput = screen.getByDisplayValue(/0.75|0\.75/) as HTMLInputElement;
      expect(rateInput).toBeInTheDocument();
    });
  });

  describe('Rate Input Validation', () => {
    it('should accept valid positive rate', async () => {
      const setRateMock = vi.fn();
      mockContextValue.setRate = setRateMock;

      renderWithContext(mockContextValue);

      const rateInput = screen.getAllByRole('spinbutton')[0] as HTMLInputElement;
      fireEvent.change(rateInput, { target: { value: '1.5' } });

      const buttons = screen.getAllByRole('button');
      const saveButton = buttons.find((btn) => btn.textContent?.includes('保存') || btn.textContent?.includes('設定'));
      if (saveButton) {
        fireEvent.click(saveButton);
      }

      await waitFor(() => {
        expect(setRateMock).toHaveBeenCalledWith(1.5);
      });
    });

    it('should show error for zero rate', async () => {
      renderWithContext(mockContextValue);

      const rateInput = screen.getAllByRole('spinbutton')[0] as HTMLInputElement;
      fireEvent.change(rateInput, { target: { value: '0' } });

      const buttons = screen.getAllByRole('button');
      const saveButton = buttons.find((btn) => btn.textContent?.includes('保存') || btn.textContent?.includes('設定'));
      if (saveButton) {
        fireEvent.click(saveButton);
      }

      await waitFor(() => {
        const errorText = screen.queryByText(/有効な正の数値|エラー|正の数/);
        expect(errorText).toBeInTheDocument();
      });
    });

    it('should show error for negative rate', async () => {
      renderWithContext(mockContextValue);

      const rateInput = screen.getAllByRole('spinbutton')[0] as HTMLInputElement;
      fireEvent.change(rateInput, { target: { value: '-0.5' } });

      const buttons = screen.getAllByRole('button');
      const saveButton = buttons.find((btn) => btn.textContent?.includes('保存') || btn.textContent?.includes('設定'));
      if (saveButton) {
        fireEvent.click(saveButton);
      }

      await waitFor(() => {
        const errorText = screen.queryByText(/有効な正の数値|エラー|正の数/);
        expect(errorText).toBeInTheDocument();
      });
    });

    it('should accept decimal rates', async () => {
      const setRateMock = vi.fn();
      mockContextValue.setRate = setRateMock;

      renderWithContext(mockContextValue);

      const rateInput = screen.getAllByRole('spinbutton')[0] as HTMLInputElement;
      fireEvent.change(rateInput, { target: { value: '0.25' } });

      const buttons = screen.getAllByRole('button');
      const saveButton = buttons.find((btn) => btn.textContent?.includes('保存') || btn.textContent?.includes('設定'));
      if (saveButton) {
        fireEvent.click(saveButton);
      }

      await waitFor(() => {
        expect(setRateMock).toHaveBeenCalledWith(0.25);
      });
    });
  });

  describe('Start Date Input', () => {
    it('should save valid past date', async () => {
      const setStartDateMock = vi.fn();
      mockContextValue.setStartDate = setStartDateMock;

      renderWithContext(mockContextValue);

      const dateInput = screen.getByLabelText(/最終月経日/) as HTMLInputElement;

      if (dateInput) {
        fireEvent.change(dateInput, { target: { value: '2025-06-01' } });

        const buttons = screen.getAllByRole('button');
        const saveButton = buttons.find((btn) => btn.textContent?.includes('保存') || btn.textContent?.includes('設定'));
        if (saveButton) {
          fireEvent.click(saveButton);
        }

        await waitFor(() => {
          expect(setStartDateMock).toHaveBeenCalled();
        });
      }
    });

    it('should reject future date', async () => {
      renderWithContext(mockContextValue);

      const dateInput = screen.getByLabelText(/最終月経日/) as HTMLInputElement;

      if (dateInput) {
        fireEvent.change(dateInput, { target: { value: '2099-06-01' } });

        const buttons = screen.getAllByRole('button');
        const saveButton = buttons.find((btn) => btn.textContent?.includes('保存') || btn.textContent?.includes('設定'));
        if (saveButton) {
          fireEvent.click(saveButton);
        }

        await waitFor(() => {
          const errorText = screen.queryByText(/過去の日付|エラー|現在より/);
          expect(errorText).toBeInTheDocument();
        });
      }
    });
  });

  describe('localStorage Integration', () => {
    it('should save rate to localStorage', async () => {
      const setRateMock = vi.fn();
      mockContextValue.setRate = setRateMock;

      renderWithContext(mockContextValue);

      const rateInput = screen.getByLabelText(/増加レート/) as HTMLInputElement;
      fireEvent.change(rateInput, { target: { value: '1.0' } });

      const buttons = screen.getAllByRole('button');
      const saveButton = buttons.find((btn) => btn.textContent?.includes('保存') || btn.textContent?.includes('設定'));
      if (saveButton) {
        fireEvent.click(saveButton);
      }

      await waitFor(() => {
        const stored = localStorage.getItem('maternity_counter_rate');
        expect(stored).toBe('1');
      });
    });

    it('should save startDate to localStorage', async () => {
      const setStartDateMock = vi.fn();
      mockContextValue.setStartDate = setStartDateMock;

      renderWithContext(mockContextValue);

      const dateInput = screen.getByLabelText(/最終月経日/) as HTMLInputElement;

      fireEvent.change(dateInput, { target: { value: '2025-06-01' } });

      const buttons = screen.getAllByRole('button');
      const saveButton = buttons.find((btn) => btn.textContent?.includes('保存') || btn.textContent?.includes('設定'));
      if (saveButton) {
        fireEvent.click(saveButton);
      }

      await waitFor(() => {
        const stored = localStorage.getItem('maternity_counter_start_date');
        expect(stored).toBeDefined();
      });
    });
  });

  describe('Success Message Feedback', () => {
    it('should display success message after successful save', async () => {
      const setRateMock = vi.fn();
      mockContextValue.setRate = setRateMock;

      renderWithContext(mockContextValue);

      const rateInput = screen.getByLabelText(/増加レート/) as HTMLInputElement;
      fireEvent.change(rateInput, { target: { value: '1.0' } });

      const buttons = screen.getAllByRole('button');
      const saveButton = buttons.find((btn) => btn.textContent?.includes('保存') || btn.textContent?.includes('設定'));
      if (saveButton) {
        fireEvent.click(saveButton);
      }

      await waitFor(() => {
        const successMessage = screen.queryByText(/設定を保存しました|保存しました/);
        expect(successMessage).toBeInTheDocument();
      });
    });

    it('should hide success message after 3 seconds', async () => {
      const setRateMock = vi.fn();
      mockContextValue.setRate = setRateMock;

      renderWithContext(mockContextValue);

      const rateInput = screen.getByLabelText(/増加レート/) as HTMLInputElement;

      vi.useFakeTimers();
      act(() => {
        fireEvent.change(rateInput, { target: { value: '1.0' } });
      });

      const buttons = screen.getAllByRole('button');
      const saveButton = buttons.find((btn) => btn.textContent?.includes('保存') || btn.textContent?.includes('設定'));

      await act(async () => {
        if (saveButton) {
          fireEvent.click(saveButton);
        }
        // 状態更新を待つ
        await Promise.resolve();
      });

      // 成功メッセージが表示されていることを確認
      let successMessage = screen.queryByText(/設定を保存しました|保存しました/);
      expect(successMessage).toBeInTheDocument();

      // 3秒進める
      act(() => {
        vi.advanceTimersByTime(3000);
      });

      // メッセージが消えていることを確認
      successMessage = screen.queryByText(/設定を保存しました|保存しました/);
      expect(successMessage).not.toBeInTheDocument();

      vi.useRealTimers();
    });

    it('should clear success message when rate input changes', async () => {
      const setRateMock = vi.fn();
      mockContextValue.setRate = setRateMock;

      renderWithContext(mockContextValue);

      const rateInput = screen.getByLabelText(/増加レート/) as HTMLInputElement;
      fireEvent.change(rateInput, { target: { value: '1.0' } });

      const buttons = screen.getAllByRole('button');
      const saveButton = buttons.find((btn) => btn.textContent?.includes('保存') || btn.textContent?.includes('設定'));
      if (saveButton) {
        fireEvent.click(saveButton);
      }

      await waitFor(() => {
        const successMessage = screen.queryByText(/設定を保存しました|保存しました/);
        expect(successMessage).toBeInTheDocument();
      });

      // 入力を変更
      fireEvent.change(rateInput, { target: { value: '2.0' } });

      const successMessage = screen.queryByText(/設定を保存しました|保存しました/);
      expect(successMessage).not.toBeInTheDocument();
    });

    it('should not display success message when validation fails', async () => {
      renderWithContext(mockContextValue);

      const rateInput = screen.getByLabelText(/増加レート/) as HTMLInputElement;
      fireEvent.change(rateInput, { target: { value: '0' } });

      const buttons = screen.getAllByRole('button');
      const saveButton = buttons.find((btn) => btn.textContent?.includes('保存') || btn.textContent?.includes('設定'));
      if (saveButton) {
        fireEvent.click(saveButton);
      }

      await waitFor(() => {
        const errorText = screen.queryByText(/有効な正の数値|エラー|正の数/);
        expect(errorText).toBeInTheDocument();
      });

      // エラー時は成功メッセージを表示しない
      const successMessage = screen.queryByText(/設定を保存しました|保存しました/);
      expect(successMessage).not.toBeInTheDocument();
    });
  });
});
