import { describe, it, expect, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useAppContext, AppProvider } from './useAppContext.tsx';
import React from 'react';

describe('useAppContext', () => {
  it('初期状態でデフォルト値を持つ', () => {
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      React.createElement(AppProvider, null, children)
    );

    const { result } = renderHook(() => useAppContext(), { wrapper });

    expect(result.current.money).toBe(0);
    expect(result.current.rate).toBe(1);
    expect(result.current.startDate).toBeNull();
  });

  it('money を更新できる', () => {
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      React.createElement(AppProvider, null, children)
    );

    const { result } = renderHook(() => useAppContext(), { wrapper });

    act(() => {
      result.current.setMoney(1000);
    });

    expect(result.current.money).toBe(1000);
  });

  it('rate を更新できる', () => {
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      React.createElement(AppProvider, null, children)
    );

    const { result } = renderHook(() => useAppContext(), { wrapper });

    act(() => {
      result.current.setRate(1.5);
    });

    expect(result.current.rate).toBe(1.5);
  });

  it('startDate を更新できる', () => {
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      React.createElement(AppProvider, null, children)
    );

    const { result } = renderHook(() => useAppContext(), { wrapper });

    const testDate = new Date('2025-06-01');

    act(() => {
      result.current.setStartDate(testDate);
    });

    expect(result.current.startDate).toEqual(testDate);
  });

  it('Provider 外で使用時にエラーを投げる', () => {
    // Console error を抑制
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    expect(() => {
      renderHook(() => useAppContext());
    }).toThrow('useAppContext must be used within AppProvider');

    consoleSpy.mockRestore();
  });
});
