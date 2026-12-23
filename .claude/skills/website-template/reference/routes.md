# Dynamic and paginated routes

Route files stay thin (5–15 lines): `getStaticPaths` + one body component that takes `locale`. Each locale gets its own route file (Astro does not multiply routes per locale for you).

## Detail route — model: `src/features/blog/pages/blog/[id].astro`

```astro
---
import BlogPostPage from '@components/blog/BlogPostPage.astro';
import { defaultLocale } from '@i18n/index';
import { entrySlug, getCollectionForLocale } from '@utils/i18n';
import type { GetStaticPaths } from 'astro';

export const getStaticPaths = (async () => {
  const posts = await getCollectionForLocale('blog', defaultLocale, ({ data }) => !data.draft);
  return posts.map((post) => ({ params: { id: entrySlug(post) }, props: { post } }));
}) satisfies GetStaticPaths;

const { post } = Astro.props;
---

<BlogPostPage post={post} locale={defaultLocale} />
```

The `es/` mirror is identical with `'es'` / `locale="es"`. The body passes `localeAlternates={await getEntryLocaleAlternates('blog', post)}` so hreflang links real translations only.

## Paginated route — model: `src/features/blog/pages/blog/[...page].astro`

```astro
---
import BlogIndexPage from '@components/blog/BlogIndexPage.astro';
import { defaultLocale } from '@i18n/index';
import { getPublishedPostsForLocale } from '@utils/blog';
import type { GetStaticPaths } from 'astro';

export const getStaticPaths = (async ({ paginate }) => {
  const posts = await getPublishedPostsForLocale(defaultLocale);
  return paginate(posts, { pageSize: 9 });
}) satisfies GetStaticPaths;

const { page } = Astro.props;
---

<BlogIndexPage page={page} locale={defaultLocale} />
```

- `satisfies GetStaticPaths`, never a `: GetStaticPaths` annotation. `pageSize: 9` everywhere.
- `[...page]` serves `/route/`, `/route/2/`, … Items are `page.data`; navigation is `<Pagination page={page} />` from `@components/blog/Pagination.astro`.
- Grouped archives pass `params` + `props` to `paginate` (see `blog/tag/[tag]/[...page].astro`, `params: { tag: term.slug }`).

SEO rules for paginated pages (see `src/components/blog/BlogIndexPage.astro`):

- Title gets `t.blog.pageSuffix(n)` ("(Page N)") when `page.currentPage > 1`.
- Self-canonical on every page; never `noindex`, never canonical to page 1.
- Breadcrumb and CollectionPage URLs include the page number so `@id`s stay unique.
- `localeAlternates`: `allLocaleAlternates('/blog/')` on page 1 when every locale has it, `[{ locale, path: pagePath }]` otherwise.

## URL → file cheat sheet

Non-default locales mirror each file under `es/` (same folder). Section routes exist only when their flag is on.

| URL                                                                | File                                                                                                                                                |
| ------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/`, `/about/`, `/contact/`, `/faq/`, `/privacy/`, `/terms/`       | `src/pages/<page>.astro` → `src/components/pages/<Page>PageBody.astro`                                                                              |
| `/404`, `/500`                                                     | `src/pages/404.astro`, `src/pages/500.astro` (noindex, rendered by the middleware rewrite; each locale's 404 is also copied to `<locale>/404.html`) |
| `/api/contact`                                                     | `src/pages/api/contact.ts` (Worker, `prerender = false`)                                                                                            |
| `/og/<slug>.png`, `/og/<locale>/<slug>.png`, `/og/blog/<slug>.png` | `src/pages/og/[...slug].png.ts` + `src/data/og-pages.ts`                                                                                            |
| `/robots.txt`, `/llms.txt`                                         | `src/pages/robots.txt.ts`, `src/pages/llms.txt.ts`                                                                                                  |
| `/sitemap-index.xml`                                               | `src/integrations/sitemap.ts` (wraps `@astrojs/sitemap`; `noindex` pages drop out by themselves)                                                    |
| `/search/`                                                         | `src/features/search/pages/search.astro` (noindex, not in sitemap)                                                                                  |
| `/pricing/`                                                        | `src/features/pricing/pages/pricing.astro`                                                                                                          |
| `/case-studies/`, `/case-studies/<slug>/`                          | `src/features/caseStudies/pages/case-studies/{index,[id]}.astro`                                                                                    |
| `/careers/`, `/careers/<slug>/`                                    | `src/features/careers/pages/careers/{index,[id]}.astro`                                                                                             |
| `/team/`                                                           | `src/features/team/pages/team/index.astro`                                                                                                          |
| `/services/`, `/services/<slug>/`                                  | `src/features/services/pages/services/{index,[id]}.astro`                                                                                           |
| `/locations/`, `/locations/<slug>/`                                | `src/features/locations/pages/locations/{index,[id]}.astro`                                                                                         |
| `/changelog/`                                                      | `src/features/changelog/pages/changelog/index.astro`                                                                                                |
| `/blog/`, `/blog/<n>/`                                             | `src/features/blog/pages/blog/[...page].astro`                                                                                                      |
| `/blog/<slug>/`                                                    | `src/features/blog/pages/blog/[id].astro`                                                                                                           |
| `/blog/authors/`, `/blog/author/<id>/`                             | `src/features/blog/pages/blog/authors/index.astro`, `blog/author/[id].astro`                                                                        |
| `/blog/categories/`, `/blog/category/<c>/`                         | `src/features/blog/pages/blog/categories/index.astro`, `blog/category/[category]/[...page].astro`                                                   |
| `/blog/tags/`, `/blog/tag/<t>/`                                    | `src/features/blog/pages/blog/tags/index.astro`, `blog/tag/[tag]/[...page].astro`                                                                   |
| `/rss.xml`, `/<locale>/rss.xml`                                    | `src/features/blog/pages/rss.xml.ts`, `src/features/blog/pages/[locale]/rss.xml.ts`                                                                 |
