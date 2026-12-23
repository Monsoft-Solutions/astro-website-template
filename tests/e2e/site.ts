import { siteData, type SiteFeatures } from '@data/site-data';
import { isDefaultLocale, type Locale, locales } from '@i18n/index';

import { siteOverrides } from './fixture-site/overrides';

export { locales, useTranslations } from '@i18n/index';

export function localePath(locale: Locale, path: string): string {
  return isDefaultLocale(locale) ? path : `/${locale}${path}`;
}

/** What the site under test ships, which is `siteData.features` plus the test overrides. */
export const features: SiteFeatures = { ...siteData.features, ...siteOverrides.features };

const pages: { path: string; feature?: keyof SiteFeatures }[] = [
  { path: '/' },
  { path: '/about/' },
  { path: '/contact/' },
  { path: '/faq/' },
  { path: '/privacy/' },
  { path: '/terms/' },
  { path: '/pricing/', feature: 'pricing' },
  { path: '/services/', feature: 'services' },
  { path: '/locations/', feature: 'locations' },
  { path: '/blog/', feature: 'blog' },
  { path: '/case-studies/', feature: 'caseStudies' },
  { path: '/careers/', feature: 'careers' },
  { path: '/team/', feature: 'team' },
  { path: '/changelog/', feature: 'changelog' },
  { path: '/search/', feature: 'search' },
];

export const mainPages = locales.flatMap((locale) =>
  pages
    .filter(({ feature }) => !feature || features[feature])
    .map(({ path }) => ({ locale, path: localePath(locale, path) })),
);
