import { deepFreeze } from '../common/freeze';
import type { ReferenceTableId, ReferenceTableMetadata, ReferenceSource } from './types';

const census: ReferenceSource = {
  authority: 'Department of Census and Statistics, Sri Lanka',
  title: 'Census of Population and Housing 2024 — Preliminary Report',
  url: 'https://www.statistics.gov.lk/Resource/en/Population/CPH_2024/Preliminary_Report.pdf',
};
const cbsl: ReferenceSource = {
  authority: 'Central Bank of Sri Lanka',
  title: 'ITRS Bank Reference Manual',
  url: 'https://www.cbsl.gov.lk/sites/default/files/cbslweb_documents/about/ITRS_bank_reference_manual_e.pdf',
};
const post: ReferenceSource = {
  authority: 'Sri Lanka Post',
  title: 'Post Code Book',
  url: 'https://www.slpost.gov.lk/wp-content/uploads/2022/11/POST-CODE-BOOK-.pdf',
};
const trc: ReferenceSource = {
  authority: 'Telecommunications Regulatory Commission of Sri Lanka',
  title: 'National Numbering Plan',
  url: 'https://www.trc.gov.lk/pages_e.php?id=121',
};
const trcAreaCodes: ReferenceSource = {
  authority: trc.authority,
  title: 'The 10-digit Open Numbering System, Annex 1',
  url: 'https://www.trc.gov.lk/content/files/numbering/numberingmanual.pdf',
};
const trcThreeDigitCodes: ReferenceSource = {
  authority: trc.authority,
  title: '3-digit Short Codes',
  url: 'https://www.trc.gov.lk/content/files/numbering/3-digit%20Short%20Codes.pdf',
};
const trcFourDigitCodes: ReferenceSource = {
  authority: trc.authority,
  title: 'Short Codes in 19XX Series',
  url: 'https://www.trc.gov.lk/content/files/numbering/4-digit%20Short%20Codes%2019XX%20Range.pdf',
};
const dmt: ReferenceSource = {
  authority: 'Department of Motor Traffic, Sri Lanka',
  title: 'Driving licence vehicle classes',
  url: 'https://dmt.gov.lk/index.php?Itemid=163&id=46&lang=ta&option=com_content&view=article',
};
const dmtVehicles: ReferenceSource = {
  authority: 'Department of Motor Traffic, Sri Lanka',
  title: 'Vehicle Information Service',
  url: 'https://eservices.motortraffic.gov.lk/VehicleInfo/home',
};
const nicFormatGazette: ReferenceSource = {
  authority: 'Government of Sri Lanka, Department of Government Printing',
  title:
    'Gazette Extraordinary No. 2145/05 — Electronic Transaction (Sri Lanka Identification Number) Regulation',
  url: 'https://www.documents.gov.lk/view/extra-gazettes/2019/10/2145-05_E.pdf',
};

function metadata(
  table: ReferenceTableId,
  sources: [ReferenceSource, ...ReferenceSource[]],
  coverage: string,
  limitations: string[],
  verified = '2026-10-12',
): ReferenceTableMetadata {
  return {
    table,
    version: verified,
    lastVerified: verified,
    coverage,
    provenance: `Transcribed and normalized from ${sources[0].authority}.`,
    sources,
    limitations,
    updateProcess: [
      'Compare the table with the linked authority source.',
      'Update data and this verification date together.',
      'Add tests for additions, removals, aliases, and boundary behavior.',
      'Publish the data change in the package changelog.',
    ],
  };
}

const phoneLimit = [
  'Allocations can change; unsupported prefixes are not proof that a number is unassigned.',
];

/** Metadata for every bundled reference table. Prefer {@link getReferenceDataMetadata}, which returns a copy. */
export const REFERENCE_DATA_METADATA: Readonly<Record<ReferenceTableId, ReferenceTableMetadata>> =
  deepFreeze({
    PROVINCES: metadata(
      'PROVINCES',
      [census],
      'All 9 provinces with English, Sinhala, and Tamil names.',
      [],
    ),
    DISTRICTS: metadata(
      'DISTRICTS',
      [census],
      'All 25 districts with province relationships and multilingual names.',
      [],
    ),
    CBSL_BANKS: metadata(
      'CBSL_BANKS',
      [cbsl],
      'Codes of 29 licensed commercial and specialized banks.',
      [
        'Finance companies that take part in CEFTS or SLIPS are not included.',
        'Checked against excerpts of the linked manual and other published listings, not against the full document.',
        'The linked manual is a point-in-time source; verify routing-critical use against current CBSL publications.',
      ],
      '2026-12-30',
    ),
    POSTAL_PREFIXES: metadata(
      'POSTAL_PREFIXES',
      [post],
      'Routing prefixes that give the district and province of every code in the Post Code Book.',
      [
        'Any five-digit code with a known prefix is accepted, whether or not an office uses it.',
        'The Post Code Book lists Kilinochchi under 424 to 426. Codes starting with 44 are also accepted because 44000 is widely published.',
      ],
      '2026-12-30',
    ),
    MAJOR_CITIES: metadata(
      'MAJOR_CITIES',
      [post],
      'Selected five-digit codes for major cities.',
      [
        'Most delivery offices are not listed.',
        '44000 (Kilinochchi) is widely published but is not in the Post Code Book, which lists 42400.',
      ],
      '2026-12-30',
    ),
    MOBILE_PREFIXES: metadata(
      'MOBILE_PREFIXES',
      [trc],
      'Known 07 mobile prefixes and operator labels.',
      phoneLimit,
    ),
    AREA_CODES: metadata(
      'AREA_CODES',
      [trcAreaCodes],
      'Known geographic fixed-line area codes.',
      phoneLimit,
      '2026-12-30',
    ),
    FIXED_OPERATOR_DIGITS: metadata(
      'FIXED_OPERATOR_DIGITS',
      [trc],
      'Fixed-network operator digit labels used after area codes.',
      phoneLimit,
    ),
    SRI_LANKA_SHORT_CODES: metadata(
      'SRI_LANKA_SHORT_CODES',
      [trcThreeDigitCodes, trcFourDigitCodes],
      'Selected public 3- and 4-digit service codes.',
      ['This is a curated subset and not a complete live short-code registry.'],
      '2026-12-30',
    ),
    DMT_LICENSE_CATEGORIES: metadata(
      'DMT_LICENSE_CATEGORIES',
      [dmt],
      'DMT vehicle classes, descriptions, and minimum-age rules used by this package.',
      [
        'Applications must verify current eligibility rules with DMT before making licensing decisions.',
      ],
    ),
    VEHICLE_PROVINCES: metadata(
      'VEHICLE_PROVINCES',
      [dmtVehicles],
      'Nine province prefixes accepted by the vehicle parser.',
      [
        'Accepted historical plate syntax is implementation coverage, not a complete DMT registration database.',
      ],
    ),
    NIC_FORMAT: {
      table: 'NIC_FORMAT',
      version: '2019-10-14',
      lastVerified: '2026-12-30',
      coverage:
        'The official SLIN layout: birth year, birth day of the year, daily serial number, check digit, and identity-card version.',
      provenance:
        'The Schedule to Gazette Extraordinary No. 2145/05 defines DDD as the holder’s “Birth day of the year”. February counts as 29 days in every year, which was checked against the numbers and birth dates in Gazette Extraordinary No. 2520/02: it fits 107 of the 112 numbers of people born after February in a common year.',
      sources: [nicFormatGazette],
      limitations: [
        'No DRP publication was found that states how days are counted in a common year.',
        'Day 060 has no date in a common year. It is read as 28 February.',
        'The Gazette does not document every legacy validation rule used by older NIC cards.',
      ],
      updateProcess: [
        'Check DRP and Department of Government Printing publications for amendments or replacement regulations.',
        'Confirm any exceptional day allocation with a DRP circular or written determination.',
        'Update the parser, boundary tests, README, and this verification date together.',
        'Publish behavior changes in the package changelog.',
      ],
    },
  });

/**
 * Returns the source, as-of date, coverage, and limitations of one bundled reference table, as a copy.
 *
 * @param table - Table name, such as `'CBSL_BANKS'` or `'MOBILE_PREFIXES'`.
 * @returns Metadata for that table.
 *
 * @example
 * ```ts
 * getReferenceDataMetadata('CBSL_BANKS').lastVerified; // '2026-12-30'
 * getReferenceDataMetadata('MOBILE_PREFIXES').sources[0]?.authority; // 'Telecommunications Regulatory Commission of Sri Lanka'
 * ```
 */
export function getReferenceDataMetadata(table: ReferenceTableId): ReferenceTableMetadata;
/**
 * Returns metadata for every bundled reference table, keyed by table name, as a copy.
 *
 * @returns Metadata for all tables.
 *
 * @example
 * ```ts
 * Object.keys(getReferenceDataMetadata()).length; // 12
 * ```
 */
export function getReferenceDataMetadata(): Record<ReferenceTableId, ReferenceTableMetadata>;
export function getReferenceDataMetadata(
  table?: ReferenceTableId,
): ReferenceTableMetadata | Record<ReferenceTableId, ReferenceTableMetadata> {
  return structuredClone(table ? REFERENCE_DATA_METADATA[table] : REFERENCE_DATA_METADATA);
}
