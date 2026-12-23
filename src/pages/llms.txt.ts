import { footerNavigation, mainNavigation } from '@data/navigation';
import { getOgPages } from '@data/og-pages';
import { siteData } from '@data/site-data';
import { defaultLocale, isDefaultLocale, localeLabel, locales, useTranslations } from '@i18n/index';
import { getPublishedPostsForLocale } from '@utils/blog';
import { getOrderedEntries } from '@utils/collections';
import { phoneLabel } from '@utils/contact';
import { isEnabled } from '@utils/features';
import { entryPath, getLocalizedPath, navLabel } from '@utils/i18n';
import type { APIRoute } from 'astro';

/** Utility routes that carry `noindex` and add nothing for a language model. */
const excludedPaths = new Set(['/search/']);

function absolute(path: string): string {
  return new URL(path, siteData.url).href;
}

function link(label: string, path: string, description?: string): string {
  return `- [${label}](${absolute(path)})${description ? `: ${description}` : ''}`;
}

/**
 * `/llms.txt` (https://llmstxt.org): a Markdown map of the site for LLMs,
 * generated from `siteData`, navigation and content collections so it never
 * drifts from the real routes. Default-locale content only.
 */
export const GET: APIRoute = async () => {
  const t = useTranslations(defaultLocale);
  const pageDescriptions = new Map(
    getOgPages(defaultLocale).map((p) => [p.slug === 'index' ? '/' : `/${p.slug}/`, p.description]),
  );

  const seen = new Set<string>();
  const pages = [
    { key: 'home' as const, href: '/' },
    ...mainNavigation
      .flatMap((item) => ('links' in item ? item.links : [item]))
      .filter((item) => !item.external),
    ...footerNavigation.flatMap((s) => s.links),
  ]
    .filter((item) => {
      if (excludedPaths.has(item.href) || seen.has(item.href)) return false;
      seen.add(item.href);
      return true;
    })
    .map((item) => link(navLabel(t, item.key), item.href, pageDescriptions.get(item.href)));

  const published = isEnabled('blog') ? await getPublishedPostsForLocale(defaultLocale) : [];
  const posts = published.filter((post) => !post.data.noindex);
  const entrySections = await Promise.all(
    (['services', 'locations'] as const)
      .filter((collection) => isEnabled(collection))
      .map(async (collection) => ({
        collection,
        entries: await getOrderedEntries(collection, defaultLocale),
      })),
  );
  const { email } = siteData.contact;
  const phone = phoneLabel(siteData.contact);

  const sections: (string | false)[] = [
    `# ${siteData.name}`,
    '',
    `> ${siteData.description}`,
    '',
    siteData.organizationDescription ?? false,
    siteData.organizationDescription ? '' : false,
    '## Pages',
    '',
    ...pages,
    '',
    ...(posts.length > 0
      ? [
          `## ${t.nav.blog}`,
          '',
          ...posts.map((post) =>
            link(post.data.title, entryPath('blog', post), post.data.description),
          ),
          '',
        ]
      : []),
    ...entrySections
      .filter(({ entries }) => entries.length > 0)
      .flatMap(({ collection, entries }) => [
        `## ${t.nav[collection]}`,
        '',
        ...entries.map((entry) =>
          link(entry.data.name, entryPath(collection, entry), entry.data.description),
        ),
        '',
      ]),
    ...(locales.some((l) => !isDefaultLocale(l))
      ? [
          '## Languages',
          '',
          ...locales.map((l) => link(localeLabel(l), getLocalizedPath('/', l))),
          '',
        ]
      : []),
    '## Contact',
    '',
    email ? `- Email: ${email}` : false,
    phone ? `- Phone: ${phone}` : false,
    link(t.nav.contact, '/contact/'),
    '',
  ];

  return new Response(sections.filter((line) => line !== false).join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
