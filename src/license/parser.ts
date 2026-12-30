import { cleanIdentifier } from '../common/identifier';
import { decodeCleanNic } from '../nic/parser';
import type { DrivingLicenseInfo } from './types';

/**
 * Parses a Sri Lankan Driving License number.
 * Supports:
 * - Legacy DMT format: B followed by 7 digits (e.g. B1234567)
 * - Modern Smart Card format: DMT B-number or NIC-based license
 *
 * @param rawLicense - Driving licence number. Strings and finite numbers are accepted; other types return a failure without throwing.
 * @returns The detected format and number, or `null` if invalid.
 *
 * @example
 * ```ts
 * parseDrivingLicense('B1234567')?.format; // 'smart_card_b'
 * ```
 */
export function parseDrivingLicense(rawLicense: unknown): DrivingLicenseInfo | null {
  const result = decodeDrivingLicense(rawLicense);
  return typeof result === 'string' ? null : result;
}

/** Error code for a driving licence number that is invalid. */
export type LicenseFailureCode = 'LICENSE_REQUIRED' | 'LICENSE_INVALID';

/**
 * Parses a driving licence number in a single pass, returning its details or an error code.
 * Shared by `parseDrivingLicense` and `validateDrivingLicense`; not part of the public API.
 */
export function decodeDrivingLicense(rawLicense: unknown): DrivingLicenseInfo | LicenseFailureCode {
  const text = cleanIdentifier(rawLicense);
  if (!text) return 'LICENSE_REQUIRED';
  const cleaned = text.toUpperCase().replace(/[\s-]/g, '');

  // Check DMT B format: B + 7 digits
  if (/^B\d{7}$/.test(cleaned)) {
    return {
      license: cleaned,
      format: 'smart_card_b',
      number: cleaned.slice(1),
    };
  }

  // Check old DMT numeric only format (7 digits)
  if (/^\d{7}$/.test(cleaned)) {
    return {
      license: `B${cleaned}`,
      format: 'legacy',
      number: cleaned,
    };
  }

  // Check NIC-based driving license (common on new DMT smart cards)
  const nicInfo = decodeCleanNic(cleaned);
  if (!('code' in nicInfo)) {
    return {
      license: nicInfo.nic,
      format: 'nic_based',
      number: nicInfo.nic,
      nicFormat: nicInfo.format,
    };
  }

  return 'LICENSE_INVALID';
}
