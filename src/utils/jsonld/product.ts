import type { SiteData } from '@data/site-data';

import { ref, schemaIds } from './ids';
import { buildOffer, type OfferInput } from './primitives';
import type { SchemaObject } from './types';

export interface ProductSchemaOptions {
  name: string;
  description: string;
  /** Page URL the Product node lives on. */
  url: string;
  site: SiteData;
  /** Optional slug used to differentiate multiple Products on the same page (e.g. pricing tiers). */
  slug?: string;
  image?: string;
  sku?: string;
  /** Single Offer or array of Offers. */
  offers: OfferInput | OfferInput[];
}

export function buildProductSchema(options: ProductSchemaOptions): SchemaObject {
  const offers = Array.isArray(options.offers)
    ? options.offers.map((o) => buildOffer(o, options.url))
    : buildOffer(options.offers, options.url);

  const schema: SchemaObject = {
    '@type': 'Product',
    '@id': schemaIds.product(options.url, options.slug),
    name: options.name,
    description: options.description,
    url: options.url,
    brand: ref(schemaIds.organization(options.site.url)),
    offers,
  };
  if (options.image) {
    schema.image = { '@type': 'ImageObject', url: options.image };
  }
  if (options.sku) schema.sku = options.sku;
  return schema;
}
