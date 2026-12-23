import type { Translations } from '@i18n/index';
import { type Feature, isEnabled, withEnabledFeatures } from '@utils/features';

/**
 * Navigation labels are catalog keys, not strings — Header/Footer resolve them
 * via `useTranslations(locale)` at render time and `getRelativeLocaleUrl` to
 * prefix the active locale onto each path. Add a label by extending the
 * `Translations.nav` (or `Translations.footer`) interface in `src/i18n/types.ts`.
 */
export interface NavLink {
  /** Catalog key under `Translations['nav']`. */
  key: keyof Translations['nav'];
  href: string;
  /** When true, opens in a new tab and adds `rel="noopener noreferrer"`. */
  external?: boolean;
  /** Optional section this link belongs to; dropped when `siteData.features[feature]` is off. */
  feature?: Feature;
}

/**
 * A dropdown. Its own label is not a link: put the section's landing page first in `links`.
 * A group whose links are all switched off is dropped; one left with a single link becomes it.
 */
export interface NavGroup {
  /** Catalog key under `Translations['nav']` or `Translations['footer']`. */
  key: keyof Translations['nav'] | keyof Translations['footer'];
  links: NavLink[];
  /** Also list this collection's pages after `links`, in their own order. */
  entries?: 'services' | 'locations';
}

export type NavItem = NavLink | NavGroup;

export interface FooterLink {
  /** Catalog key under `Translations['nav']` or `Translations['footer']`. */
  key: keyof Translations['nav'] | keyof Translations['footer'];
  href: string;
  /** Optional section this link belongs to; dropped when `siteData.features[feature]` is off. */
  feature?: Feature;
}

export interface FooterSection {
  /** Catalog key under `Translations['footer']`. */
  titleKey: keyof Translations['footer'];
  links: FooterLink[];
}

/** Removes disabled sections from links and groups. */
export function enabledNavigation(items: readonly NavItem[]): NavItem[] {
  return items.flatMap((item): NavItem[] => {
    if (!('links' in item)) return withEnabledFeatures([item]);
    const links = withEnabledFeatures(item.links);
    const entries = item.entries && isEnabled(item.entries) ? item.entries : undefined;
    if (entries) return [{ ...item, links, entries }];
    return links.length > 1 ? [{ key: item.key, links }] : links;
  });
}

/** Header menu. The logo links home, and the button and phone come from `siteData.header`. */
export const mainNavigation: NavItem[] = enabledNavigation([
  { key: 'services', href: '/services/', feature: 'services' },
  { key: 'locations', href: '/locations/', feature: 'locations' },
  { key: 'caseStudies', href: '/case-studies/', feature: 'caseStudies' },
  { key: 'pricing', href: '/pricing/', feature: 'pricing' },
  { key: 'faq', href: '/faq/' },
  { key: 'blog', href: '/blog/', feature: 'blog' },
  {
    key: 'more',
    links: [
      { key: 'about', href: '/about/' },
      { key: 'team', href: '/team/', feature: 'team' },
      { key: 'careers', href: '/careers/', feature: 'careers' },
      { key: 'changelog', href: '/changelog/', feature: 'changelog' },
      { key: 'search', href: '/search/', feature: 'search' },
      { key: 'contact', href: '/contact/' },
    ],
  },
]);

const footerSections: FooterSection[] = [
  {
    titleKey: 'site',
    links: [
      { key: 'services', href: '/services/', feature: 'services' },
      { key: 'locations', href: '/locations/', feature: 'locations' },
      { key: 'caseStudies', href: '/case-studies/', feature: 'caseStudies' },
      { key: 'pricing', href: '/pricing/', feature: 'pricing' },
      { key: 'faq', href: '/faq/' },
      { key: 'contact', href: '/contact/' },
    ],
  },
  {
    titleKey: 'more',
    links: [
      { key: 'blog', href: '/blog/', feature: 'blog' },
      { key: 'about', href: '/about/' },
      { key: 'team', href: '/team/', feature: 'team' },
      { key: 'careers', href: '/careers/', feature: 'careers' },
      { key: 'changelog', href: '/changelog/', feature: 'changelog' },
    ],
  },
  {
    titleKey: 'legal',
    links: [
      { key: 'privacy', href: '/privacy/' },
      { key: 'terms', href: '/terms/' },
    ],
  },
];

/** Footer columns with disabled-section links removed; a column left empty is dropped. */
export const footerNavigation: FooterSection[] = footerSections
  .map((section) => ({ ...section, links: withEnabledFeatures(section.links) }))
  .filter((section) => section.links.length > 0);
