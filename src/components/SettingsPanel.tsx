import { useState, forwardRef } from 'react';
import { useAppContext } from '../hooks/useAppContext';
import { useStorage } from '../hooks/useStorage';
import { formatDate } from '../utils/formatting';
import { validateRate, validateStartDate } from '../utils/validation';
import { calculateInitialMoney } from '../utils/calculations';

/**
 * SettingsPanel コンポーネント
 * 増加レートと最終月経日の設定 UI を提供
 */
export const SettingsPanel = forwardRef<HTMLDivElement>((_props, ref) => {
  const { rate, setRate, startDate, setStartDate, setMoney } = useAppContext();
  const { saveRate, saveStartDate } = useStorage();

  // フォーム入力の一時状態
  const [tempRate, setTempRate] = useState<string>(rate.toString());
  const [tempStartDate, setTempStartDate] = useState<string>(
    startDate ? formatDate(startDate) : ''
  );
  const [error, setError] = useState<string>('');
  const [successMessage, setSuccessMessage] = useState<string>('');

  /**
   * 増加レートの入力変更ハンドラー
   */
  const handleRateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setTempRate(e.target.value);
    setError('');
    setSuccessMessage('');
  };

  /**
   * 最終月経日の入力変更ハンドラー
   */
  const handleStartDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setTempStartDate(e.target.value);
    setError('');
    setSuccessMessage('');
  };

  /**
   * 設定の保存ハンドラー
   * TDD: テスト駆動で実装
   */
  const handleSave = async () => {
    // メッセージをクリア
    setError('');
    setSuccessMessage('');

    // レート検証
    const rateValidation = validateRate(tempRate);
    if (!rateValidation.valid) {
      setError(rateValidation.error || '有効な正の数値を入力してください');
      return;
    }

    // 日付検証（入力されている場合）
    if (tempStartDate) {
      const dateValidation = validateStartDate(tempStartDate);
      if (!dateValidation.valid) {
        setError(dateValidation.error || '最終月経日は現在より過去の日付を入力してください');
        return;
      }
    }

    try {
      // 増加レートを保存
      const newRate = parseFloat(tempRate);
      saveRate(newRate);
      setRate(newRate);

      // 最終月経日を保存
      if (tempStartDate) {
        const newDate = new Date(tempStartDate);
        saveStartDate(newDate);
        setStartDate(newDate);

        // 累積金額を再計算
        const initialMoney = calculateInitialMoney(newDate, newRate);
        setMoney(initialMoney);
      }

      // 成功メッセージを表示
      setSuccessMessage('✓ 設定を保存しました');

      // 3秒後にメッセージを消去
      setTimeout(() => {
        setSuccessMessage('');
      }, 3000);
    } catch (err) {
      // エラー時のユーザーへの通知
      const errorMessage = err instanceof Error ? err.message : '設定を保存できませんでした。ブラウザの設定を確認してください';
      setError(errorMessage);

      // エラーログを出力（デバッグ用）
      console.error('設定保存エラー:', err);
    }
  };

  return (
    <div ref={ref} className="w-full max-w-sm responsive-panel mx-auto bg-white rounded-2xl shadow-lg p-8 md:p-10">
      <hr className="mb-8 border-t-2 border-gray-200" />
      <h2 className="text-2xl md:text-3xl font-bold text-gray-800 mb-8 text-center">
        設定
      </h2>

      {/* 成功メッセージ表示 */}
      {successMessage && (
        <div className="mb-6 p-4 bg-green-100 border border-green-400 text-green-700 rounded-lg text-center">
          <p className="text-sm md:text-base">{successMessage}</p>
        </div>
      )}

      {/* エラーメッセージ表示 */}
      {error && (
        <div className="mb-6 p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg text-center">
          <p className="text-sm md:text-base">{error}</p>
        </div>
      )}

      {/* 増加レート入力 */}
      <div className="mb-6">
        <div className="flex flex-col responsive-input-row">
          <label htmlFor="rate" className="text-lg font-semibold text-gray-700 mb-2 text-center responsive-label">
            増加レート（円/秒）:
          </label>
          <input
            id="rate"
            type="number"
            step="0.01"
            min="0"
            value={tempRate}
            onChange={handleRateChange}
            className="mx-auto responsive-input px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pastel-pink focus:border-transparent transition text-center"
            style={{ width: '150px' }}
            placeholder="1"
          />
        </div>
      </div>

      {/* 最終月経日入力 */}
      <div className="mb-8">
        <div className="flex flex-col responsive-input-row">
          <label htmlFor="startDate" className="text-lg font-semibold text-gray-700 mb-2 text-center responsive-label">
            最終月経日:
          </label>
          <input
            id="startDate"
            type="date"
            value={tempStartDate}
            onChange={handleStartDateChange}
            className="mx-auto responsive-input px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pastel-pink focus:border-transparent transition text-center"
            style={{ width: '220px' }}
          />
        </div>
      </div>

      {/* 保存ボタン */}
      <button
        onClick={handleSave}
        className="mx-auto px-6 py-3 bg-gradient-to-r from-pastel-pink to-pastel-lavender text-gray-800 font-bold rounded-full hover:shadow-lg transition duration-200 text-lg text-center"
        style={{ width: '200px', display: 'block' }}
      >
        設定を保存
      </button>
    </div>
  );
});

SettingsPanel.displayName = 'SettingsPanel';
