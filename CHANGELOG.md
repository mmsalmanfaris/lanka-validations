# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [3.0.0] - 2026-12-30

This release corrects bundled reference data, including the codes of 22 banks, and
rejects more malformed input. Read **Breaking changes** before upgrading, especially if
you stored bank codes.

### Breaking changes

- NIC day-of-year decoding now follows the ordinal “Birth day of the year” field
  defined by Gazette Extraordinary No. 2145/05. Day `060` now resolves to 1 March
  in a common year instead of 28 February, dates after February no longer use a
  fixed 366-day table, and day `366` is rejected in a common year.
- **Bank codes are corrected.** In 1.0.0 to 2.1.0, 22 of the 29 banks had the wrong CBSL
  code: `7135` returned Sampath Bank but is People's Bank. The table now follows the
  CBSL ITRS Bank Reference Manual.

  If you stored codes that this library supplied for a bank name, for example from a
  `getBankList()` dropdown, convert them with the table below. Convert all rows in one
  step, because most old codes are now another bank's correct code. Do not convert codes
  that came from a bank or a payment file; those were already correct.

  | Bank                             | Old code | Correct code |
  | -------------------------------- | -------- | ------------ |
  | Hatton National Bank             | 7074     | 7083         |
  | People's Bank                    | 7083     | 7135         |
  | Deutsche Bank AG                 | 7092     | 7205         |
  | Habib Bank Ltd                   | 7108     | 7074         |
  | Indian Bank                      | 7117     | 7108         |
  | Indian Overseas Bank             | 7126     | 7117         |
  | Sampath Bank                     | 7135     | 7278         |
  | Seylan Bank                      | 7144     | 7287         |
  | DFCC Bank                        | 7214     | 7454         |
  | National Development Bank        | 7278     | 7214         |
  | Union Bank of Colombo            | 7287     | 7302         |
  | Pan Asia Banking Corporation     | 7302     | 7311         |
  | Standard Chartered Bank          | 7311     | 7038         |
  | State Bank of India              | 7320     | 7144         |
  | Public Bank Berhad               | 7375     | 7296         |
  | HSBC                             | 7384     | 7092         |
  | MCB Bank Ltd                     | 7393     | 7269         |
  | Citibank N.A.                    | 7454     | 7047         |
  | Cargills Bank                    | 7472     | 7481         |
  | Regional Development Bank        | 7737     | 7755         |
  | State Mortgage & Investment Bank | 7746     | 7764         |
  | HDFC Bank of Sri Lanka           | 7755     | 7737         |

- `7817` (Merchant Bank of Sri Lanka & Finance) is no longer a known bank code. It is
  not that company's code, and the table covers only licensed banks.
- Numbers passed as a phone, driving licence, bank account, TIN, or VAT number are
  rejected when they are negative, fractional, or above `Number.MAX_SAFE_INTEGER`.
  Before, `validateBankAccount` could accept a long number after JavaScript had rounded
  it, and `-1234567890` passed as an account number. Pass identifiers as text. (#20)
- VAT numbers may contain a hyphen only before the `7000` suffix, so
  `'123-456-789'` is rejected. `validateVAT` returns the standard form:
  `'1234567897000'` gives `'123456789-7000'`. (#21)
- `isValidLKR` and `validateLKR` reject `min` and `max` bounds that are `NaN`, infinite,
  beyond `MAX_LKR_AMOUNT`, or reversed. `validateLKR` returns the new code
  `CURRENCY_INVALID_OPTIONS`. Before, a `NaN` bound was silently ignored. (#23)
- Short code `1925` is no longer recognised, because TRCSL does not list it.

### Added

- Bank code `7700` (Bank of China).
- Short codes `117` (Disaster Management Centre), `1907` (Ministry of Health), `1935`
  (Central Bank), and `1977` (Consumer Affairs Authority).
- Cities for postal codes `10107`, `10220`, `10400`, `11600`, `12400`, and `42400`.

### Fixed

- Short codes `1905`, `1938`, `1948`, and `1989` had the wrong name. `1989` is the Sri
  Lanka Bureau of Foreign Employment, not the Disaster Management Centre.
- `lookupPostalCode` returned the wrong district for 37 of the 2,111 codes in the Post
  Code Book, including every Kilinochchi office. `POSTAL_PREFIXES` now has some keys
  longer than two digits, and the longest match applies.
- Postal codes `10100`, `10230`, `10300`, `10350`, `11300`, and `12100` had the wrong
  city. `10350` is Dehiwala, not Moratuwa.
- Area code `031` is Negombo and `032` is Chilaw.
- `formatLKR` rounds the amount as written, like `lkrToWords`: `formatLKR(1.005)` is
  `'Rs. 1.01'`, not `'Rs. 1.00'`. Amounts that round to zero no longer get a minus sign.
  Exact rounding takes about 1 µs per call, up from 0.5 µs.
- `parseLKR`, `validateLKR`, and the minor-unit functions read the negative amounts that
  `formatLKR` writes, such as `'Rs. -500.00'`. All except `parseLKR` still need
  `allowNegative: true` to accept them.
- `translateValidationCode` returned `undefined` for unsupported locales and, when given
  overrides, a function for codes such as `'toString'`. It now returns the English message
  and the generic message. (#22)
- `rules.matchesNicDob()`, `rules.matchesNicGender()`, and `rules.required()` no longer
  replace the value parsed by an earlier rule with the raw input. The inferred output
  type of such fields is now the parsed type instead of `unknown`.
- Text with a zero-width character next to a space, common in copied values, is trimmed
  completely, so `'\u200B 921234567V'` is a valid NIC.

### Changed

- `validateNic` and `validatePhone` check invalid input in a single pass instead of
  parsing it and then checking it again to find the error code, which makes them
  roughly 40% faster on invalid input. `validateTIN`, `validateVAT`,
  `validatePostalCode`, and `validateLKR` no longer clean valid input twice. Results,
  error codes, and messages are unchanged.
- `validatePassport`, `validateDrivingLicense`, and `validateVehiclePlate` also clean and
  parse their input only once. Invalid licence numbers are rejected about twice as fast;
  passports and plates are 10 to 20% faster. Results, error codes, and messages are
  unchanged. (#24)

## [2.1.0] - 2026-10-14

Documentation release: no changes to validation behavior or the public API. Upgrading
from 2.0.0 needs no code changes.

### Added

- `llms.txt` ships in the package and on the docs site, with `llms-full.txt` (llms.txt,
  README, and changelog in one file), so AI coding assistants can read the API, its
  conventions, and its limits.
- Every public function documents its parameters and return value and has a
  `@example`, shown in editor hovers and the API reference. Each entry point
  (`lanka-validations/nic`, `/phone`, and so on) has an overview with its import path.
- README: a Quick Start, a "Which Function Do I Use?" task table, examples for Zod,
  React Hook Form, and Express, and an FAQ.
- API reference: each area is its own module page; header links to GitHub, npm, and
  the changelog; the changelog is published on the site; search covers descriptions.

### Changed

- The npm `homepage` points to the API reference.
- README, `llms.txt`, and TSDoc examples now run as tests, so documented results
  always match the library.
- Shortened the README's input-rules and performance sections and moved Data Sources
  near the end.

### Fixed

- `formatNic` documentation showed the wrong output for the `spaced-old` and
  `spaced-new` styles. The function itself is unchanged.
- The README's `calculateAge` example depended on the current date.
- The bundle-size badge, which could not measure the package, now shows the
  `lanka-validations/nic` size; a Socket badge was added.

## [2.0.0] - 2026-10-14

This release hardens input validation. Some inputs that 1.0.0 accepted are now
rejected, and several public types are stricter. Read **Breaking changes** before
upgrading.

### Breaking changes

- Node.js 18 is no longer supported; the minimum is Node.js 20. Node 18 reached
  end-of-life in April 2025.
- `ValidationResult<T>` is now a discriminated union of `ValidationSuccess<T>` and
  `ValidationFailure`. Checking `isValid` narrows the result: on success `data` is
  always present; on failure `error`, `errors` and `code` are always present.
  Code that builds its own `{ isValid: boolean, ... }` object and types it as
  `ValidationResult` no longer compiles.
- Province and district getters return immutable copies typed as
  `ReadonlyProvinceInfo` / readonly records. Mutating a returned record is a type
  error, and mutation no longer affects later lookups.
- All exported reference tables (`MOBILE_PREFIXES`, `AREA_CODES`,
  `FIXED_OPERATOR_DIGITS`, `SRI_LANKA_SHORT_CODES`, `POSTAL_PREFIXES`, `MAJOR_CITIES`,
  `DMT_LICENSE_CATEGORIES`, `VEHICLE_PROVINCES`, and the nested entries of
  `VALIDATION_MESSAGES` and `REFERENCE_DATA_METADATA`) are deeply frozen and typed
  `Readonly`. Writing to them is a type error and throws in strict mode. Previously,
  any code in the process could change validation results, for example by adding a
  mobile prefix.
- Validators reject non-scalar input (arrays, objects) instead of coercing it to a
  string. Only strings and finite numbers are accepted. For example,
  `isValidPhone(['0771234567'])` now returns `false`.
- Strings longer than `MAX_INPUT_LENGTH` (1024 UTF-16 code units) are rejected
  before normalization.
- Date of birth parsing accepts only `Date` objects and the documented formats
  `YYYY-MM-DD`, `YYYY/MM/DD`, `DD-MM-YYYY` and `DD/MM/YYYY`. Free-form strings
  such as `'March 5 2000'` are rejected. Date-only comparisons and ages use the
  UTC calendar date.
- `isValidTIN` / `validateTIN` no longer accept an NIC number as a TIN. IRD issues a
  separate 9- or 10-digit TIN to individuals who register using their NIC; no IRD
  source supports treating the NIC itself as a TIN. Validate NIC fields with
  `isValidNic` instead.
- Phone validation rejects strings containing letters or other disallowed
  characters (for example, `'abc119xyz'` is no longer read as short code `119`).
- Postal code validation rejects letters and non-integer numbers (for example,
  `'abc20000xyz'` and `200.5`).
- LKR validation rejects non-finite values, amounts above `MAX_LKR_AMOUNT`, and
  malformed digit grouping such as `'1,2,3'`.
- `createSchemaValidator().validate()` returns a `SCHEMA_INVALID_ROOT` failure
  for non-object input (for example, `null`) instead of reporting it as valid.

### Added

- `lanka-validations/privacy` subpath: `redactSensitiveValue`, `maskNic`,
  `maskPhone`, `maskBankAccount`, `validationResultForLog` and `REDACTED_VALUE`.
- `lanka-validations/i18n` subpath: `translateValidationCode`,
  `localizeValidationResult`, `localizeSchemaResult` and `VALIDATION_MESSAGES`.
- `lanka-validations/reference-data` subpath: `getReferenceDataMetadata` and
  `REFERENCE_DATA_METADATA`, describing the source, version, coverage and
  limitations of each bundled data table.
- Exact LKR minor-unit (cents) handling: `parseLKRMinorUnits`,
  `formatLKRMinorUnits`, `validateLKRDecimal` and `MAX_LKR_MINOR_UNITS`.
- `isValidContactPhone`, which accepts full phone numbers and rejects short codes.
- Schema rules `rules.required()`, `rules.optional()`, `rules.nullable()`,
  `rules.contactPhone()` and `rules.mobile()`.
- `validateBankCode`, returning a detailed `ValidationResult`.
- `referenceDate` option for NIC parsing and validation (`NicOptions`), for
  deterministic age and future-date checks.
- Schema validators infer their output type from the rules passed to
  `createSchemaValidator`.
- `MAX_INPUT_LENGTH` and `MAX_LKR_AMOUNT` constants.
- `lanka-validations/package.json` is exported for tools that read package metadata.

### Fixed

- ESM consumers using `moduleResolution: node16`/`nodenext` now get ESM type
  declarations (`.d.mts`) instead of CommonJS ones, so default and named imports
  type-check correctly.
- Subpath imports such as `lanka-validations/nic` now resolve types under the
  legacy `moduleResolution: node` (node10) setting.
- Bank code validation and lookup no longer accept inherited object property
  names such as `'__proto__'` or `'constructor'`.
- `maskNic`, `maskPhone` and `maskBankAccount` revealed the full value when
  `visibleDigits` was `0`, negative, or `NaN`. They now reveal nothing in those cases
  and round fractional values down.
- Validators no longer throw on objects with a broken `toString`.
- `getLicenseCategoryInfo` and `getAllLicenseCategories` return copies, so changing
  a returned record no longer affects later lookups.
- `getReferenceDataMetadata(table)` is typed to return a single table's metadata,
  instead of a union that callers had to narrow.
- `lkrToWords` rounds to cents once and carries into rupees:
  `lkrToWords(1.999)` returns `'Two Rupees Only'` instead of
  `'One Rupee and One Hundred Cents Only'`.
- Schema validation records failures for special field names such as
  `'__proto__'` in `errors` as well as `errorList`.

### Changed

- Releases are published from GitHub Actions with npm provenance.
- Province and district lookups use precomputed indexes instead of scanning
  arrays on every call.

## [1.0.0] - 2026-10-06

### Added

- Initial release: validators and parsers for Sri Lankan NIC, phone numbers,
  passports, driving licenses, vehicle plates, LKR currency (including amounts in
  words), date of birth, gender, postal codes, CBSL bank codes, TIN/VAT and
  administrative divisions, plus a schema/form validator.

[Unreleased]: https://github.com/mmsalmanfaris/lanka-validations/compare/3.0.0...HEAD
[3.0.0]: https://github.com/mmsalmanfaris/lanka-validations/compare/2.1.0...3.0.0
[2.1.0]: https://github.com/mmsalmanfaris/lanka-validations/compare/2.0.0...2.1.0
[2.0.0]: https://github.com/mmsalmanfaris/lanka-validations/compare/1.0.0...2.0.0
[1.0.0]: https://github.com/mmsalmanfaris/lanka-validations/releases/tag/1.0.0
