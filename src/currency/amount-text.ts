/** An amount split into its sign, whole digits, and decimal digits, without a symbol or commas. */
export interface AmountParts {
  negative: boolean;
  whole: string;
  fraction: string;
}

const SYMBOL_PREFIX = /^(?:Rs\.?|රු\.?|ரூ\.?|LKR)\s*/i;
const SYMBOL_SUFFIX = /\s*(?:Rs\.?|රු\.?|ரூ\.?|LKR)$/i;
/** Ungrouped, Western-grouped, or South Asian-grouped digits with optional decimals. */
const NUMBER =
  /^([0-9]+|[0-9]{1,3}(?:,[0-9]{3})+|[0-9]{1,2}(?:,[0-9]{2})+,[0-9]{3})(?:\.([0-9]+))?$/;

/**
 * Splits trimmed text such as `Rs. 1,500.50`, `-500 LKR`, or `(500)` into its parts, or returns
 * `null` if it is malformed. One symbol is allowed, before or after the digits, and one negative
 * marker: parentheses, or a minus sign before or after the symbol.
 *
 * Shared by the number and exact-cents parsers so they accept the same text. Internal; not re-exported.
 */
export function splitAmount(text: string): AmountParts | null {
  let rest = text;
  let negative = false;
  const takeMinus = () => {
    if (!rest.startsWith('-')) return;
    negative = true;
    rest = rest.slice(1).trim();
  };

  if (rest.startsWith('(') && rest.endsWith(')')) {
    negative = true;
    rest = rest.slice(1, -1).trim();
  } else {
    takeMinus();
  }

  if (SYMBOL_PREFIX.test(rest)) {
    rest = rest.replace(SYMBOL_PREFIX, '');
    // `formatLKR` writes negative amounts as 'Rs. -500.00'.
    if (!negative) takeMinus();
  } else {
    rest = rest.replace(SYMBOL_SUFFIX, '');
  }

  // Grouping must be validated before commas are removed.
  const match = NUMBER.exec(rest);
  return match && { negative, whole: match[1]!.replace(/,/g, ''), fraction: match[2] ?? '' };
}

/**
 * Rounds a finite amount half away from zero to `places` decimals and returns it as a count of the
 * last place, such as cents. Rounds the number as written, because binary arithmetic gets ties
 * wrong: 1.005 is 101 cents, although `1.005 * 100` is slightly below 100.5. Internal; not re-exported.
 */
export function roundToUnits(amount: number, places: number): bigint {
  const [coefficient, exponent = '0'] = Math.abs(amount).toString().split('e');
  const [whole, fraction = ''] = coefficient!.split('.');
  const shift = Number(exponent) + places - fraction.length;
  // Powers of ten are written as text because builds for old browsers turn `**` into `Math.pow`,
  // which throws on bigint.
  const digits = BigInt(`${whole}${fraction}${'0'.repeat(Math.max(shift, 0))}`);
  const divisor = BigInt(`1${'0'.repeat(Math.max(-shift, 0))}`);
  const units = (digits + divisor / 2n) / divisor;
  return amount < 0 ? -units : units;
}

/** Writes a count of the last decimal place as text: 125050n with 2 places is '1250.50'. Internal; not re-exported. */
export function unitsToText(units: bigint, places: number): string {
  const digits = (units < 0n ? -units : units).toString().padStart(places + 1, '0');
  const point = digits.length - places;
  const text = places > 0 ? `${digits.slice(0, point)}.${digits.slice(point)}` : digits;
  return units < 0n ? `-${text}` : text;
}
