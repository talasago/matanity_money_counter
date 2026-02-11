import { createContext, useContext, useState, useMemo, ReactNode, Dispatch, SetStateAction } from 'react';

/**
 * アプリケーション全体の状態を管理するContextの型定義
 */
export interface AppContextValue {
  money: number;
  setMoney: Dispatch<SetStateAction<number>>;
  rate: number;
  setRate: Dispatch<SetStateAction<number>>;
  startDate: Date | null;
  setStartDate: Dispatch<SetStateAction<Date | null>>;
}

/**
 * AppContext の作成
 */
export const AppContext = createContext<AppContextValue | undefined>(undefined);

/**
 * AppProvider のプロパティ型定義
 */
interface AppProviderProps {
  children: ReactNode;
}

/**
 * AppProvider コンポーネント
 * アプリケーション全体の状態を提供する
 */
export const AppProvider = ({ children }: AppProviderProps) => {
  const [money, setMoney] = useState<number>(0);
  const [rate, setRate] = useState<number>(1);
  const [startDate, setStartDate] = useState<Date | null>(null);

  const value: AppContextValue = useMemo(
    () => ({
      money,
      setMoney,
      rate,
      setRate,
      startDate,
      setStartDate,
    }),
    [money, rate, startDate]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

/**
 * useAppContext カスタムフック
 * AppContext にアクセスするためのフック
 * Provider 外で使用された場合はエラーをスロー
 */
export const useAppContext = (): AppContextValue => {
  const context = useContext(AppContext);

  if (context === undefined) {
    throw new Error('useAppContext must be used within AppProvider');
  }

  return context;
};
