/**
 * 計算ユーティリティ関数
 * 金額、妊娠週数、将来予測などの計算を提供
 */

/**
 * 指定された日付から現在までの経過秒数を計算
 *
 * @param startDate - 開始日付
 * @returns 経過秒数（整数）
 *
 * @example
 * const pastDate = new Date('2025-06-01');
 * const elapsed = calculateElapsedSeconds(pastDate); // 秒数
 */
export const calculateElapsedSeconds = (startDate: Date): number => {
  const now = new Date();
  const diffMs = now.getTime() - startDate.getTime();
  return Math.floor(diffMs / 1000);
};

/**
 * 経過秒数から金額を計算
 *
 * @param seconds - 経過秒数
 * @param rate - 増加レート（円/秒）
 * @returns 計算された金額（円）
 *
 * @example
 * const seconds = 24 * 60 * 60; // 1日
 * const rate = 0.5; // 0.5円/秒
 * const money = calculateMoneyFromElapsed(seconds, rate); // 43200
 */
export const calculateMoneyFromElapsed = (seconds: number, rate: number): number => {
  return seconds * rate;
};

/**
 * 最終月経日から現在までの妊娠週数を計算
 *
 * @param startDate - 最終月経日
 * @returns 妊娠週数（整数、小数点以下切り捨て）
 *
 * @example
 * const lmp = new Date('2025-06-01');
 * const weeks = calculatePregnancyWeeks(lmp); // 現在の妊娠週数
 */
export const calculatePregnancyWeeks = (startDate: Date): number => {
  const elapsedSeconds = calculateElapsedSeconds(startDate);
  const weeks = Math.floor(elapsedSeconds / (7 * 24 * 60 * 60));
  return weeks;
};

/**
 * 指定された週数先の日付を計算
 *
 * @param startDate - 基準日付
 * @param weeksAhead - 先の週数
 * @returns 計算された日付
 *
 * @example
 * const lmp = new Date('2025-06-01');
 * const deliveryDate = calculateFutureDate(lmp, 40); // 出産予定日
 */
export const calculateFutureDate = (startDate: Date, weeksAhead: number): Date => {
  const daysAhead = weeksAhead * 7;
  const futureDate = new Date(startDate.getTime() + daysAhead * 24 * 60 * 60 * 1000);
  return futureDate;
};

/**
 * 最終月経日から現在までの累積金額を計算
 *
 * @param startDate - 最終月経日
 * @param rate - 増加レート（円/秒）
 * @returns 累積金額（円）
 *
 * @example
 * const lmp = new Date('2025-06-01');
 * const rate = 0.5;
 * const money = calculateInitialMoney(lmp, rate);
 */
export const calculateInitialMoney = (startDate: Date, rate: number): number => {
  const elapsedSeconds = calculateElapsedSeconds(startDate);
  return calculateMoneyFromElapsed(elapsedSeconds, rate);
};

/**
 * 指定された週数先の予測金額を計算
 *
 * @param startDate - 最終月経日
 * @param rate - 増加レート（円/秒）
 * @param weeksAhead - 先の週数
 * @returns 予測金額（円）
 *
 * @example
 * const lmp = new Date('2025-06-01');
 * const rate = 0.5;
 * const oneWeekMoney = predictFutureMoney(lmp, rate, 1);
 * const deliveryMoney = predictFutureMoney(lmp, rate, 40);
 */
export const predictFutureMoney = (
  startDate: Date,
  rate: number,
  weeksAhead: number
): number => {
  const weeksInSeconds = weeksAhead * 7 * 24 * 60 * 60;
  const totalElapsedSeconds = calculateElapsedSeconds(startDate) + weeksInSeconds;
  return calculateMoneyFromElapsed(totalElapsedSeconds, rate);
};
