import { siteData } from '@data/site-data';
import { defaultLocale, type Locale } from '@i18n/index';
import { getLocalizedPath } from '@utils/i18n';

import { companyPaths } from './notes/company';
import { offerPaths } from './notes/offer';
import { readingPaths } from './notes/reading';

/**
 * Pages with notes, as paths without locale; `/careers/*` is that page and every page below it.
 * Every other page is the site as it is, without the switch: there it would change nothing but the
 * header's button.
 */
const explainedPaths = ['/', ...offerPaths, ...companyPaths, ...readingPaths];

function covers(path: string, locale: Locale, pathname: string) {
  const localized = getLocalizedPath(path.replace(/\*$/, ''), locale);
  return path.endsWith('*') ? pathname.startsWith(localized) : pathname === localized;
}

export function explainsPage({
  url,
  currentLocale = defaultLocale,
}: {
  url: URL;
  currentLocale?: string;
}) {
  const locale = currentLocale as Locale;
  return siteData.explain && explainedPaths.some((path) => covers(path, locale, url.pathname));
}
