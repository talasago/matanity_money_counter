/**
 * アプリケーション全体の状態
 */
export interface AppState {
  money: number;
  rate: number;
  startDate: Date | null;
}

/**
 * AppContext の値の型定義
 */
export interface AppContextValue extends AppState {
  setMoney: (value: number) => void;
  setRate: (value: number) => void;
  setStartDate: (value: Date | null) => void;
}

/**
 * localStorage の設定データ型
 */
export interface StorageConfig {
  rate: number;
  startDate: string; // ISO 8601 format
}

/**
 * バリデーション結果の型定義
 */
export interface ValidationResult {
  valid: boolean;
  error?: string;
}

/**
 * 将来予測アイテムの型定義
 */
export interface PredictionItem {
  label: string;
  amount: number;
}
