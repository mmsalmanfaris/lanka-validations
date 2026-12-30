import { cleanString, isLeapYear, padZero } from '../common/utils';
import type { Gender, NicFormat, NicInfo, NicOptions } from './types';

/** Month lengths used by NIC day numbers. February has 29 days in every year. */
const DAYS_IN_MONTH = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

/**
 * Parses an NIC day value, after removing the 500 gender offset, into a calendar date.
 * NIC day numbers count February as 29 days in every year, so 1 March is day 061 and
 * 31 December is day 366 in common years too. Day 060 is 29 February; a common year
 * has no such date, so it is read as 28 February.
 *
 * @param year - Four-digit birth year.
 * @param dayOfYear - Day of year from the NIC (1 to 366), after removing the 500 offset for women.
 * @returns `{ month, day }`, or `null` if the day is out of range.
 *
 * @example
 * ```ts
 * parseNicDayOfYear(1992, 123); // { month: 5, day: 2 }
 * ```
 */
export function parseNicDayOfYear(
  year: number,
  dayOfYear: number,
): { month: number; day: number } | null {
  if (!Number.isInteger(year) || !Number.isInteger(dayOfYear) || dayOfYear < 1 || dayOfYear > 366) {
    return null;
  }

  let remaining = dayOfYear;
  let month = 0;

  for (let i = 0; i < DAYS_IN_MONTH.length; i++) {
    const daysInThisMonth = DAYS_IN_MONTH[i]!;
    if (remaining <= daysInThisMonth) {
      month = i + 1;
      break;
    }
    remaining -= daysInThisMonth;
  }

  const day = month === 2 && remaining === 29 && !isLeapYear(year) ? 28 : remaining;
  return { month, day };
}

/**
 * Parses a Sri Lankan National Identity Card number.
 * Returns structured NicInfo if valid, or null if invalid.
 *
 * @param rawNic - NIC number, old or new format. Strings and finite numbers are accepted; other types return a failure without throwing.
 * @param options - Optional `{ referenceDate }` used for age and future-date checks. Defaults to today.
 * @returns Decoded details (date of birth, age, gender, both formats), or `null` if the NIC is invalid.
 *
 * @example
 * ```ts
 * parseNic('921234567V')?.dobString; // '1992-05-02'
 * parseNic('921234567V')?.gender; // 'male'
 * parseNic('921234567V')?.newNic; // '199212304567'
 * parseNic('invalid'); // null
 * ```
 */
export function parseNic(rawNic: unknown, options?: NicOptions): NicInfo | null {
  const result = decodeNic(rawNic, options);
  return 'code' in result ? null : result;
}

/** Why an NIC is invalid, with the values `validateNic` needs for its error message. */
export type NicFailure =
  | { code: 'NIC_REQUIRED' | 'NIC_INVALID_FORMAT' | 'NIC_INVALID_OPTIONS' | 'NIC_FUTURE_DOB' }
  | { code: 'NIC_INVALID_YEAR'; year: number; currentYear: number }
  | { code: 'NIC_INVALID_DAY'; rawDays: number };

/**
 * Decodes an NIC in a single pass, returning its details or the reason it is invalid.
 * Shared by `parseNic` and `validateNic`; not part of the public API.
 */
export function decodeNic(rawNic: unknown, options?: NicOptions): NicInfo | NicFailure {
  return decodeCleanNic(cleanString(rawNic).toUpperCase(), options);
}

/** `decodeNic` for text that is already trimmed and in upper case. */
export function decodeCleanNic(cleaned: string, options?: NicOptions): NicInfo | NicFailure {
  if (!cleaned) return { code: 'NIC_REQUIRED' };

  let format: NicFormat;
  let year: number;
  let rawDays: number;
  let serial: string;
  let checkDigit: number;
  let isVoter: boolean | null = null;
  let newNic: string;
  let oldNic: string | null = null;

  if (/^\d{9}[VX]$/.test(cleaned)) {
    format = 'old';
    const yearShort = parseInt(cleaned.substring(0, 2), 10);
    year = 1900 + yearShort;
    rawDays = parseInt(cleaned.substring(2, 5), 10);
    serial = cleaned.substring(5, 8);
    checkDigit = parseInt(cleaned.substring(8, 9), 10);
    isVoter = cleaned.charAt(9) === 'V';

    // Convert to new NIC: 19YY + DDD + 0 + SSS + C
    newNic = `19${cleaned.substring(0, 2)}${cleaned.substring(2, 5)}0${serial}${checkDigit}`;
    oldNic = cleaned;
  } else if (/^\d{12}$/.test(cleaned)) {
    format = 'new';
    year = parseInt(cleaned.substring(0, 4), 10);
    rawDays = parseInt(cleaned.substring(4, 7), 10);
    serial = cleaned.substring(7, 11);
    checkDigit = parseInt(cleaned.substring(11, 12), 10);
    newNic = cleaned;

    // Convert to old NIC if born between 1900 and 1999 and 4th serial digit starts with '0'
    if (year >= 1900 && year <= 1999 && serial.startsWith('0')) {
      const shortYear = year.toString().slice(2);
      const daysStr = cleaned.substring(4, 7);
      const oldSerial = serial.slice(1);
      oldNic = `${shortYear}${daysStr}${oldSerial}${checkDigit}V`;
    }
  } else {
    return { code: 'NIC_INVALID_FORMAT' };
  }

  const today = options?.referenceDate ?? new Date();
  if (!(today instanceof Date) || !Number.isFinite(today.getTime())) {
    return { code: 'NIC_INVALID_OPTIONS' };
  }

  // Validate year range
  const currentYear = today.getUTCFullYear();
  if (year < 1850 || year > currentYear) {
    return { code: 'NIC_INVALID_YEAR', year, currentYear };
  }

  // Determine gender and actual day of year
  let gender: Gender;
  let dayOfYear: number;

  if (rawDays > 500) {
    gender = 'female';
    dayOfYear = rawDays - 500;
  } else {
    gender = 'male';
    dayOfYear = rawDays;
  }

  const dateParts = parseNicDayOfYear(year, dayOfYear);
  if (!dateParts) return { code: 'NIC_INVALID_DAY', rawDays };

  const dob = new Date(Date.UTC(year, dateParts.month - 1, dateParts.day));
  const dobString = `${year}-${padZero(dateParts.month, 2)}-${padZero(dateParts.day, 2)}`;

  // Calculate age
  if (dob.getTime() > today.getTime()) return { code: 'NIC_FUTURE_DOB' };
  let age = today.getUTCFullYear() - year;
  const birthMonth = dateParts.month - 1;
  const currentMonth = today.getUTCMonth();
  if (
    currentMonth < birthMonth ||
    (currentMonth === birthMonth && today.getUTCDate() < dateParts.day)
  ) {
    age--;
  }

  return {
    nic: cleaned,
    format,
    year,
    dayOfYear,
    gender,
    dob,
    dobString,
    age: Math.max(0, age),
    serial,
    checkDigit,
    isVoter,
    newNic,
    oldNic,
  };
}
