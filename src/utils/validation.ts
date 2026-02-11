/**
 * Validation utility module
 * Provides validation functions for rate and startDate inputs
 */

/**
 * Validation result interface
 */
export interface ValidationResult {
  valid: boolean;
  error?: string;
}

/**
 * Check if a rate value is valid (positive number)
 * @param value - The rate value to validate
 * @returns true if the rate is valid, false otherwise
 */
export const isValidRate = (value: string | number): boolean => {
  const num = typeof value === 'string' ? parseFloat(value) : value;
  return !isNaN(num) && isFinite(num) && num > 0;
};

/**
 * Check if a date is valid and in the past
 * @param date - The date to validate
 * @returns true if the date is valid and in the past, false otherwise
 */
export const isValidDate = (date: string | Date): boolean => {
  let dateObj: Date;

  if (typeof date === 'string') {
    if (!date) return false;
    dateObj = new Date(date);
  } else {
    dateObj = date;
  }

  // Check if date is valid
  if (isNaN(dateObj.getTime())) return false;

  // Check if date is in the past
  const now = new Date();
  return dateObj < now;
};

/**
 * Validate rate input with error message
 * @param value - The rate value to validate
 * @returns ValidationResult with valid flag and optional error message
 */
export const validateRate = (value: string | number): ValidationResult => {
  if (!isValidRate(value)) {
    return {
      valid: false,
      error: '有効な正の数値を入力してください',
    };
  }

  return { valid: true };
};

/**
 * Validate start date input with error message
 * @param date - The date to validate
 * @returns ValidationResult with valid flag and optional error message
 */
export const validateStartDate = (date: string | Date): ValidationResult => {
  if (!isValidDate(date)) {
    return {
      valid: false,
      error: '最終月経日は現在より過去の日付を入力してください',
    };
  }

  return { valid: true };
};
