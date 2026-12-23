import type { SiteData } from '@data/site-data';

import { ref, schemaIds } from './ids';
import { buildOffer, type OfferInput } from './primitives';
import type { SchemaObject } from './types';

export interface ServiceSchemaOptions {
  name: string;
  description: string;
  /** Page URL the Service node lives on. */
  url: string;
  site: SiteData;
  image?: string;
  /** schema.org Service.serviceType (e.g. 'Consulting'). */
  serviceType?: string;
  /** Geographic regions served (e.g. ['US', 'EU']). */
  areaServed?: string[];
  /** When set, an inline Offer node is attached. */
  offer?: OfferInput;
}

export function buildServiceSchema(options: ServiceSchemaOptions): SchemaObject {
  const { site } = options;
  const schema: SchemaObject = {
    '@type': 'Service',
    '@id': schemaIds.service(options.url),
    name: options.name,
    description: options.description,
    url: options.url,
    provider: ref(schemaIds.organization(site.url)),
  };
  if (options.image) {
    schema.image = { '@type': 'ImageObject', url: options.image };
  }
  if (options.serviceType) schema.serviceType = options.serviceType;
  if (options.areaServed && options.areaServed.length > 0) {
    schema.areaServed = options.areaServed;
  }
  if (options.offer) {
    schema.offers = buildOffer(options.offer, options.url);
  }
  return schema;
}
