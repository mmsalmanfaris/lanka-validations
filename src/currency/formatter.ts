import { roundToUnits, unitsToText } from './amount-text';
import type { FormatLkrOptions } from './types';

const THOUSANDS = /\B(?=(?:\d{3})+$)/g;
/** South Asian grouping: the last three digits, then pairs (12,34,567). */
const LAKHS = /\B(?=(?:\d{2})*\d{3}$)/g;

/** Like `toFixed`, but rounds the amount as written, so 1.005 becomes '1.01' as in `lkrToWords`. */
function toFixedText(amount: number, decimals: number): string {
  if (!Number.isFinite(amount)) return amount.toFixed(decimals);
  // Reading the places back from '0.00' keeps the checks that toFixed makes on `decimals`.
  const places = (0).toFixed(decimals).slice(2).length;
  return unitsToText(roundToUnits(amount, places), places);
}

/**
 * Formats a number as Sri Lankan Rupee currency string.
 *
 * @param amount - Amount in rupees. Rounded half away from zero to the requested decimals.
 * @param options - Optional symbol, symbol position, decimals, grouping, and `lakhScale` for South Asian grouping.
 * @returns The formatted amount.
 *
 * @example
 * ```ts
 * formatLKR(1500); // 'Rs. 1,500.00'
 * formatLKR(1500000, { lakhScale: true }); // 'Rs. 15,00,000.00'
 * formatLKR(1500, { symbol: 'LKR' }); // 'LKR 1,500.00'
 * formatLKR(250, { symbol: 'රු.' }); // 'රු. 250.00'
 * ```
 */
export function formatLKR(amount: number, options?: FormatLkrOptions): string {
  const symbol = options?.symbol !== undefined ? options.symbol : 'Rs. ';
  const position = options?.symbolPosition ?? 'prefix';

  let formattedNum = toFixedText(amount, options?.decimals ?? 2);
  if (options?.useGrouping ?? true) {
    const parts = formattedNum.split('.');
    parts[0] = parts[0]!.replace(options?.lakhScale ? LAKHS : THOUSANDS, ',');
    formattedNum = parts.join('.');
  }

  const sym = symbol.trim() ? `${symbol.trim()} ` : '';

  if (position === 'suffix') {
    return `${formattedNum} ${symbol}`.trim();
  }

  return `${sym}${formattedNum}`;
}
