import { cleanString } from './utils';

/**
 * `cleanString` for account, tax, phone, and licence numbers, whose separators are removed later.
 *
 * A number is usable only when it is a non-negative safe integer: its minus sign or decimal point
 * would be removed as a separator, and larger integers have already been rounded. Other finite
 * numbers are returned in exponent form, which no identifier matches, so they are reported as
 * malformed instead of missing. Internal; not re-exported.
 */
export function cleanIdentifier(input: unknown): string {
  const usable = typeof input !== 'number' || (Number.isSafeInteger(input) && input >= 0);
  return usable || !Number.isFinite(input) ? cleanString(input) : input.toExponential();
}
