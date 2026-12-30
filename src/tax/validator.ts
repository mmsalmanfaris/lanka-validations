import { cleanIdentifier } from '../common/identifier';
import { createFailure, createSuccess } from '../common/utils';
import type { ValidationResult } from '../common/types';

const TIN_PATTERN = /^\d{9,10}$/;

/**
 * Validates the format of a Sri Lankan Taxpayer Identification Number (TIN) issued by IRD.
 * Accepts 9 or 10 digits. An NIC number is not a TIN: individuals register for a TIN
 * using their NIC, and IRD issues a separate number.
 *
 * @param tin - Taxpayer Identification Number. Spaces and hyphens are ignored.
 * @returns `true` for 9 or 10 digits. NIC numbers return `false`.
 *
 * @example
 * ```ts
 * isValidTIN('123456789'); // true
 * isValidTIN('921234567V'); // false
 * ```
 */
export function isValidTIN(tin: unknown): boolean {
  return TIN_PATTERN.test(cleanIdentifier(tin).replace(/[\s-]/g, ''));
}

/**
 * Validates a Sri Lankan VAT Registration Number issued by IRD.
 * Formats: 9 digits + optional '-7000' suffix (e.g. '123456789-7000' or '1234567897000') or 12 digits.
 *
 * @param vat - VAT registration number. Spaces are ignored; the only hyphen allowed is the one before `7000`.
 * @returns `true` for a recognised VAT number format.
 *
 * @example
 * ```ts
 * isValidVAT('123456789-7000'); // true
 * isValidVAT('123-456-789'); // false
 * ```
 */
export function isValidVAT(vat: unknown): boolean {
  return normalizeVat(cleanIdentifier(vat)) !== null;
}

/** Returns the VAT number in standard form, or `null` if its layout is not supported. */
function normalizeVat(cleaned: string): string | null {
  const compact = cleaned.replace(/\s/g, '');
  if (/^(?:\d{9}(?:-7000)?|\d{12})$/.test(compact)) return compact;
  return /^\d{9}7000$/.test(compact) ? `${compact.slice(0, 9)}-7000` : null;
}

/**
 * Validates a TIN returning detailed ValidationResult.
 *
 * @param tin - Taxpayer Identification Number.
 * @returns `{ isValid: true, data }` with the TIN without separators, or `{ isValid: false, error, errors, code }`.
 *
 * @example
 * ```ts
 * validateTIN('123-456-789').isValid; // true
 * ```
 */
export function validateTIN(tin: unknown): ValidationResult<string> {
  const cleaned = cleanIdentifier(tin);
  if (!cleaned) {
    return createFailure('TIN is required.', 'TIN_REQUIRED');
  }

  const digits = cleaned.replace(/[\s-]/g, '');
  if (!TIN_PATTERN.test(digits)) {
    return createFailure(
      'Invalid Sri Lankan Taxpayer Identification Number (TIN). Expected 9-10 digits.',
      'TIN_INVALID',
    );
  }

  return createSuccess(digits);
}

/**
 * Validates a VAT registration number returning detailed ValidationResult.
 *
 * @param vat - VAT registration number. Spaces are ignored; the only hyphen allowed is the one before `7000`.
 * @returns `{ isValid: true, data }` with the VAT number in standard form, or `{ isValid: false, error, errors, code }`.
 *
 * @example
 * ```ts
 * validateVAT('1234567897000').data; // '123456789-7000'
 * ```
 */
export function validateVAT(vat: unknown): ValidationResult<string> {
  const cleaned = cleanIdentifier(vat);
  if (!cleaned) {
    return createFailure('VAT number is required.', 'VAT_REQUIRED');
  }

  const normalized = normalizeVat(cleaned);
  if (!normalized) {
    return createFailure(
      'Invalid Sri Lankan VAT number. Expected format: 9 digits (e.g. "123456789-7000").',
      'VAT_INVALID',
    );
  }

  return createSuccess(normalized);
}
