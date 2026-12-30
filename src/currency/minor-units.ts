import type { ValidationResult } from '../common/types';
import { cleanString, createFailure, createSuccess } from '../common/utils';
import { splitAmount, unitsToText } from './amount-text';

/** What {@link validateLKRDecimal} does with more than two decimal places: reject the input, round half up, or truncate. */
export type ExcessDecimalPolicy = 'reject' | 'round' | 'truncate';

/** Options for {@link validateLKRDecimal} and {@link parseLKRMinorUnits}. */
export interface LkrDecimalOptions {
  /** Reject negative amounts unless explicitly enabled. */
  allowNegative?: boolean;
  /** Behavior when more than two decimal places are supplied. Defaults to reject. */
  excessDecimals?: ExcessDecimalPolicy;
  /** Maximum absolute amount in cents. Defaults to Number.MAX_SAFE_INTEGER cents. */
  maxMinorUnits?: bigint;
}

/** An exact LKR amount from {@link validateLKRDecimal}. */
export interface LkrMinorUnitAmount {
  /** Exact signed amount in cents. */
  minorUnits: bigint;
  /** Canonical decimal representation without a currency symbol or grouping. */
  decimal: string;
}

/** Default maximum absolute amount, in cents, accepted by {@link validateLKRDecimal} (`Number.MAX_SAFE_INTEGER`). */
export const MAX_LKR_MINOR_UNITS = BigInt(Number.MAX_SAFE_INTEGER);

/**
 *  Formats an exact cents value as an ungrouped decimal string.
 *
 * @param minorUnits - Exact amount in cents.
 * @returns The amount as an ungrouped decimal string without a symbol.
 *
 * @example
 * ```ts
 * formatLKRMinorUnits(125050n); // '1250.50'
 * formatLKRMinorUnits(-5n); // '-0.05'
 * ```
 */
export function formatLKRMinorUnits(minorUnits: bigint): string {
  return unitsToText(minorUnits, 2);
}

/**
 * Parses a decimal string into exact cents. Numbers are intentionally rejected
 * because they may already have lost decimal precision.
 *
 * @param input - Amount as a decimal string. Numbers are rejected because they may already have lost precision.
 * @param options - Optional `allowNegative`, `excessDecimals` (`'reject'`, `'round'`, `'truncate'`), and `maxMinorUnits`.
 * @returns `{ isValid: true, data }` with `{ minorUnits, decimal }`, or `{ isValid: false, error, errors, code }`.
 *
 * @example
 * ```ts
 * validateLKRDecimal('1,250.50').isValid; // true
 * validateLKRDecimal('1.005').code; // 'CURRENCY_EXCESS_DECIMALS'
 * ```
 */
export function validateLKRDecimal(
  input: unknown,
  options: LkrDecimalOptions = {},
): ValidationResult<LkrMinorUnitAmount> {
  if (typeof input !== 'string') {
    return createFailure('Expected a decimal string.', 'CURRENCY_INVALID');
  }

  const value = cleanString(input);
  if (!value) return createFailure('Currency amount is required.', 'CURRENCY_REQUIRED');

  const parts = splitAmount(value);
  if (!parts) return createFailure('Currency amount is invalid.', 'CURRENCY_INVALID');
  const { negative, whole, fraction } = parts;
  if (negative && !options.allowNegative) {
    return createFailure('Negative amounts are not allowed.', 'CURRENCY_NEGATIVE');
  }

  const policy = options.excessDecimals ?? 'reject';
  if (fraction.length > 2 && policy === 'reject') {
    return createFailure('Amount has more than two decimal places.', 'CURRENCY_EXCESS_DECIMALS');
  }

  let absoluteMinor = BigInt(whole) * 100n + BigInt(fraction.slice(0, 2).padEnd(2, '0'));
  if (fraction.length > 2 && policy === 'round' && Number(fraction[2]) >= 5) absoluteMinor += 1n;

  const max = options.maxMinorUnits ?? MAX_LKR_MINOR_UNITS;
  if (max < 0n)
    return createFailure('Maximum minor units must not be negative.', 'CURRENCY_INVALID');
  if (absoluteMinor > max)
    return createFailure('Amount exceeds the maximum.', 'CURRENCY_EXCEEDS_MAX');

  const minorUnits = negative && absoluteMinor !== 0n ? -absoluteMinor : absoluteMinor;
  return createSuccess({ minorUnits, decimal: formatLKRMinorUnits(minorUnits) });
}

/**
 *  Returns exact cents, or null when the decimal string is invalid.
 *
 * @param input - Amount as a decimal string.
 * @param options - Same options as `validateLKRDecimal`.
 * @returns The exact amount in cents as a `bigint`, or `null` if invalid.
 *
 * @example
 * ```ts
 * parseLKRMinorUnits('1250.50'); // 125050n
 * parseLKRMinorUnits('1.005', { excessDecimals: 'round' }); // 101n
 * ```
 */
export function parseLKRMinorUnits(input: unknown, options?: LkrDecimalOptions): bigint | null {
  const result = validateLKRDecimal(input, options);
  return result.isValid ? result.data.minorUnits : null;
}
