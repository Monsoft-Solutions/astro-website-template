import type { SiteData } from '@data/site-data';

import { ref, schemaIds } from './ids';
import { buildPostalAddress, type PostalAddressInput } from './primitives';
import type { SchemaObject } from './types';

export type EmploymentType =
  | 'FULL_TIME'
  | 'PART_TIME'
  | 'CONTRACTOR'
  | 'TEMPORARY'
  | 'INTERN'
  | 'VOLUNTEER'
  | 'PER_DIEM'
  | 'OTHER';

export type SalaryUnit = 'HOUR' | 'DAY' | 'WEEK' | 'MONTH' | 'YEAR';

export interface JobPostingSchemaOptions {
  title: string;
  description: string;
  /** Page URL the JobPosting node lives on. */
  url: string;
  site: SiteData;
  /** ISO 8601 date string. */
  datePosted: string;
  /** ISO 8601 date-time the job closes. Google asks to omit it when the end is unknown. */
  validThrough?: string;
  employmentType: EmploymentType;
  /** Where the work is done. Leave out for a fully remote role: Google reads it as an office. */
  location?: PostalAddressInput;
  /** When true, also emits `jobLocationType: 'TELECOMMUTE'` and `applicantLocationRequirements`. */
  remote?: boolean;
  /** Countries where remote applicants may live (e.g. ['US', 'CA']; 'EU' is not a country). Required by Google when `remote` is true. */
  applicantLocationCountries?: string[];
  baseSalary?: {
    currency: string;
    minValue: number;
    maxValue?: number;
    unitText: SalaryUnit;
  };
  applyUrl?: string;
  applyEmail?: string;
  identifier?: string;
}

export function buildJobPostingSchema(options: JobPostingSchemaOptions): SchemaObject {
  const { site } = options;
  const schema: SchemaObject = {
    '@type': 'JobPosting',
    '@id': schemaIds.jobPosting(options.url),
    title: options.title,
    description: options.description,
    url: options.url,
    datePosted: options.datePosted,
    employmentType: options.employmentType,
    hiringOrganization: ref(schemaIds.organization(site.url)),
  };
  if (options.location) {
    schema.jobLocation = { '@type': 'Place', address: buildPostalAddress(options.location) };
  }

  if (options.validThrough) schema.validThrough = options.validThrough;

  if (options.remote) {
    schema.jobLocationType = 'TELECOMMUTE';
    if (options.applicantLocationCountries && options.applicantLocationCountries.length > 0) {
      schema.applicantLocationRequirements = options.applicantLocationCountries.map((c) => ({
        '@type': 'Country',
        name: c,
      }));
    }
  }

  if (options.baseSalary) {
    const { currency, minValue, maxValue, unitText } = options.baseSalary;
    const value: SchemaObject =
      typeof maxValue === 'number'
        ? { '@type': 'QuantitativeValue', minValue, maxValue, unitText }
        : { '@type': 'QuantitativeValue', value: minValue, unitText };
    schema.baseSalary = {
      '@type': 'MonetaryAmount',
      currency,
      value,
    };
  }

  if (options.applyUrl || options.applyEmail) {
    // Only an application completed with the employer counts, not a hand-off to another site.
    if (!options.applyUrl || new URL(options.applyUrl).origin === new URL(site.url).origin) {
      schema.directApply = true;
    }
    if (options.applyUrl) {
      schema.applicationContact = {
        '@type': 'ContactPoint',
        url: options.applyUrl,
      };
    } else if (options.applyEmail) {
      schema.applicationContact = {
        '@type': 'ContactPoint',
        email: options.applyEmail,
      };
    }
  }

  if (options.identifier) {
    schema.identifier = {
      '@type': 'PropertyValue',
      name: site.url,
      value: options.identifier,
    };
  }

  return schema;
}
