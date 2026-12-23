# Add a static page

Every page is a thin route file plus a locale-aware body component. Model new pages on `src/pages/about.astro` + `src/components/pages/AboutPageBody.astro`. Example below: `/process/`.

## 1. Catalog strings

All visible text goes through the UI catalog (rule `i18n.md`):

- `src/i18n/types.ts` — add `process: { heading: string; description: (name: string) => string; … }` under `Translations['pages']`, and a `process` key under `nav` if it gets a nav link.
- `src/i18n/en.ts` — the English strings (source of truth).
- `src/i18n/<locale>.ts` — translations (`DeepPartial`, missing keys fall back to English).

## 2. Body component — `src/components/pages/ProcessPageBody.astro`

```astro
---
import { siteData } from '@data/site-data';
import { type Locale, useTranslations } from '@i18n/index';
import BaseLayout from '@layouts/BaseLayout.astro';
import { getLocalizedPath, localeOgPath } from '@utils/i18n';
import { buildBreadcrumbSchema } from '@utils/jsonld';
import { buildOgImageUrl } from '@utils/seo';

interface Props {
  locale: Locale;
}

const { locale } = Astro.props;
const t = useTranslations(locale);

const pagePath = getLocalizedPath('/process/', locale);
const pageUrl = `${siteData.url}${pagePath}`;
const pageTitle = t.pages.process.heading;
const pageDescription = t.pages.process.description(siteData.name);

const breadcrumb = buildBreadcrumbSchema(
  [
    { name: t.nav.home, url: `${siteData.url}${getLocalizedPath('/', locale)}` },
    { name: pageTitle, url: pageUrl },
  ],
  pageUrl,
);
---

<BaseLayout
  title={pageTitle}
  description={pageDescription}
  hasBreadcrumb
  extraSchemas={[breadcrumb]}
  ogImage={buildOgImageUrl(localeOgPath(locale, 'process'), siteData.url)}
>
  <section class="px-gutter py-section">
    <div class="mx-auto max-w-reading">
      <h1>{pageTitle}</h1>
    </div>
  </section>
</BaseLayout>
```

- `title` is bare: Head appends `| Brand`. Only the homepage passes `rawTitle`.
- Exactly one `<h1>`. Optional visual trail: `<Breadcrumbs items={[{ label, href }, { label }]} />` from `@components/Breadcrumbs.astro`.
- Need the locale-resolved overlay (tagline, description) or a JSON-LD builder? Use `const localized = resolveSiteForLocale(locale)` from `@utils/i18n` and pass `site: localized`.
- Marketing/landing content: compose `src/components/sections/*` ([sections.md](sections.md)).
- `fullBleed` on `BaseLayout` lets the first section run under the fixed header; give that section `pt-header` plus its own padding.
- `actionBar={false}` on `BaseLayout` hides the mobile action bar on a page where it gets in the way (a checkout, a long form).

## 3. Route files

```astro
---
// src/pages/process.astro
import ProcessPageBody from '@components/pages/ProcessPageBody.astro';
import { defaultLocale } from '@i18n/index';
---

<ProcessPageBody locale={defaultLocale} />
```

Mirror per non-default locale: `src/pages/es/process.astro` with `<ProcessPageBody locale="es" />`. hreflang and the language switcher include a locale only when its route file exists. A page belonging to an optional section goes in `src/features/<flag>/pages/` instead ([feature-flags.md](feature-flags.md)).

## 4. Page-type schema

| Page type      | Pass to `BaseLayout`                                          | Example                                      |
| -------------- | ------------------------------------------------------------- | -------------------------------------------- |
| Contact        | `webPageOverride={buildContactPageSchema({...})}`             | `src/components/pages/ContactPageBody.astro` |
| About          | `webPageOverride={buildAboutPageSchema({...})}`               | `src/components/pages/AboutPageBody.astro`   |
| Author profile | `webPageOverride={buildProfilePageSchema({...})}`             | `src/components/blog/BlogAuthorPage.astro`   |
| FAQ block      | `extraSchemas={[breadcrumb, buildFAQSchema(items, pageUrl)]}` | `src/components/pages/FaqPageBody.astro`     |

Details: [jsonld.md](jsonld.md).

## 5. OG image

Add `{ slug: 'process', title: t.pages.process.heading, description: … }` to `getOgPages()` in `src/data/og-pages.ts` (add `feature: '<flag>'` for section pages). The build emits `/og/process.png` and `/og/<locale>/process.png`; `localeOgPath(locale, 'process')` points at the right one. Without an entry, omit `ogImage` and the page falls back to `siteData.defaultOgImage`.

## 6. Navigation

Add `{ key: 'process', href: '/process/' }` to `mainNavigation` and/or a footer section in `src/data/navigation.ts`. `key` must exist in `Translations['nav']` (or `footer`). Header/Footer localize the href. Section links get `feature: '<flag>'`.

An entry can also be a dropdown, `{ key: 'company', links: [...] }`. Its label only opens the list, so put the section's landing page first in `links`. `entries: 'services'` (or `'locations'`) adds that collection's pages. A group left with one link becomes that link.

The logo links home, and the phone and button come from `siteData.header` and `siteData.primaryAction`, so none of them belongs in the list.

## 7. Browser tests

Add the path to the list in `tests/e2e/site.ts`, so the overflow, accessibility and console checks cover it.

## 8. Search

Pass `searchable` to `BaseLayout` so site search finds the page. Leave it off listings, legal and utility pages; detail pages of collections mark their `<article>` with `data-pagefind-body` instead.

## 9. Verify

`pnpm build && pnpm check:seo`, then inspect `.cloudflare/output/v1/workers/default/assets/process/index.html` (title, canonical, hreflang, `@graph` with BreadcrumbList referenced by the WebPage) and `.cloudflare/output/v1/workers/default/assets/og/process.png`.
