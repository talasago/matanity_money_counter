import { useMemo } from 'react';
import { useAppContext } from '../hooks/useAppContext';
import { calculatePregnancyWeeks, predictFutureMoney } from '../utils/calculations';
import { formatCurrency, formatPregnancyWeeks } from '../utils/formatting';

/**
 * FuturePrediction コンポーネント
 * 将来のマイルストーン（1週間後、2週間後、出産予定日）での予測金額を表示
 */
export const FuturePrediction = () => {
  const { rate, startDate } = useAppContext();

  // 計算結果をメモ化してパフォーマンスを最適化
  const predictions = useMemo(() => {
    if (!startDate) {
      return {
        pregnancyWeeks: 0,
        oneWeekMoney: 0,
        twoWeeksMoney: 0,
        deliveryMoney: 0,
        isPostDue: false,
      };
    }

    const pregnancyWeeks = calculatePregnancyWeeks(startDate);
    const oneWeekMoney = predictFutureMoney(startDate, rate, 1);
    const twoWeeksMoney = predictFutureMoney(startDate, rate, 2);
    const deliveryMoney = predictFutureMoney(startDate, rate, 40);
    const isPostDue = pregnancyWeeks >= 40;

    return {
      pregnancyWeeks,
      oneWeekMoney,
      twoWeeksMoney,
      deliveryMoney,
      isPostDue,
    };
  }, [startDate, rate]);

  if (!startDate) {
    return (
      <div className="w-full bg-white rounded-2xl shadow-lg p-8 md:p-10">
        <h2 className="text-2xl md:text-3xl font-bold text-gray-800 text-center mb-4">
          将来予測
        </h2>
        <p className="text-center text-gray-600">
          最終月経日を設定すると、将来のマイルストーンが表示されます
        </p>
      </div>
    );
  }

  return (
    <div className="w-full bg-white rounded-2xl shadow-lg p-8 md:p-10">
      <h2 className="text-2xl md:text-3xl font-bold text-gray-800 text-center mb-8">
        将来予測
      </h2>

      {/* 現在の妊娠週数 */}
      <div className="mb-8 text-center bg-pastel-mint bg-opacity-30 rounded-xl py-6">
        <p className="text-lg text-gray-600 mb-2">現在の妊娠週数</p>
        <h3 className="text-5xl font-bold text-pink-700">
          {formatPregnancyWeeks(predictions.pregnancyWeeks)}
        </h3>
      </div>

      {/* 過期妊娠メッセージ */}
      {predictions.isPostDue && (
        <div className="mb-8 p-4 bg-yellow-100 border-l-4 border-yellow-400 text-yellow-800 rounded">
          <p className="font-semibold">
            出産予定日を過ぎています。医療機関に相談してください。
          </p>
        </div>
      )}

      {/* 予測マイルストーン */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
        {/* 1週間後 */}
        {predictions.pregnancyWeeks + 1 <= 40 && (
          <div className="bg-gradient-to-br from-pastel-pink to-red-100 rounded-xl p-6">
            <p className="text-sm md:text-base font-semibold mb-2 text-center text-gray-700">
              あと1週間 ({predictions.pregnancyWeeks + 1}週)
            </p>
            <h4 className="text-2xl md:text-3xl font-bold text-center text-gray-800">
              {formatCurrency(predictions.oneWeekMoney)}
            </h4>
          </div>
        )}

        {/* 2週間後 */}
        {predictions.pregnancyWeeks + 2 <= 40 && (
          <div className="bg-gradient-to-br from-pastel-lavender to-blue-100 rounded-xl p-6">
            <p className="text-sm md:text-base font-semibold mb-2 text-center text-gray-700">
              あと2週間 ({predictions.pregnancyWeeks + 2}週)
            </p>
            <h4 className="text-2xl md:text-3xl font-bold text-center text-gray-800">
              {formatCurrency(predictions.twoWeeksMoney)}
            </h4>
          </div>
        )}

        {/* 出産予定週 */}
        <div
          className={`rounded-xl p-6 ${
            predictions.isPostDue
              ? 'bg-gradient-to-br from-gray-400 to-gray-300'
              : 'bg-gradient-to-br from-pastel-mint to-green-100'
          }`}
        >
          <p className="text-sm md:text-base font-semibold mb-2 text-center text-gray-700">
            出産予定週 (40週)
          </p>
          <h4 className="text-2xl md:text-3xl font-bold text-center text-gray-800">
            {formatCurrency(predictions.deliveryMoney)}
          </h4>
        </div>
      </div>

      {/* 説明 */}
      <div className="mt-8 pt-8 border-t border-gray-300">
        <p className="text-sm text-gray-600 text-center">
          これらは現在の増加レート（
          <span className="font-semibold text-pastel-pink">{rate}円/秒</span>
          ）に基づいた予測です。
          <br />
          設定を変更するとこれらの値は自動的に更新されます。
        </p>
      </div>
    </div>
  );
};
