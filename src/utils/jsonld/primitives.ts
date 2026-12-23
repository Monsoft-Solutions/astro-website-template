/**
 * Shared sub-builders consumed by the top-level schema builders in this module.
 * Not part of the public JSON-LD API — reach for the per-schema builders instead.
 */
import type { AreaServed, SiteData } from '@data/site-data';
import { buildOgImageUrl } from '@utils/seo';

import { schemaIds } from './ids';
import type { SchemaGraph, SchemaObject } from './types';

export interface PostalAddressInput {
  street?: string;
  city?: string;
  state?: string;
  zip?: string;
  country: string;
}

export function buildPostalAddress(address: PostalAddressInput): SchemaObject {
  const schema: SchemaObject = {
    '@type': 'PostalAddress',
    addressCountry: address.country,
  };
  if (address.street) schema.streetAddress = address.street;
  if (address.city) schema.addressLocality = address.city;
  if (address.state) schema.addressRegion = address.state;
  if (address.zip) schema.postalCode = address.zip;
  return schema;
}

/** Returns `undefined` when the site publishes neither an email nor a phone. */
export function buildContactPoint(site: SiteData): SchemaObject | undefined {
  const { email, phone } = site.contact;
  if (!email && !phone) return undefined;
  const schema: SchemaObject = { '@type': 'ContactPoint', contactType: 'customer support' };
  if (email) schema.email = email;
  if (phone) schema.telephone = phone;
  return schema;
}

export function buildAreaServed(areas: AreaServed[]): (string | SchemaObject)[] {
  return areas.map((area) =>
    typeof area === 'string' ? area : { '@type': area.type, name: area.name },
  );
}

export function buildLogoImageObject(site: SiteData): SchemaObject {
  const logoUrl = buildOgImageUrl(site.logo.light, site.url);
  const image: SchemaObject = {
    '@type': 'ImageObject',
    '@id': schemaIds.logo(site.url),
    url: logoUrl,
    contentUrl: logoUrl,
    caption: site.name,
  };
  if (site.logoWidth) image.width = site.logoWidth;
  if (site.logoHeight) image.height = site.logoHeight;
  return image;
}

export interface OfferInput {
  price: number | string;
  priceCurrency: string;
  /** What a recurring or per-unit price buys (e.g. 'month'). Leave out for a one-time price. */
  unit?: string;
  /** `price` is where prices start, not the price. */
  from?: boolean;
  /** schema.org availability URL (e.g. 'https://schema.org/InStock'). */
  availability?: string;
  /** Optional URL the offer leads to (defaults to the page URL). */
  url?: string;
  validFrom?: string;
  priceValidUntil?: string;
}

export function buildOffer(offer: OfferInput, fallbackUrl: string): SchemaObject {
  const { price, priceCurrency, unit, from } = offer;
  const amount = from ? { minPrice: price, priceCurrency } : { price, priceCurrency };
  const schema: SchemaObject = {
    '@type': 'Offer',
    ...(unit || from
      ? {
          priceSpecification: {
            '@type': unit ? 'UnitPriceSpecification' : 'PriceSpecification',
            ...amount,
            ...(unit && { unitText: unit }),
          },
        }
      : amount),
    url: offer.url ?? fallbackUrl,
  };
  if (offer.availability) schema.availability = offer.availability;
  if (offer.validFrom) schema.validFrom = offer.validFrom;
  if (offer.priceValidUntil) schema.priceValidUntil = offer.priceValidUntil;
  return schema;
}

export function mergeSchemas(...schemas: SchemaObject[]): SchemaGraph {
  return {
    '@context': 'https://schema.org',
    '@graph': schemas,
  };
}
