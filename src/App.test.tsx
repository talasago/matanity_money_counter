import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import App from './App';

describe('App', () => {
  beforeEach(() => {
    // 各テスト前にlocalStorageをクリア
    localStorage.clear();
  });

  it('AppProvider でラップされている', () => {
    render(<App />);

    // アプリケーションが正常にレンダリングされることを確認
    const heading = screen.getAllByText(/Maternity Money Counter/i)[0];
    expect(heading).toBeDefined();
  });

  it('初期状態でエラーが発生しない', () => {
    // AppProvider が正しく動作していることを確認
    expect(() => render(<App />)).not.toThrow();
  });

  it('startDate が null のとき、初回セットアップ画面が表示される', () => {
    // localStorageをクリア（startDate = null）
    localStorage.clear();
    render(<App />);

    // 初回セットアップ画面の要素を確認
    expect(screen.getByText(/初回セットアップ/)).toBeInTheDocument();
    expect(screen.getByText(/最終月経日と増加レートを設定してください/)).toBeInTheDocument();

    // メイン画面の要素は表示されない
    expect(screen.queryByText(/将来予測/)).not.toBeInTheDocument();

    // 設定ボタンは表示されない
    expect(screen.queryByRole('button', { name: /設定へスクロール/ })).not.toBeInTheDocument();
  });

  it('startDate が存在するとき、メインアプリ画面が表示される', () => {
    // localStorageに設定を保存
    localStorage.setItem('maternity_counter_start_date', '2025-06-01T00:00:00.000Z');
    localStorage.setItem('maternity_counter_rate', '0.5');

    render(<App />);

    // メインアプリ画面の要素を確認
    expect(screen.getByText(/累積金額/)).toBeInTheDocument();
    expect(screen.getByText(/将来予測/)).toBeInTheDocument();

    // 初回セットアップ画面は表示されない
    expect(screen.queryByText(/初回セットアップ/)).not.toBeInTheDocument();
  });
});
