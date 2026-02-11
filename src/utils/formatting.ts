/**
 * フォーマット ユーティリティ関数
 * 通貨、日付、妊娠週数などのフォーマットを提供
 */

/**
 * 金額を日本円形式でフォーマット
 *
 * @param amount - 金額（円）
 * @returns フォーマットされた文字列（例: "¥1,234,567"）
 *
 * @example
 * formatCurrency(1234567); // "¥1,234,567"
 * formatCurrency(0);       // "¥0"
 */
export const formatCurrency = (amount: number): string => {
  const formatter = new Intl.NumberFormat('ja-JP', {
    style: 'currency',
    currency: 'JPY',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });
  return formatter.format(amount);
};

/**
 * 日付をフォーマット
 *
 * @param date - フォーマット対象の日付
 * @param format - フォーマット形式（デフォルト: "YYYY-MM-DD"）
 * @returns フォーマットされた日付文字列
 *
 * @example
 * formatDate(new Date('2025-06-01')); // "2025-06-01"
 */
export const formatDate = (date: Date, format: string = 'YYYY-MM-DD'): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  if (format === 'YYYY-MM-DD') {
    return `${year}-${month}-${day}`;
  }

  // その他のフォーマットは必要に応じて拡張
  return `${year}-${month}-${day}`;
};

/**
 * 妊娠週数をフォーマット
 *
 * @param weeks - 妊娠週数
 * @returns フォーマットされた文字列（例: "20週"）
 *
 * @example
 * formatPregnancyWeeks(20);  // "20週"
 * formatPregnancyWeeks(40);  // "40週（出産予定日）"
 */
export const formatPregnancyWeeks = (weeks: number): string => {
  if (weeks === 40) {
    return `${weeks}週（出産予定日）`;
  }
  if (weeks > 40) {
    return `${weeks}週（過期妊娠）`;
  }
  return `${weeks}週`;
};
