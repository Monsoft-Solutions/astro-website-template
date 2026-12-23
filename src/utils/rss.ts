import rss from '@astrojs/rss';
import { siteData } from '@data/site-data';
import { type Locale, useTranslations } from '@i18n/index';
import { getAuthor, getPublishedPostsForLocale } from '@utils/blog';
import { entryPath, getLocalizedPath, resolveSiteForLocale } from '@utils/i18n';

/**
 * RSS 2.0 requires `<author>`/`<managingEditor>` to be an email, optionally
 * followed by `(Display Name)`. Author frontmatter has no email, so the site
 * contact email stands in; the fields are omitted when no email is published.
 */
function formatAuthor(name: string): string | undefined {
  const email = siteData.contact.email;
  return email ? `${email} (${name})` : undefined;
}

/** Blog feed for one locale. Served at `/rss.xml` (default) and `/<locale>/rss.xml`. */
export async function buildBlogFeed(locale: Locale, site: URL | undefined): Promise<Response> {
  const localized = resolveSiteForLocale(locale);
  const t = useTranslations(locale);
  const posts = await getPublishedPostsForLocale(locale);
  const lastBuildDate = posts[0]?.data.pubDate ?? new Date();
  const editor = formatAuthor(siteData.author);

  const items = await Promise.all(
    posts.map(async (post) => {
      const author = await getAuthor(post.data.author, locale);
      return {
        title: post.data.title,
        pubDate: post.data.pubDate,
        description: post.data.description,
        link: entryPath('blog', post),
        categories: [post.data.category, ...post.data.tags],
        author: formatAuthor(author.data.name),
      };
    }),
  );

  return rss({
    title: `${siteData.name} ${t.nav.blog}`,
    description: localized.description,
    site: new URL(getLocalizedPath('/', locale), site ?? siteData.url).href,
    customData: [
      `<language>${locale}</language>`,
      `<lastBuildDate>${lastBuildDate.toUTCString()}</lastBuildDate>`,
      editor && `<managingEditor>${editor}</managingEditor>`,
      editor && `<webMaster>${editor}</webMaster>`,
      `<copyright>© ${String(siteData.legal.year)} ${siteData.legal.company}</copyright>`,
    ]
      .filter(Boolean)
      .join(''),
    items,
  });
}
