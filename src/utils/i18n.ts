import { type SiteData, siteData } from '@data/site-data';
import {
  defaultLocale,
  isDefaultLocale,
  type Locale,
  locales,
  localeSettings,
  type Translations,
} from '@i18n/index';
import { enabledFeaturePageFile, routePatternFromFile } from '@utils/features';
import { isJobOpen } from '@utils/job-status';
import type { CollectionEntry, CollectionKey } from 'astro:content';
import { getCollection } from 'astro:content';
import { getRelativeLocaleUrl } from 'astro:i18n';

/** Language and region for `Intl` APIs (e.g. `en-US`). hreflang uses the bare locale instead. */
export function bcp47(locale: Locale): string {
  return localeSettings[locale].bcp47;
}

/** Open Graph locale (`en_US`) — the BCP-47 tag with an underscore. */
export function siteLocaleTag(locale: Locale): string {
  return bcp47(locale).replace('-', '_');
}

export function isLocale(value: string | undefined): value is Locale {
  return value !== undefined && (locales as readonly string[]).includes(value);
}

/**
 * Returns a `SiteData` shape with the per-locale overlay applied. Used by
 * `BaseLayout` so all JSON-LD builders receive locale-resolved org/page text
 * without altering their signatures.
 */
export function resolveSiteForLocale(locale: Locale = defaultLocale): SiteData {
  const overrides = siteData.i18n?.[locale];
  const next: SiteData = { ...siteData, language: locale };
  if (overrides) {
    if (overrides.tagline !== undefined) next.tagline = overrides.tagline;
    if (overrides.description !== undefined) next.description = overrides.description;
    if (overrides.defaultOgImageAlt !== undefined)
      next.defaultOgImageAlt = overrides.defaultOgImageAlt;
    if (overrides.organizationDescription !== undefined)
      next.organizationDescription = overrides.organizationDescription;
  }
  return next;
}

/** Locale-prefixed internal href (e.g. `getLocalizedPath('/blog/', 'es')` → `/es/blog/`). */
export function getLocalizedPath(path: string, locale: Locale): string {
  // Astro would put its trailing slash after the query or fragment.
  const end = path.search(/[?#]/);
  return end === -1
    ? getRelativeLocaleUrl(locale, path)
    : getRelativeLocaleUrl(locale, path.slice(0, end)) + path.slice(end);
}

/**
 * Per-locale OG image path. Default locale lives at `/og/<slug>.png`; non-default
 * locales live at `/og/<locale>/<slug>.png`. Pair with `buildOgImageUrl` to get
 * the absolute URL.
 */
export function localeOgPath(locale: Locale, slug: string): string {
  return isDefaultLocale(locale) ? `/og/${slug}.png` : `/og/${locale}/${slug}.png`;
}

/** Frontmatter `locale`, or the default locale when omitted. */
export function entryLocale(entry: { data: object }): Locale {
  const value = (entry.data as { locale?: string }).locale;
  return isLocale(value) ? value : defaultLocale;
}

/**
 * Public URL slug: frontmatter `slug` when set, else the filename-based id. A translation
 * without one takes the original's file name (`/es/locations/largo/`, not `largo-es`).
 * Every collection loader uses a filename `generateId`, so `x.mdx` and
 * `x-es.mdx` never collide even when both declare the same `slug`.
 */
export function entrySlug(entry: { id: string; data: object }): string {
  const { slug, translationOf } = entry.data as { slug?: string; translationOf?: { id: string } };
  if (slug) return slug;
  // Not for the default locale: there `translationOf` may point at the translation.
  return translationOf && !isDefaultLocale(entryLocale(entry)) ? translationOf.id : entry.id;
}

/** Collections with a detail route, and the bare (unprefixed) base path of that route. */
const collectionBasePaths = {
  blog: '/blog/',
  caseStudies: '/case-studies/',
  jobs: '/careers/',
  services: '/services/',
  locations: '/locations/',
} as const satisfies Partial<Record<CollectionKey, string>>;

export type RoutedCollection = keyof typeof collectionBasePaths;

/** Locale-prefixed detail URL path for an entry (e.g. `/es/blog/bienvenido/`). */
export function entryPath(
  collection: RoutedCollection,
  entry: CollectionEntry<RoutedCollection>,
): string {
  return getRelativeLocaleUrl(
    entryLocale(entry),
    `${collectionBasePaths[collection]}${entrySlug(entry)}/`,
  );
}

/**
 * Filters a content collection to entries whose frontmatter `locale` matches
 * the requested one (treating missing `locale` as the default). Apply
 * additional predicates via `filter`.
 */
export async function getCollectionForLocale<C extends CollectionKey>(
  name: C,
  locale: Locale,
  filter?: (entry: CollectionEntry<C>) => boolean,
): Promise<CollectionEntry<C>[]> {
  const all = await getCollection(name);
  // A plain string: on a one-language site lint rejects comparing two `Locale`s as always true.
  const wanted: string = locale;
  return all.filter((e) => entryLocale(e) === wanted && (!filter || filter(e)));
}

/**
 * Walks `translationOf` references in both directions and returns each
 * published translation's `{ locale, entry }` pair (always includes the input
 * entry). Drafts and closed jobs are skipped because they have no page to point at.
 */
export async function getEntryTranslations<C extends CollectionKey>(
  name: C,
  entry: CollectionEntry<C>,
): Promise<{ locale: Locale; entry: CollectionEntry<C> }[]> {
  const all = await getCollection(name);
  const entryData = entry.data as { translationOf?: { id: string } };
  const rootId = entryData.translationOf?.id ?? entry.id;

  const found = new Map<Locale, CollectionEntry<C>>([[entryLocale(entry), entry]]);
  for (const candidate of all) {
    if (candidate.id === entry.id) continue;
    const data = candidate.data as {
      translationOf?: { id: string };
      draft?: boolean;
      validThrough?: Date;
    };
    if (data.draft || !isJobOpen(data.validThrough)) continue;
    const candidateLocale = entryLocale(candidate);
    const isSibling = candidate.id === rootId || data.translationOf?.id === rootId;
    if (isSibling && !found.has(candidateLocale)) found.set(candidateLocale, candidate);
  }
  return [...found].map(([locale, e]) => ({ locale, entry: e }));
}

/** A page's URL in one locale. Drives hreflang, `og:locale:alternate` and the language switcher. */
export interface LocaleAlternate {
  locale: Locale;
  path: string;
  /** The visitor can switch to it, but hreflang leaves it out: noindex, or republished. */
  unlisted?: boolean;
}

/** hreflang alternates for a collection detail page — one per published translation. */
export async function getEntryLocaleAlternates(
  name: RoutedCollection,
  entry: CollectionEntry<RoutedCollection>,
): Promise<LocaleAlternate[]> {
  const translations = await getEntryTranslations(name, entry);
  return translations.map(({ locale, entry: translation }) => {
    const { data } = translation;
    const republished = 'canonicalUrl' in data && data.canonicalUrl !== undefined;
    const unlisted = republished || ('noindex' in data && data.noindex);
    return { locale, path: entryPath(name, translation), ...(unlisted && { unlisted: true }) };
  });
}

/** Same bare path in every locale — for routes that render in all locales (e.g. `/blog/`). */
export function allLocaleAlternates(barePath: string): LocaleAlternate[] {
  return locales.map((locale) => ({ locale, path: getRelativeLocaleUrl(locale, barePath) }));
}

/** Locale-specific pages (tags, categories, authors per locale) have no translation. */
export function singleLocaleAlternates(locale: Locale, barePath: string): LocaleAlternate[] {
  return [{ locale, path: getRelativeLocaleUrl(locale, barePath) }];
}

/** Strips a leading non-default locale segment: `/es/about/` → `/about/`. */
export function stripLocalePrefix(pathname: string): string {
  const segments = pathname.split('/').filter(Boolean);
  const first = segments[0];
  if (first && !isDefaultLocale(first) && isLocale(first)) {
    const rest = segments.slice(1).join('/');
    return rest === '' ? '/' : `/${rest}${pathname.endsWith('/') ? '/' : ''}`;
  }
  return pathname;
}

/**
 * Every non-dynamic page route, derived from the files in `src/pages/` plus the
 * enabled sections in `src/features/<feature>/pages/`. The globs are lazy
 * (nothing is imported); only their keys are read.
 */
const staticPageRoutes = new Set(
  [
    ...Object.keys(import.meta.glob('/src/pages/**/*.{astro,md,mdx}')).map((path) =>
      path.replace(/^\/src\/pages\//, ''),
    ),
    ...Object.keys(import.meta.glob('/src/features/*/pages/**/*.{astro,md,mdx}'))
      .map((path) => enabledFeaturePageFile(path))
      .filter((file) => file !== undefined),
  ]
    .filter((file) => !file.includes('['))
    .map((file) => {
      const route = routePatternFromFile(file);
      return route === '/' ? route : `${route}/`;
    }),
);

/**
 * Resolves which locales a page exists in. Explicit `localeAlternates` win.
 * Otherwise static pages are matched against the route files that exist for
 * each locale, and dynamic routes only claim the current locale — so hreflang
 * and the language switcher never point at a 404.
 */
export function resolveLocaleAlternates(options: {
  currentLocale: Locale;
  pathname: string;
  routePattern: string;
  localeAlternates?: LocaleAlternate[];
}): LocaleAlternate[] {
  const { currentLocale, pathname, routePattern, localeAlternates } = options;
  if (localeAlternates) return localeAlternates;
  const bare = stripLocalePrefix(pathname);
  if (routePattern.includes('[')) return singleLocaleAlternates(currentLocale, bare);
  const existing = new Set([...staticPageRoutes, getRelativeLocaleUrl(currentLocale, bare)]);
  return allLocaleAlternates(bare).filter(({ path }) => existing.has(path));
}

/**
 * Resolve a navigation/footer label key against a translations bundle. Used by
 * Header/Footer to map `mainNavigation`/`footerNavigation` entries (which carry
 * a catalog key, not a literal string) to the active locale's display text.
 */
export function navLabel(
  t: Translations,
  key: keyof Translations['nav'] | keyof Translations['footer'],
): string {
  if (Object.hasOwn(t.nav, key)) return t.nav[key as keyof Translations['nav']];
  return Object.hasOwn(t.footer, key) ? t.footer[key as keyof Translations['footer']] : key;
}

/**
 * Locale-aware date formatting. Frontmatter dates parse as UTC midnight, so
 * formatting in UTC keeps `2025-12-15` from rendering as Dec 14 on US builds.
 */
export function formatDate(date: Date, locale: Locale): string {
  return date.toLocaleDateString(bcp47(locale), {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

/** `$8,000`, `$120 / hour` or `$90,000 – $120,000 / year`, in the locale's number format. */
export function formatPrice(
  price: { amount: number; maxAmount?: number; currency: string; unit?: string },
  locale: Locale,
): string {
  const { amount, maxAmount = amount, currency, unit } = price;
  const format = new Intl.NumberFormat(bcp47(locale), {
    style: 'currency',
    currency,
    minimumFractionDigits: [amount, maxAmount].every((n) => Number.isSafeInteger(n)) ? 0 : 2,
  });
  // `formatRange` marks two equal amounts as approximate.
  const label = maxAmount > amount ? format.formatRange(amount, maxAmount) : format.format(amount);
  return unit ? `${label} / ${unit}` : label;
}
