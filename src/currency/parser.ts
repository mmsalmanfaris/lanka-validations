import { cleanString } from '../common/utils';
import { splitAmount } from './amount-text';

/** Maximum magnitude accepted by the floating-point parser (rupees). */
export const MAX_LKR_AMOUNT = Number.MAX_SAFE_INTEGER / 100;

/**
 * Parses ungrouped, Western-grouped or South Asian-grouped amounts.
 * One optional currency prefix OR suffix is allowed, with a minus sign before
 * or after the prefix, or enclosing parentheses, for negatives. Returns an approximate JS number;
 * fractional digits are preserved without rounding, subject to Number precision.
 *
 * @param input - Amount as a number or text. Accepts `Rs.`/`LKR`/`රු.`/`ரூ.` before or after, Western or lakh grouping, and `-` or parentheses for negatives.
 * @returns The amount as a JavaScript number, or `null` if malformed. Use `parseLKRMinorUnits` for exact money.
 *
 * @example
 * ```ts
 * parseLKR('Rs. 12,34,567.50'); // 1234567.5
 * parseLKR('(1,500)'); // -1500
 * parseLKR('Rs. -1,500.00'); // -1500
 * parseLKR('1,2,3'); // null
 * ```
 */
export function parseLKR(input: unknown): number | null {
  const amount = typeof input === 'number' ? input : textToNumber(cleanString(input));
  // NaN and infinities fail the comparison. `|| 0` turns negative zero into zero.
  return Math.abs(amount) <= MAX_LKR_AMOUNT ? amount || 0 : null;
}

function textToNumber(text: string): number {
  const parts = splitAmount(text);
  return parts ? Number(`${parts.negative ? '-' : ''}${parts.whole}.${parts.fraction}`) : NaN;
}
