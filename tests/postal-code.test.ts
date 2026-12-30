import { describe, expect, it } from 'vitest';
import { getDistrictInfo } from '../src/administrative';
import {
  isValidPostalCode,
  lookupPostalCode,
  MAJOR_CITIES,
  POSTAL_PREFIXES,
  validatePostalCode,
} from '../src/postal-code';

describe('Postal Code Module', () => {
  it('validates and looks up Colombo post codes (00100)', () => {
    expect(isValidPostalCode('00100')).toBe(true);
    expect(isValidPostalCode(100)).toBe(true);

    const lookup = lookupPostalCode('00100');
    expect(lookup?.district).toBe('Colombo');
    expect(lookup?.province).toBe('Western');
    expect(lookup?.primaryCity).toBe('Colombo 01 (Fort)');
  });

  it('validates Kandy post code (20000)', () => {
    const lookup = lookupPostalCode('20000');
    expect(lookup?.district).toBe('Kandy');
    expect(lookup?.province).toBe('Central');
    expect(lookup?.primaryCity).toBe('Kandy');
  });

  it('validates Galle post code (80000)', () => {
    const lookup = lookupPostalCode('80000');
    expect(lookup?.district).toBe('Galle');
    expect(lookup?.province).toBe('Southern');
  });

  it('validates Jaffna post code (40000)', () => {
    const lookup = lookupPostalCode('40000');
    expect(lookup?.district).toBe('Jaffna');
    expect(lookup?.province).toBe('Northern');
  });

  // Districts from the Sri Lanka Post Post Code Book.
  it.each([
    ['42000', 'Mullaitivu', 'Northern'],
    ['42400', 'Kilinochchi', 'Northern'],
    ['42500', 'Kilinochchi', 'Northern'],
    ['42530', 'Mullaitivu', 'Northern'], // Puthukkudiyiruppu, inside the Kilinochchi range
    ['42600', 'Kilinochchi', 'Northern'],
    ['10660', 'Gampaha', 'Western'], // Pugoda
    ['10650', 'Colombo', 'Western'],
    ['60043', 'Kandy', 'Central'], // Udahorombuwa
    ['60157', 'Puttalam', 'North Western'], // Kirimetiyana
    ['60243', 'Puttalam', 'North Western'], // Arachchikattuwa
    ['60517', 'Puttalam', 'North Western'], // Tammennawatiya
    ['70250', 'Monaragala', 'Uva'], // Sevanagala
    ['82033', 'Badulla', 'Uva'], // Rambukpotha
  ])('uses the longest matching prefix for %s (%s)', (code, district, province) => {
    expect(lookupPostalCode(code)).toMatchObject({ code, district, province });
  });

  it.each([
    ['10100', 'Sri Jayawardenepura Kotte'],
    ['10107', 'Rajagiriya'],
    ['10220', 'Kottawa'],
    ['10230', 'Pannipitiya'],
    ['10300', 'Piliyandala'],
    ['10350', 'Dehiwala'],
    ['10400', 'Moratuwa'],
    ['11300', 'Wattala'],
    ['11600', 'Kelaniya'],
    ['12100', 'Matugama'],
    ['12400', 'Horana'],
    ['42400', 'Kilinochchi'],
  ])('names the city for %s (%s)', (code, city) => {
    expect(lookupPostalCode(code)?.primaryCity).toBe(city);
  });

  it('keeps accepting 44000, which is widely published for Kilinochchi', () => {
    expect(lookupPostalCode('44000')).toMatchObject({
      district: 'Kilinochchi',
      primaryCity: 'Kilinochchi',
    });
  });

  it('gives every prefix and city a real district and a matching province', () => {
    for (const [key, mapping] of Object.entries(POSTAL_PREFIXES)) {
      expect(mapping.prefix).toBe(key);
      expect(getDistrictInfo(mapping.district)?.provinceName).toBe(mapping.province);
    }
    for (const code of Object.keys(MAJOR_CITIES)) expect(isValidPostalCode(code)).toBe(true);
  });

  it('rejects invalid or non-existent postal codes', () => {
    expect(isValidPostalCode('99999')).toBe(false);
    expect(isValidPostalCode('abc')).toBe(false);
    expect(isValidPostalCode('')).toBe(false);
  });

  it('returns structured validation result', () => {
    expect(validatePostalCode('00100').isValid).toBe(true);
    expect(validatePostalCode('99999').isValid).toBe(false);
    expect(validatePostalCode('99999').code).toBe('POSTAL_CODE_OUT_OF_RANGE');
  });
});
