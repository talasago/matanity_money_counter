import { StorageConfig } from '../types';

/**
 * localStorage キー定数
 * ローカルストレージへのデータ保存で使用
 */
const STORAGE_KEYS = {
  RATE: 'maternity_counter_rate',
  START_DATE: 'maternity_counter_start_date',
} as const;

/**
 * useStorage フック
 *
 * localStorage を使用した永続化を管理するカスタムフック。
 * 増加レートと最終月経日の保存・読み込みを提供します。
 *
 * @example
 * const { loadConfig, saveRate, saveStartDate } = useStorage();
 *
 * // 設定を読み込む
 * const config = loadConfig();
 *
 * // 増加レートを保存
 * saveRate(0.5);
 *
 * // 最終月経日を保存
 * saveStartDate(new Date('2025-06-01'));
 *
 * @returns オブジェクト:
 *   - loadConfig: 保存されている設定データを読み込む関数
 *   - saveRate: 増加レートを保存する関数
 *   - saveStartDate: 最終月経日を保存する関数
 *
 * @throws localStorage へのアクセス失敗時にエラーをスロー
 */
export const useStorage = () => {
  /**
   * localStorage から設定データを読み込む
   *
   * 両方のキー（rate と startDate）が存在する場合のみ設定を返します。
   * どちらかが存在しない場合や JSON パースに失敗した場合は null を返します。
   *
   * @returns {StorageConfig | null} 設定データ、または null（存在しない、無効の場合）
   *
   * @example
   * const config = loadConfig();
   * if (config) {
   *   console.log(`Rate: ${config.rate}, StartDate: ${config.startDate}`);
   * }
   */
  const loadConfig = (): Partial<StorageConfig> | null => {
    try {
      const rateStr = localStorage.getItem(STORAGE_KEYS.RATE);
      const startDateStr = localStorage.getItem(STORAGE_KEYS.START_DATE);

      // 両方のキーが存在しない場合は null を返す
      if (!rateStr || !startDateStr) {
        return null;
      }

      // JSON パース（失敗時は catch で null を返す）
      const rate = JSON.parse(rateStr);

      return {
        rate,
        startDate: startDateStr,
      };
    } catch (error) {
      console.warn('Failed to load config from localStorage', error);
      return null;
    }
  };

  /**
   * 増加レートを localStorage に保存
   *
   * @param {number} rate - 増加レート（円/秒）。正の数のみ有効。
   *
   * @throws {Error} localStorage へのアクセスに失敗した場合
   *   メッセージ: "設定を保存できませんでした。ブラウザの設定を確認してください"
   *
   * @example
   * try {
   *   saveRate(0.5);
   * } catch (error) {
   *   console.error('Failed to save rate:', error.message);
   * }
   */
  const saveRate = (rate: number): void => {
    try {
      localStorage.setItem(STORAGE_KEYS.RATE, JSON.stringify(rate));
    } catch (error) {
      console.error('Failed to save rate', error);
      throw new Error('設定を保存できませんでした。ブラウザの設定を確認してください');
    }
  };

  /**
   * 最終月経日を localStorage に保存
   *
   * 日付は ISO 8601 形式（例: "2025-06-01T00:00:00.000Z"）で保存されます。
   *
   * @param {Date} date - 最終月経日（過去の日付）
   *
   * @throws {Error} localStorage へのアクセスに失敗した場合
   *   メッセージ: "設定を保存できませんでした。ブラウザの設定を確認してください"
   *
   * @example
   * try {
   *   saveStartDate(new Date('2025-06-01'));
   * } catch (error) {
   *   console.error('Failed to save start date:', error.message);
   * }
   */
  const saveStartDate = (date: Date): void => {
    try {
      localStorage.setItem(STORAGE_KEYS.START_DATE, date.toISOString());
    } catch (error) {
      console.error('Failed to save start date', error);
      throw new Error('設定を保存できませんでした。ブラウザの設定を確認してください');
    }
  };

  return {
    loadConfig,
    saveRate,
    saveStartDate,
  };
};
