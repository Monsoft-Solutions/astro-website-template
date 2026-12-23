import type { SiteCredits } from '@data/site-data';

/**
 * Credit link tagged so the builder's analytics can tell which site sent the visit:
 * `utm_source` is this site's bare hostname.
 */
export function creditHref(credits: SiteCredits, siteUrl: string): string {
  const url = new URL(credits.url);
  url.searchParams.set('utm_source', new URL(siteUrl).hostname.replace(/^www\./, ''));
  url.searchParams.set('utm_medium', 'referral');
  url.searchParams.set('utm_campaign', 'footer-credit');
  return url.href;
}
