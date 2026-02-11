import { useEffect } from 'react';
import { AppProvider, useAppContext } from './hooks/useAppContext';
import { useStorage } from './hooks/useStorage';
import { MainDisplay } from './components/MainDisplay';
import { SettingsPanel } from './components/SettingsPanel';
import { FuturePrediction } from './components/FuturePrediction';
import { calculateInitialMoney } from './utils/calculations';

/**
 * MoneyCounterContent コンポーネント
 * Context 内のコンテンツを描画するラッパーコンポーネント
 */
function MoneyCounterContent() {
  const { setMoney, setRate, setStartDate, startDate } = useAppContext();
  const { loadConfig } = useStorage();

  // マウント時に localStorage から設定を読み込み
  useEffect(() => {
    const config = loadConfig();
    if (config && config.rate && config.startDate) {
      // Rate を設定
      setRate(config.rate);

      // Start Date を設定
      const startDate = new Date(config.startDate);
      setStartDate(startDate);

      // 初期金額を計算
      const initialMoney = calculateInitialMoney(startDate, config.rate);
      setMoney(initialMoney);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 初回セットアップ判定
  const isInitialSetup = startDate === null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-100/60 via-pink-50/50 to-amber-50/60 py-8 md:py-12">
      <div className="max-w-7xl mx-auto px-4">
        {/* ヘッダー */}
        <header className="mb-12">
          <div className="text-center">
            <h1 className="text-4xl md:text-5xl font-bold text-gray-800 mb-2">
              Maternity Money Counter
            </h1>
            <p className="text-lg md:text-xl text-gray-600">
              妊娠期間、その価値を数字で実感
            </p>
          </div>
        </header>

        {/* 条件分岐レンダリング */}
        {isInitialSetup ? (
          /* 初回セットアップ画面 */
          <div className="flex items-center justify-center min-h-[calc(100vh-300px)] px-4">
            <div className="max-w-md w-full">
              <div className="mb-8 text-center">
                <h2 className="text-3xl font-bold text-gray-800 mb-4">
                  初回セットアップ
                </h2>
                <p className="text-gray-600 leading-relaxed">
                  最終月経日と増加レートを設定してください
                </p>
              </div>
              <SettingsPanel />
            </div>
          </div>
        ) : (
          /* メインアプリ画面 */
          <>
            {/* 金額表示 */}
            <div className="mb-8">
              <MainDisplay />
            </div>

            {/* 将来予測 */}
            <div className="mb-8">
              <FuturePrediction />
            </div>

            {/* 設定パネル */}
            <div className="mb-8">
              <SettingsPanel />
            </div>
          </>
        )}

        {/* フッター */}
        <footer className="text-center py-8 border-t border-gray-300 mt-12">
          <p className="text-sm text-gray-600">
            © 2026 Maternity Money Counter. All rights reserved.
          </p>
          <p className="text-xs text-gray-500 mt-2">
            医学的なアドバイスではなく、モチベーションサポートアプリです。
          </p>
        </footer>
      </div>
    </div>
  );
}

/**
 * MoneyCounterApp ルートコンポーネント
 * AppProvider でラップし、グローバル状態を提供する
 */
function App() {
  return (
    <AppProvider>
      <MoneyCounterContent />
    </AppProvider>
  );
}

export default App;
