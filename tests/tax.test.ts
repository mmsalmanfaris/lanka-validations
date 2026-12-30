import { describe, expect, it } from 'vitest';
import { isValidTIN, isValidVAT, validateTIN, validateVAT } from '../src/tax';

describe('Tax Module', () => {
  it('validates 9-digit and 10-digit TIN numbers', () => {
    expect(isValidTIN('123456789')).toBe(true);
    expect(isValidTIN('1234567890')).toBe(true);
  });

  it('rejects NIC numbers, which are not TINs', () => {
    expect(isValidTIN('921234567V')).toBe(false);
    expect(isValidTIN('199212304567')).toBe(false);
  });

  it('rejects invalid TIN numbers', () => {
    expect(isValidTIN('123')).toBe(false);
    expect(isValidTIN('abc')).toBe(false);
  });

  it('rejects empty TIN and VAT numbers', () => {
    expect(isValidTIN('')).toBe(false);
    expect(validateTIN(' - ').code).toBe('TIN_INVALID');
    expect(isValidVAT('')).toBe(false);
    expect(isValidVAT(null)).toBe(false);
  });

  it('validates VAT registration numbers', () => {
    expect(isValidVAT('123456789-7000')).toBe(true);
    expect(isValidVAT('1234567897000')).toBe(true);
    expect(isValidVAT('123456789')).toBe(true);
    expect(isValidVAT('123456789012')).toBe(true);
    expect(isValidVAT('invalid')).toBe(false);
  });

  it.each(['0-0-0-0-0-0-0-0-0', '123-456-789', '123456789-', '123456789--7000', '1234-5678-9012'])(
    'rejects VAT number %s, which has a hyphen in an unsupported position',
    (value) => {
      expect(isValidVAT(value)).toBe(false);
      expect(validateVAT(value).code).toBe('VAT_INVALID');
    },
  );

  it.each([
    ['123456789', '123456789'],
    ['123456789-7000', '123456789-7000'],
    ['1234567897000', '123456789-7000'],
    [' 123 456 789 - 7000 ', '123456789-7000'],
    ['123456789012', '123456789012'],
  ])('returns VAT number %s in standard form', (value, expected) => {
    expect(validateVAT(value).data).toBe(expected);
  });

  it('rejects negative and fractional numbers', () => {
    expect(isValidTIN(123456789)).toBe(true);
    expect(isValidVAT(123456789)).toBe(true);
    for (const value of [-123456789, 12345678.9]) {
      expect(isValidTIN(value)).toBe(false);
      expect(validateTIN(value).code).toBe('TIN_INVALID');
      expect(isValidVAT(value)).toBe(false);
      expect(validateVAT(value).code).toBe('VAT_INVALID');
    }
  });

  it('returns structured validation result', () => {
    expect(validateTIN('123456789').isValid).toBe(true);
    expect(validateTIN('').isValid).toBe(false);
    expect(validateVAT('123456789-7000').isValid).toBe(true);
    expect(validateVAT('').isValid).toBe(false);
  });
});
