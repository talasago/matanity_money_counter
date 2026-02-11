import { useEffect } from 'react';
import { useAppContext } from '../hooks/useAppContext';
import { calculatePregnancyWeeks } from '../utils/calculations';
import { formatCurrency } from '../utils/formatting';

/**
 * MainDisplay コンポーネント
 * リアルタイムに増加する累積金額と妊娠週数を表示
 */
export const MainDisplay = () => {
  const { money, setMoney, rate, startDate } = useAppContext();

  // 1秒ごとに金額を更新するタイマー
  useEffect(() => {
    if (rate <= 0) return;

    const intervalId = setInterval(() => {
      setMoney((prevMoney) => prevMoney + rate);
    }, 1000);

    return () => clearInterval(intervalId);
  }, [rate, setMoney]);

  // 妊娠週数を計算
  const pregnancyWeeks = startDate ? calculatePregnancyWeeks(startDate) : 0;

  return (
    <div className="w-full bg-white rounded-2xl shadow-lg p-8 md:p-10">
      {/* タイトル */}
      <h2 className="text-2xl md:text-3xl font-bold text-gray-800 text-center mb-8">
        現在の状況
      </h2>

      {/* カード横並びレイアウト - 更新済み */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        {/* メインの金額表示 */}
        <div className="text-center">
          <div className="bg-gray-50 rounded-xl border border-gray-200 p-6">
            <p className="text-base md:text-lg text-gray-600 mb-3">累積金額</p>
            <h1 className="text-3xl md:text-4xl font-bold text-gray-800">
              {formatCurrency(money)}
            </h1>
          </div>
        </div>

        {/* 妊娠週数表示 */}
        <div className="text-center">
          <div className="bg-pink-50 rounded-xl border border-pink-200 p-6">
            <p className="text-base md:text-lg text-gray-600 mb-3">妊娠経過</p>
            <h2 className="text-3xl md:text-4xl font-semibold text-pink-700">
              {pregnancyWeeks}週
            </h2>
          </div>
        </div>
      </div>
    </div>
  );
};
