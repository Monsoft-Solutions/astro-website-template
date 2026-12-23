import { brandFonts } from '@data/fonts';
import { getOgPages } from '@data/og-pages';
import { ogTheme } from '@data/og-theme';
import { siteData } from '@data/site-data';
import { isDefaultLocale, locales } from '@i18n/index';
import { getAuthor } from '@utils/blog';
import { isEnabled } from '@utils/features';
import { entryLocale, entrySlug } from '@utils/i18n';
import { experimental_getFontFileURL as getFontFileUrl, fontData } from 'astro:assets';
import { getCollection } from 'astro:content';
import { OGImageRoute } from 'astro-og-canvas';

/**
 * Build-time OG image generator. Default locale lives at `/og/<slug>.png`;
 * non-default locales live at `/og/<locale>/<slug>.png`. Per-locale entries
 * pull title/description from the i18n catalog so each card matches the
 * rendered language.
 */
const blog = isEnabled('blog') ? await getCollection('blog', ({ data }) => !data.draft) : [];
const blogPageEntries = await Promise.all(
  blog.map(async (post) => {
    const locale = entryLocale(post);
    const author = await getAuthor(post.data.author, locale);
    const prefix = isDefaultLocale(locale) ? '' : `${locale}/`;
    return [
      `${prefix}blog/${entrySlug(post)}`,
      {
        title: post.data.title,
        description: `${post.data.description}\n\n${author.data.name}`,
      },
    ] as const;
  }),
);

const serviceAndLocationEntries = await Promise.all(
  (['services', 'locations'] as const).filter(isEnabled).map(async (collection) => {
    const entries = await getCollection(collection, ({ data }) => !data.draft);
    return entries.map((entry) => {
      const locale = entryLocale(entry);
      const prefix = isDefaultLocale(locale) ? '' : `${locale}/`;
      const { name, description } = entry.data;
      return [`${prefix}${collection}/${entrySlug(entry)}`, { title: name, description }] as const;
    });
  }),
);

const staticPagesEntries = locales.flatMap((locale) =>
  getOgPages(locale).map(
    (p) =>
      [
        isDefaultLocale(locale) ? p.slug : `${locale}/${p.slug}`,
        { title: p.title, description: p.description },
      ] as const,
  ),
);

const pages: Record<string, { title: string; description: string }> = {
  ...Object.fromEntries(staticPagesEntries),
  ...Object.fromEntries(blogPageEntries),
  ...Object.fromEntries(serviceAndLocationEntries.flat()),
};

// The files the pages use, which the build has already fetched. Only the first file of a weight
// counts, and basic Latin comes last in the list. Noto Sans draws the letters it lacks.
const [{ name: family, cssVariable }] = brandFonts;
const families = [family, 'Noto Sans'];
const brandFontFiles = fontData[cssVariable]
  .flatMap(({ src }) => src.map(({ url }) => getFontFileUrl(url)))
  .toReversed();

export const { getStaticPaths, GET } = await OGImageRoute({
  pages,
  getSlug: (path) => path,
  getImageOptions: (_path, page) => ({
    title: page.title,
    // Cards are shared without their page around them, so each one names the site.
    description: `${page.description}${page.description.includes('\n') ? ', ' : '\n\n'}${siteData.name}`,
    fonts: [...brandFontFiles, './src/assets/fonts/NotoSans-Regular.ttf'],
    // The address of the font files changes with every build, so a cached card is never found.
    cacheDir: false,
    font: {
      title: { size: 88, lineHeight: 1, weight: 'SemiBold', color: ogTheme.title, families },
      description: { size: 32, lineHeight: 1.4, color: ogTheme.description, families },
    },
    bgGradient: [ogTheme.background],
    padding: 72,
  }),
});
