import { cleanString, createFailure, createSuccess, padZero } from '../common/utils';
import type { ValidationResult } from '../common/types';
import { MAJOR_CITIES, POSTAL_PREFIXES, type PrefixMapping } from './data';
import type { PostalCodeInfo } from './types';

/**
 * Normalizes a postal code into a 5-digit string (e.g. 100 -> '00100').
 *
 * @param input - Postal code as text or an integer. Shorter codes are padded to five digits.
 * @returns The five-digit code, or `null` if the input is not one to five digits.
 *
 * @example
 * ```ts
 * normalizePostalCode(100); // '00100'
 * normalizePostalCode('20000'); // '20000'
 * normalizePostalCode('2000A'); // null
 * ```
 */
export function normalizePostalCode(input: unknown): string | null {
  if (typeof input === 'number') {
    if (!Number.isInteger(input) || input < 0 || input > 99999) return null;
    return padZero(input, 5);
  }

  const cleaned = cleanString(input);
  if (!/^[0-9]{1,5}$/.test(cleaned)) return null;

  return cleaned.padStart(5, '0');
}

/** Finds the longest prefix in `POSTAL_PREFIXES` that matches a five-digit code. */
function findPrefix(code: string): PrefixMapping | undefined {
  for (let length = code.length; length >= 2; length--) {
    const mapping = POSTAL_PREFIXES[code.slice(0, length)];
    if (mapping) return mapping;
  }
  return undefined;
}

/**
 * Looks up district, province, and primary city for a Sri Lankan 5-digit postal code.
 * Returns PostalCodeInfo or null if not a recognized postal code range.
 *
 * @param code - Postal code to look up.
 * @returns District, province, and (for selected cities) the city, or `null` if the prefix is unknown.
 *
 * @example
 * ```ts
 * lookupPostalCode('20000')?.district; // 'Kandy'
 * lookupPostalCode('00100')?.primaryCity; // 'Colombo 01 (Fort)'
 * ```
 */
export function lookupPostalCode(code: unknown): PostalCodeInfo | null {
  const normalized = normalizePostalCode(code);
  if (!normalized) return null;

  const mapping = findPrefix(normalized);
  if (!mapping) return null;

  const primaryCity = MAJOR_CITIES[normalized];

  return {
    code: normalized,
    district: mapping.district,
    province: mapping.province,
    primaryCity,
  };
}

/**
 * Validates whether the given code is a valid 5-digit Sri Lankan postal code.
 *
 * @param code - Postal code to check.
 * @returns `true` if the code is five digits with a known district prefix. Exact post-office assignment is not checked.
 *
 * @example
 * ```ts
 * isValidPostalCode('00100'); // true
 * isValidPostalCode('abc20000'); // false
 * ```
 */
export function isValidPostalCode(code: unknown): boolean {
  return lookupPostalCode(code) !== null;
}

/**
 * Validates a Sri Lankan postal code returning detailed ValidationResult.
 *
 * @param code - Postal code to check.
 * @returns `{ isValid: true, data }` with `PostalCodeInfo`, or `{ isValid: false, error, errors, code }`.
 *
 * @example
 * ```ts
 * validatePostalCode('20000').isValid; // true
 * ```
 */
export function validatePostalCode(code: unknown): ValidationResult<PostalCodeInfo> {
  const info = lookupPostalCode(code);
  if (info) return createSuccess(info);

  if (!normalizePostalCode(code)) {
    return createFailure(
      'Invalid postal code format. Expected a 5-digit code (e.g. "00100", "20000").',
      'POSTAL_CODE_INVALID_FORMAT',
    );
  }

  return createFailure(
    'Postal code is not within the bundled Sri Lankan postal district ranges.',
    'POSTAL_CODE_OUT_OF_RANGE',
  );
}
