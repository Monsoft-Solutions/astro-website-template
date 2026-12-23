import { type Locale, useTranslations } from '@i18n/index';
import {
  entryLocale,
  formatPrice,
  getCollectionForLocale,
  getEntryTranslations,
} from '@utils/i18n';
import type { CollectionEntry } from 'astro:content';

interface Ordered {
  data: { order?: number; name: string };
}

/** `order` first (lowest on top), then the name; entries without `order` go last. */
export function byOrderThenName(a: Ordered, b: Ordered): number {
  const first = a.data.order ?? Infinity;
  const second = b.data.order ?? Infinity;
  return first === second ? a.data.name.localeCompare(b.data.name) : first - second;
}

/** Entries marked `featured`, or all of them when none is. */
export function featuredOrAll<T extends { data: { featured: boolean } }>(entries: T[]): T[] {
  const featured = entries.filter(({ data }) => data.featured);
  return featured.length > 0 ? featured : entries;
}

/** Published services or locations of one locale, in the order the site shows them. */
export async function getOrderedEntries<C extends 'services' | 'locations'>(
  collection: C,
  locale: Locale,
): Promise<CollectionEntry<C>[]> {
  const entries = await getCollectionForLocale(collection, locale, ({ data }) => !data.draft);
  return entries.sort(byOrderThenName);
}

/** Published case studies, newest first. `told` is the newest one that has a `story`. */
export async function getCaseStudies(locale: Locale) {
  const studies = await getCollectionForLocale('caseStudies', locale, ({ data }) => !data.draft);
  studies.sort((a, b) => b.data.pubDate.getTime() - a.data.pubDate.getTime());
  return { studies, told: studies.find(({ data }) => data.story) };
}

/** The exact price in the entry's language, else its free-text `priceRange`. */
export function servicePriceLabel(service: CollectionEntry<'services'>): string | undefined {
  const { price, priceRange } = service.data;
  if (!price) return priceRange;
  const locale = entryLocale(service);
  const label = formatPrice(price, locale);
  return price.from ? useTranslations(locale).pages.services.priceFrom(label) : label;
}

/** The entries that `references` point to, in the version written for `locale`. */
export async function resolveServicesForLocale(
  references: readonly { id: string }[],
  locale: Locale,
): Promise<CollectionEntry<'services'>[]> {
  const published = await getOrderedEntries('services', locale);
  const ids = new Set(references.map(({ id }) => id));
  const matches = await Promise.all(
    published.map(async (service) => {
      const translations = await getEntryTranslations('services', service);
      return translations.some(({ entry }) => ids.has(entry.id));
    }),
  );
  return published.filter((_, index) => matches[index]);
}
