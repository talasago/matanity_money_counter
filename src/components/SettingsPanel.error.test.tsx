import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { SettingsPanel } from './SettingsPanel';
import { AppContext } from '../hooks/useAppContext';
import { AppContextValue } from '../types';

/**
 * SettingsPanel - Error Handling and Recovery Tests
 * Tests for Task 12: 入力検証とエラーハンドリング実装
 */
describe('SettingsPanel - Error Handling and Recovery', () => {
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

    localStorage.clear();
  });

  const renderWithContext = (contextValue: AppContextValue) => {
    return render(
      <AppContext.Provider value={contextValue}>
        <SettingsPanel />
      </AppContext.Provider>
    );
  };

  describe('Rate Input - Error Recovery', () => {
    it('should preserve previous valid rate when invalid rate is submitted', async () => {
      const setRateMock = vi.fn();
      mockContextValue.setRate = setRateMock;

      renderWithContext(mockContextValue);

      const rateInput = screen.getAllByRole('spinbutton')[0] as HTMLInputElement;
      fireEvent.change(rateInput, { target: { value: '0' } });

      const buttons = screen.getAllByRole('button');
      const saveButton = buttons.find((btn) =>
        btn.textContent?.includes('保存') || btn.textContent?.includes('設定')
      );

      if (saveButton) {
        fireEvent.click(saveButton);
      }

      await waitFor(() => {
        // setRate should NOT be called with invalid value
        expect(setRateMock).not.toHaveBeenCalledWith(0);
      });
    });

    it('should display error message for empty rate input', async () => {
      renderWithContext(mockContextValue);

      const rateInput = screen.getAllByRole('spinbutton')[0] as HTMLInputElement;
      fireEvent.change(rateInput, { target: { value: '' } });

      const buttons = screen.getAllByRole('button');
      const saveButton = buttons.find((btn) =>
        btn.textContent?.includes('保存') || btn.textContent?.includes('設定')
      );

      if (saveButton) {
        fireEvent.click(saveButton);
      }

      await waitFor(() => {
        const errorText = screen.queryByText(/有効な正の数値/);
        expect(errorText).toBeInTheDocument();
      });
    });

    it('should clear error message when user corrects input', async () => {
      renderWithContext(mockContextValue);

      const rateInput = screen.getAllByRole('spinbutton')[0] as HTMLInputElement;

      // First: submit invalid input
      fireEvent.change(rateInput, { target: { value: '0' } });

      const buttons = screen.getAllByRole('button');
      const saveButton = buttons.find((btn) =>
        btn.textContent?.includes('保存') || btn.textContent?.includes('設定')
      );

      if (saveButton) {
        fireEvent.click(saveButton);
      }

      await waitFor(() => {
        expect(screen.queryByText(/有効な正の数値/)).toBeInTheDocument();
      });

      // Second: correct input and clear error
      fireEvent.change(rateInput, { target: { value: '0.5' } });

      await waitFor(() => {
        expect(screen.queryByText(/有効な正の数値/)).not.toBeInTheDocument();
      });
    });

    it('should accept maximum precision decimal rate (0.01)', async () => {
      const setRateMock = vi.fn();
      mockContextValue.setRate = setRateMock;

      renderWithContext(mockContextValue);

      const rateInput = screen.getAllByRole('spinbutton')[0] as HTMLInputElement;
      fireEvent.change(rateInput, { target: { value: '0.01' } });

      const buttons = screen.getAllByRole('button');
      const saveButton = buttons.find((btn) =>
        btn.textContent?.includes('保存') || btn.textContent?.includes('設定')
      );

      if (saveButton) {
        fireEvent.click(saveButton);
      }

      await waitFor(() => {
        expect(setRateMock).toHaveBeenCalledWith(0.01);
      });
    });
  });

  describe('Start Date Input - Error Recovery', () => {
    it('should reject future date and show error', async () => {
      renderWithContext(mockContextValue);

      const dateInput = screen.getByLabelText(/最終月経日/);
      fireEvent.change(dateInput, { target: { value: '2099-01-01' } });

      const buttons = screen.getAllByRole('button');
      const saveButton = buttons.find((btn) =>
        btn.textContent?.includes('保存') || btn.textContent?.includes('設定')
      );

      if (saveButton) {
        fireEvent.click(saveButton);
      }

      await waitFor(() => {
        const errorText = screen.queryByText(/過去の日付/);
        expect(errorText).toBeInTheDocument();
      });
    });

    it('should allow very recent past date', async () => {
      const setStartDateMock = vi.fn();
      mockContextValue.setStartDate = setStartDateMock;

      renderWithContext(mockContextValue);

      // Use yesterday's date
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const dateStr = yesterday.toISOString().split('T')[0];

      const dateInput = screen.getByLabelText(/最終月経日/);
      fireEvent.change(dateInput, { target: { value: dateStr } });

      const buttons = screen.getAllByRole('button');
      const saveButton = buttons.find((btn) =>
        btn.textContent?.includes('保存') || btn.textContent?.includes('設定')
      );

      if (saveButton) {
        fireEvent.click(saveButton);
      }

      await waitFor(() => {
        expect(setStartDateMock).toHaveBeenCalled();
      });
    });

    it('should preserve previous date when future date is submitted', async () => {
      const previousDate = '2025-06-01';
      mockContextValue.startDate = new Date(previousDate);

      const setStartDateMock = vi.fn();
      mockContextValue.setStartDate = setStartDateMock;

      renderWithContext(mockContextValue);

      const dateInput = screen.getByLabelText(/最終月経日/) as HTMLInputElement;
      fireEvent.change(dateInput, { target: { value: '2099-01-01' } });

      const buttons = screen.getAllByRole('button');
      const saveButton = buttons.find((btn) =>
        btn.textContent?.includes('保存') || btn.textContent?.includes('設定')
      );

      if (saveButton) {
        fireEvent.click(saveButton);
      }

      await waitFor(() => {
        // setStartDate should NOT be called with invalid future date
        expect(setStartDateMock).not.toHaveBeenCalled();
      });
    });
  });

  describe('localStorage Error Handling', () => {
    it('should handle localStorage failure gracefully', async () => {
      const setRateMock = vi.fn();
      mockContextValue.setRate = setRateMock;

      // Mock localStorage to throw error on setItem
      const setItemSpy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
        throw new Error('QuotaExceededError');
      });

      try {
        renderWithContext(mockContextValue);

        const rateInput = screen.getAllByRole('spinbutton')[0] as HTMLInputElement;
        fireEvent.change(rateInput, { target: { value: '1.0' } });

        const buttons = screen.getAllByRole('button');
        const saveButton = buttons.find((btn) =>
          btn.textContent?.includes('保存') || btn.textContent?.includes('設定')
        );

        if (saveButton) {
          await act(async () => {
            fireEvent.click(saveButton);
          });
        }

        await waitFor(() => {
          const errorText = screen.queryByText(/保存できませんでした|ブラウザの設定/);
          expect(errorText).toBeInTheDocument();
        });
      } finally {
        setItemSpy.mockRestore();
      }
    });

    it('should show appropriate error message for storage errors', async () => {
      const setItemSpy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
        throw new Error('storage failure');
      });

      try {
        renderWithContext(mockContextValue);

        const rateInput = screen.getAllByRole('spinbutton')[0] as HTMLInputElement;
        fireEvent.change(rateInput, { target: { value: '0.5' } });

        const buttons = screen.getAllByRole('button');
        const saveButton = buttons.find((btn) =>
          btn.textContent?.includes('保存') || btn.textContent?.includes('設定')
        );

        if (saveButton) {
          await act(async () => {
            fireEvent.click(saveButton);
          });
        }

        await waitFor(() => {
          const errorMessages = screen.getAllByText(/保存できませんでした/);
          expect(errorMessages.length).toBeGreaterThan(0);
        });
      } finally {
        setItemSpy.mockRestore();
      }
    });
  });

  describe('Combined Validation (Rate + Date)', () => {
    it('should not save if either field is invalid', async () => {
      const setRateMock = vi.fn();
      const setStartDateMock = vi.fn();
      mockContextValue.setRate = setRateMock;
      mockContextValue.setStartDate = setStartDateMock;

      renderWithContext(mockContextValue);

      // Invalid rate, valid date
      const rateInput = screen.getAllByRole('spinbutton')[0] as HTMLInputElement;
      fireEvent.change(rateInput, { target: { value: '0' } });

      const dateInput = screen.getByLabelText(/最終月経日/);
      fireEvent.change(dateInput, { target: { value: '2025-06-01' } });

      const buttons = screen.getAllByRole('button');
      const saveButton = buttons.find((btn) =>
        btn.textContent?.includes('保存') || btn.textContent?.includes('設定')
      );

      if (saveButton) {
        fireEvent.click(saveButton);
      }

      await waitFor(() => {
        expect(setRateMock).not.toHaveBeenCalled();
        expect(setStartDateMock).not.toHaveBeenCalled();
      });
    });

    it('should save successfully when both fields are valid', async () => {
      const setRateMock = vi.fn();
      const setStartDateMock = vi.fn();
      mockContextValue.setRate = setRateMock;
      mockContextValue.setStartDate = setStartDateMock;

      renderWithContext(mockContextValue);

      const rateInput = screen.getAllByRole('spinbutton')[0] as HTMLInputElement;
      fireEvent.change(rateInput, { target: { value: '0.75' } });

      const dateInput = screen.getByLabelText(/最終月経日/);
      fireEvent.change(dateInput, { target: { value: '2025-06-01' } });

      const buttons = screen.getAllByRole('button');
      const saveButton = buttons.find((btn) =>
        btn.textContent?.includes('保存') || btn.textContent?.includes('設定')
      );

      if (saveButton) {
        fireEvent.click(saveButton);
      }

      await waitFor(() => {
        expect(setRateMock).toHaveBeenCalledWith(0.75);
        expect(setStartDateMock).toHaveBeenCalled();
      });
    });
  });
});
