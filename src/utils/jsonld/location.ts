import type { PostalAddressData, SiteData } from '@data/site-data';

import { ref, schemaIds } from './ids';
import { buildOpeningHoursSpecification } from './organization';
import { buildPostalAddress } from './primitives';
import type { SchemaObject } from './types';

export interface LocationSchemaOptions {
  name: string;
  description: string;
  /** URL of the location's own page. */
  url: string;
  site: SiteData;
  address: PostalAddressData;
  phone?: string;
  email?: string;
  openingHours?: string[];
  geo?: { latitude: number; longitude: number };
  mapUrl?: string;
  image?: string;
  /** schema.org type; defaults to `site.businessType`, or LocalBusiness for an Organization. */
  type?: string;
  services?: { name: string; url?: string }[];
}

/** One branch. The company itself stays the Organization node, linked as its parent. */
export function buildLocationSchema(options: LocationSchemaOptions): SchemaObject {
  const { site, openingHours = [], services = [] } = options;
  const siteType = site.businessType === 'Organization' ? 'LocalBusiness' : site.businessType;
  const hours = buildOpeningHoursSpecification(openingHours);
  return {
    '@type': options.type ?? siteType,
    '@id': schemaIds.location(options.url),
    name: options.name,
    description: options.description,
    url: options.url,
    parentOrganization: ref(schemaIds.organization(site.url)),
    address: buildPostalAddress(options.address),
    ...(options.phone && { telephone: options.phone }),
    ...(options.email && { email: options.email }),
    ...(options.image && { image: options.image }),
    ...(options.mapUrl && { hasMap: options.mapUrl }),
    ...(options.geo && { geo: { '@type': 'GeoCoordinates', ...options.geo } }),
    ...(hours.length > 0 && { openingHoursSpecification: hours }),
    ...(services.length > 0 && {
      makesOffer: services.map(({ name, url }) => ({
        '@type': 'Offer',
        itemOffered: { '@type': 'Service', name, ...(url && { url }) },
      })),
    }),
  };
}
