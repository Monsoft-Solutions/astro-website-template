import type { SiteData } from '@data/site-data';

import { ref, schemaIds } from './ids';
import {
  buildAreaServed,
  buildContactPoint,
  buildLogoImageObject,
  buildPostalAddress,
} from './primitives';
import type { SchemaObject } from './types';

export function buildOrganizationSchema(site: SiteData): SchemaObject {
  const { email, phone, address } = site.contact;
  const schema: SchemaObject = {
    '@type': 'Organization',
    '@id': schemaIds.organization(site.url),
    name: site.name,
    url: site.url,
    description: site.organizationDescription ?? site.description,
    logo: buildLogoImageObject(site),
    image: ref(schemaIds.logo(site.url)),
  };

  if (site.legal.company && site.legal.company !== site.name) {
    schema.legalName = site.legal.company;
  }
  if (email) schema.email = email;
  if (phone) schema.telephone = phone;
  if (address) schema.address = buildPostalAddress(address);
  const contactPoint = buildContactPoint(site);
  if (contactPoint) schema.contactPoint = contactPoint;
  if (site.areaServed && site.areaServed.length > 0) {
    schema.areaServed = buildAreaServed(site.areaServed);
  }
  if (site.social.length > 0) schema.sameAs = site.social.map((s) => s.url);
  if (site.legal.foundedYear) {
    schema.foundingDate = String(site.legal.foundedYear);
  }
  if (site.founder) {
    schema.founder = {
      '@type': 'Person',
      name: site.founder.name,
      ...(site.founder.url && { url: site.founder.url }),
    };
  }
  if (site.parentOrganization) {
    schema.parentOrganization = {
      '@type': 'Organization',
      name: site.parentOrganization.name,
      ...(site.parentOrganization.url && { url: site.parentOrganization.url }),
    };
  }

  return schema;
}

const dayNames = {
  Mo: 'Monday',
  Tu: 'Tuesday',
  We: 'Wednesday',
  Th: 'Thursday',
  Fr: 'Friday',
  Sa: 'Saturday',
  Su: 'Sunday',
} as const;
type DayCode = keyof typeof dayNames;
const dayOrder = Object.keys(dayNames) as DayCode[];

const day = `(?:${dayOrder.join('|')})`;
const days = `${day}(?:-${day})?`;
const time = String.raw`(?:[01]\d|2[0-3]):[0-5]\d`;
/** What `buildOpeningHoursSpecification` understands: `Mo-Fr 09:00-17:00`, `Sa,Su 10:00-24:00`. */
export const openingHoursPattern = new RegExp(`^${days}(?:,${days})* ${time}-(?:${time}|24:00)$`);

function isDayCode(value: string): value is DayCode {
  return Object.hasOwn(dayNames, value);
}

function expandDayRange(token: string): string[] {
  const [from, to = from] = token.trim().split('-', 2);
  if (!from || !to || !isDayCode(from) || !isDayCode(to)) return [];
  const start = dayOrder.indexOf(from);
  const end = dayOrder.indexOf(to);
  const days =
    start <= end
      ? dayOrder.slice(start, end + 1)
      : [...dayOrder.slice(start), ...dayOrder.slice(0, end + 1)];
  return days.map((day) => dayNames[day]);
}

function expandDays(spec: string): string[] {
  return spec.split(',').flatMap((token) => expandDayRange(token));
}

/**
 * Expands compact opening hours (`'Mo-Fr 09:00-17:00'`, `'Sa,Su 10:00-14:00'`,
 * `'Fr-Mo 10:00-16:00'` across the weekend) into `OpeningHoursSpecification` nodes — the form Google reads for the
 * local knowledge panel. Malformed entries are skipped.
 */
function parseOpeningHours(entry: string): SchemaObject | undefined {
  const [daysPart, timePart] = entry.trim().split(/\s+/, 2);
  const [opens, closes] = timePart?.split('-') ?? [];
  if (!daysPart || !opens || !closes) return undefined;
  const days = expandDays(daysPart);
  return days.length === 0
    ? undefined
    : { '@type': 'OpeningHoursSpecification', dayOfWeek: days, opens, closes };
}

export function buildOpeningHoursSpecification(openingHours: string[]): SchemaObject[] {
  return openingHours
    .map((entry) => parseOpeningHours(entry))
    .filter((node): node is SchemaObject => node !== undefined);
}

/** LocalBusiness (or a subtype such as `Dentist`) sharing the Organization `@id`. */
export function buildLocalBusinessSchema(site: SiteData, type = 'LocalBusiness'): SchemaObject {
  const schema: SchemaObject = { ...buildOrganizationSchema(site), '@type': type };
  if (site.openingHours && site.openingHours.length > 0) {
    const specification = buildOpeningHoursSpecification(site.openingHours);
    if (specification.length > 0) schema.openingHoursSpecification = specification;
  }
  if (site.priceRange) schema.priceRange = site.priceRange;
  return schema;
}

export function buildBusinessSchema(site: SiteData): SchemaObject {
  return site.businessType === 'Organization'
    ? buildOrganizationSchema(site)
    : buildLocalBusinessSchema(site, site.businessType);
}
