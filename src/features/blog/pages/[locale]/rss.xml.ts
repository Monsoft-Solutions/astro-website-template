import { isDefaultLocale, type Locale, locales } from '@i18n/index';
import { buildBlogFeed } from '@utils/rss';
import type { APIContext, GetStaticPaths } from 'astro';

/** Non-default locale feeds at `/<locale>/rss.xml`; the default lives at `/rss.xml`. */
export const getStaticPaths = (() =>
  locales
    .filter((l) => !isDefaultLocale(l))
    .map((locale) => ({ params: { locale }, props: { locale } }))) satisfies GetStaticPaths;

export function GET({ props, site }: APIContext): Promise<Response> {
  const { locale } = props as { locale: Locale };
  return buildBlogFeed(locale, site);
}
