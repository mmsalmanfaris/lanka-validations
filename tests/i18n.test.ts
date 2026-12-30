import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  localizeSchemaResult,
  localizeValidationResult,
  translateValidationCode,
  VALIDATION_MESSAGES,
  type ValidationLocale,
} from '../src/i18n';
import { validateNic } from '../src/nic';
import { REFERENCE_DATA_METADATA } from '../src/reference-data';
import { createSchemaValidator, rules } from '../src/schema';

describe('localized validation messages', () => {
  it('provides every catalog entry in all supported locales', () => {
    for (const messages of Object.values(VALIDATION_MESSAGES)) {
      expect(messages.en).toBeTruthy();
      expect(messages.si).toBeTruthy();
      expect(messages.ta).toBeTruthy();
    }
  });

  it('keeps stable codes and supports application overrides', () => {
    const result = localizeValidationResult(validateNic('bad'), 'si');
    expect(result.isValid).toBe(false);
    if (!result.isValid) expect(result.code).toBe('NIC_INVALID_FORMAT');
    expect(
      translateValidationCode('NIC_INVALID_FORMAT', 'ta', { NIC_INVALID_FORMAT: 'Custom' }),
    ).toBe('Custom');
  });

  it('falls back to the generic message for unknown codes', () => {
    expect(translateValidationCode('NOT_A_CODE', 'si')).toBe(
      VALIDATION_MESSAGES.VALIDATION_FAILED!.si,
    );
    expect(translateValidationCode('NOT_A_CODE')).toBe('Validation failed.');
  });

  it.each(['toString', 'constructor', '__proto__'])('ignores the inherited property %s', (code) => {
    expect(translateValidationCode(code)).toBe('Validation failed.');
    expect(translateValidationCode(code, 'en', {})).toBe('Validation failed.');
    expect(translateValidationCode('REQUIRED', code as ValidationLocale)).toBe(
      'This field is required.',
    );
  });

  it('falls back to English for unsupported locales', () => {
    expect(translateValidationCode('REQUIRED', 'fr' as ValidationLocale)).toBe(
      'This field is required.',
    );
  });

  it('has a message for every code in the source', () => {
    const srcDir = new URL('../src/', import.meta.url);
    const source = readdirSync(srcDir, { recursive: true, encoding: 'utf8' })
      .filter((file) => file.endsWith('.ts'))
      .map((file) => readFileSync(new URL(file, srcDir), 'utf8'))
      .join('\n')
      .replace(/\/\*[\s\S]*?\*\//g, '');
    const tableNames = Object.keys(REFERENCE_DATA_METADATA);
    const codes = new Set(
      [...source.matchAll(/'([A-Z]+(?:_[A-Z]+)+)'/g)]
        .map((match) => match[1]!)
        .filter((name) => !tableNames.includes(name)),
    );

    expect(codes.size).toBeGreaterThan(40);
    expect([...codes].filter((code) => !Object.hasOwn(VALIDATION_MESSAGES, code))).toEqual([]);
  });

  it('returns successful results unchanged', () => {
    const success = validateNic('921234567V');

    expect(localizeValidationResult(success, 'ta')).toBe(success);
  });

  it('localizes every schema error while keeping fields and codes', () => {
    const original = createSchemaValidator({ nic: rules.nic(), name: rules.required() }).validate({
      nic: 'bad',
    });

    const result = localizeSchemaResult(original, 'ta', { REQUIRED: 'Custom required' });

    expect(result.isValid).toBe(false);
    expect(result.errors.nic).toBe(VALIDATION_MESSAGES.NIC_INVALID_FORMAT!.ta);
    expect(result.errors.name).toBe('Custom required');
    expect(result.errorList.map(({ field, code }) => [field, code])).toEqual([
      ['nic', 'NIC_INVALID_FORMAT'],
      ['name', 'REQUIRED'],
    ]);
    expect(result.errorCodes).toEqual(original.errorCodes);
    expect(original.errors.name).toBe('This field is required.');
  });
});
