# SEO anti-patterns and the per-page checklist

Rule `seo.md` (auto-loaded for pages, features, JSON-LD and Head) is the enforcement source; this is the quick review list.

| ❌ Anti-pattern                                                | ✅ Correct                                                                                           |
| -------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| Hardcoding `https://example.com` or any origin                 | `siteData.url`; preview origins come from `PUBLIC_SITE_URL`                                          |
| Hand-written `<script type="application/ld+json">`             | Builders from `@utils/jsonld` + `extraSchemas` / `webPageOverride`                                   |
| `buildBreadcrumbSchema(items)` without `pageUrl`               | `buildBreadcrumbSchema(items, pageUrl)` + `hasBreadcrumb`                                            |
| Organization/WebSite/WebPage passed in `extraSchemas`          | Already injected by BaseLayout; use `webPageOverride` to specialize the WebPage                      |
| Raw `siteData` passed to builders                              | `resolveSiteForLocale(locale)` so `inLanguage` and the overlay match                                 |
| `noindex` on paginated archives                                | Self-canonical + "(Page N)" title suffix                                                             |
| `ogImage` without dimensions/alt                               | Generated `/og/` images (1200×630) or set `ogImageWidth/Height/Alt`                                  |
| A new tracker without consent gating                           | Gate on `localStorage['cookie-consent'] === 'accepted'` ([analytics.md](analytics.md))               |
| Indexable search/filter pages, or `Disallow`ing them in robots | `noindex` (the sitemap drops the page by itself); robots must not hide a noindex page                |
| Stars or `aggregateRating` on the site's own business          | Testimonials as visible text; `withReviews` only for products and similar                            |
| `lastmod` or "updated" dates from the build                    | `updatedDate` when the content really changed, else no date                                          |
| Region codes in hreflang (`es-US`)                             | The bare locale; the region lives in `localeSettings[locale].bcp47`                                  |
| Near-identical pages per city, service or keyword              | One strong page; a location page only with its own address, team, photos or work                     |
| Key answer (price, area, hours) only in a closed accordion     | Visible text near the top                                                                            |
| Files, schema or wording made "for AI"                         | Nothing to add: AI answers use normal search. Publish first-hand cases, prices and photos            |
| Hiding a section with noindex, a redirect or by deleting files | `siteData.features.<flag> = false` ([feature-flags.md](feature-flags.md))                            |
| Links/hreflang to pages that don't exist in that locale        | `getEntryLocaleAlternates` / `singleLocaleAlternates`; mirror route files only for real translations |
| Brand appended manually to `title`                             | Bare `title`; Head appends the brand suffix. Homepage only: `rawTitle`                               |
| Social profiles as ad-hoc fields                               | `siteData.social` → `sameAs`                                                                         |
| `author: 'Jane Doe'` in frontmatter                            | `author: jane-doe` (file id in `src/data/authors/`)                                                  |
| `tel:` built from a display string                             | E.164 `contact.phone` + `phoneHref()`; display `contact.phoneDisplay` via `phoneLabel()`             |
| Preview/staging deploy without `PUBLIC_SITE_INDEXABLE=false`   | Set it (and `PUBLIC_SITE_URL`) on every non-production build                                         |

## Checklist for every new page

1. Unique title and description that say what the page offers, important words first. No length limit; `check:seo` warns where results may cut them (70 and 170 characters).
2. Exactly one `<h1>`.
3. Breadcrumb with `pageUrl` + `hasBreadcrumb`; page-type schema attached ([jsonld.md](jsonld.md)).
4. OG image registered in `src/data/og-pages.ts` (or an explicit `ogImage`).
5. No hardcoded URLs or strings; links localized and ending in `/`.
6. `pnpm build && pnpm check:seo` passes; spot-check `.cloudflare/output/v1/workers/default/assets/<route>/index.html`.
