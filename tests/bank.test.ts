import { describe, expect, it } from 'vitest';
import {
  getBankByCode,
  getBankList,
  isValidBankAccountNumber,
  isValidBankCode,
  isValidBranchCode,
  validateBankAccount,
  validateBankCode,
} from '../src/bank';
import { maskBankAccount } from '../src/privacy';

describe('Bank Module', () => {
  // Codes from Annexure 1 of the CBSL ITRS Bank Reference Manual.
  const OFFICIAL_CODES = {
    '7010': 'Bank of Ceylon',
    '7038': 'Standard Chartered Bank',
    '7047': 'Citibank N.A.',
    '7056': 'Commercial Bank of Ceylon',
    '7074': 'Habib Bank Ltd',
    '7083': 'Hatton National Bank',
    '7092': 'HSBC',
    '7108': 'Indian Bank',
    '7117': 'Indian Overseas Bank',
    '7135': "People's Bank",
    '7144': 'State Bank of India',
    '7162': 'Nations Trust Bank',
    '7205': 'Deutsche Bank AG',
    '7214': 'National Development Bank',
    '7269': 'MCB Bank Ltd',
    '7278': 'Sampath Bank',
    '7287': 'Seylan Bank',
    '7296': 'Public Bank Berhad',
    '7302': 'Union Bank of Colombo',
    '7311': 'Pan Asia Banking Corporation',
    '7454': 'DFCC Bank',
    '7463': 'Amana Bank',
    '7481': 'Cargills Bank',
    '7700': 'Bank of China',
    '7719': 'National Savings Bank',
    '7728': 'Sanasa Development Bank',
    '7737': 'HDFC Bank of Sri Lanka',
    '7755': 'Regional Development Bank',
    '7764': 'State Mortgage & Investment Bank',
  };

  it.each(Object.entries(OFFICIAL_CODES))('maps %s to %s', (code, name) => {
    expect(getBankByCode(code)).toMatchObject({ code, name });
  });

  it('lists exactly the official banks, with unique short names', () => {
    const banks = getBankList();
    expect(banks.map((bank) => bank.code).sort()).toEqual(Object.keys(OFFICIAL_CODES).sort());
    expect(new Set(banks.map((bank) => bank.shortName)).size).toBe(banks.length);
  });

  it('rejects codes of closed banks, finance companies, and unknown institutions', () => {
    // ICICI and Axis (closed), CDB Finance, unassigned
    for (const code of ['7384', '7472', '7746', '9999']) expect(isValidBankCode(code)).toBe(false);
  });

  it('validates bank codes given as numbers', () => {
    const res = validateBankCode(7010);
    expect(res.isValid).toBe(true);
    expect(res.data?.code).toBe('7010');

    expect(validateBankCode(7010.5).code).toBe('BANK_CODE_INVALID_FORMAT');
  });

  it('validates branch codes (3 digits)', () => {
    expect(isValidBranchCode('001')).toBe(true);
    expect(isValidBranchCode('123')).toBe(true);
    expect(isValidBranchCode(1)).toBe(true);
    expect(isValidBranchCode('12')).toBe(false);
    expect(isValidBranchCode('1234')).toBe(false);
  });

  it('validates bank account numbers', () => {
    expect(isValidBankAccountNumber('1234567890')).toBe(true);
    expect(isValidBankAccountNumber('1234-5678-90')).toBe(true);
    expect(isValidBankAccountNumber('123')).toBe(false); // too short
  });

  it('validates full bank account with bank and branch codes', () => {
    const res = validateBankAccount('1234567890', '7010', '001');
    expect(res.isValid).toBe(true);
    expect(res.data?.bank?.shortName).toBe('BOC');
    expect(res.data?.branchCode).toBe('001');
  });

  it('validates a bank account without bank or branch codes', () => {
    const res = validateBankAccount('1234567890');
    expect(res.isValid).toBe(true);
    expect(res.data?.account).toBe('1234567890');
    expect(res.data?.bank).toBeUndefined();
    expect(res.data?.branchCode).toBeUndefined();
  });

  it('pads a numeric branch code', () => {
    expect(validateBankAccount('1234567890', '7010', 1).data?.branchCode).toBe('001');
  });

  it('keeps text account numbers exact, including leading zeros', () => {
    expect(validateBankAccount('0'.repeat(17) + '1').data?.account).toBe('0'.repeat(17) + '1');
    expect(validateBankAccount('8'.repeat(18)).data?.account).toBe('8'.repeat(18));
  });

  it('accepts numbers only while they are exact', () => {
    expect(validateBankAccount(Number.MAX_SAFE_INTEGER).data?.account).toBe('9007199254740991');

    const inexact = [Number.MAX_SAFE_INTEGER + 1, Number('8'.repeat(18)), -1234567890, 1234567.5];
    for (const value of inexact) {
      expect(isValidBankAccountNumber(value)).toBe(false);
      expect(validateBankAccount(value).code).toBe('BANK_ACC_INVALID');
      expect(maskBankAccount(value)).toBeNull();
    }
  });

  it('rejects malformed bank account numbers', () => {
    expect(validateBankAccount('12AB5678').code).toBe('BANK_ACC_INVALID');
    expect(validateBankAccount('12345').code).toBe('BANK_ACC_INVALID');
  });
});
