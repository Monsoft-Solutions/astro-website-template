# Optional sections (`siteData.features`)

`siteData.features` (typed by `SiteFeatures` in `src/data/site-data.ts`) switches whole sections on or off in one place:

```ts
features: { blog: true, search: true, pricing: true, careers: true, caseStudies: true, team: true, changelog: true, services: true, locations: false },
```

## How it works

- Each optional section's routes live in `src/features/<flag>/pages/`, laid out exactly like `src/pages/` (including `es/` mirrors, `rss.xml.ts`, `[locale]/rss.xml.ts`). The `template:feature-routes` integration (`src/integrations/feature-routes.ts`) `injectRoute`s them only when the flag is on, so a disabled section emits **no files**: no HTML, feed, OG image, sitemap entry, Pagefind index or `check:seo` page. A directory name that is not a `SiteFeatures` key fails the build.
- Read a flag only with `isEnabled('<flag>')` from `@utils/features`. Never inline `siteData.features.x`.
- Lists that may point into a section tag entries with `feature: '<flag>'` and are filtered with `withEnabledFeatures()`: `mainNavigation` / footer sections (empty columns drop) in `src/data/navigation.ts`, and `getOgPages()` in `src/data/og-pages.ts`. `llms.txt` derives from those lists.
- Already gated: Head's RSS `<link rel="alternate">` (blog), per-post OG images (blog), team → author-profile links (`getAuthorIdsWithPosts` is empty without the blog), the Pagefind integration (search, in `astro.config.mjs`), and hreflang/LanguageSwitcher route detection (`resolveLocaleAlternates` also reads enabled feature pages).
- `check:seo` fails on any link, hreflang or feed `<link>` pointing at a missing file, so a stray link into a disabled section breaks CI.
- Content collections stay defined when a section is off; their entries are simply not rendered.

- **Homepage:** the sections in `src/components/home/` (services, case studies, testimonials, team, latest posts) check their own flag and render nothing without entries. Reorder or remove them in `HomePageBody.astro`.
- `locations` is off by default: turn it on for two or more branches customers can visit ([local-business.md](local-business.md#several-locations)).

## Turning a section off

Set the flag to `false`. Never delete route files, nav entries or content, and never ship a disabled section as noindex/redirect stubs.

## Linking into a section from an always-on page

Wrap the link in `isEnabled('<flag>')` (e.g. a homepage "Latest posts" band or a CTA to `/pricing/`), or tag it with `feature` if it lives in a list.

## Adding a new optional section

1. Add the key to `SiteFeatures` and `siteData.features`.
2. Put its routes in `src/features/<key>/pages/` (default locale + `<locale>/` mirrors), thin wrappers over a body component in `src/components/<area>/`.
3. Tag its nav and OG entries with `feature: '<key>'`.
4. For detail pages, add the base path to `collectionBasePaths` (`src/utils/i18n.ts`) and the entries to `src/pages/og/[...slug].png.ts` and `src/pages/llms.txt.ts`, and pass the entry's own date to `BaseLayout` (`webPageDateModified`) so the sitemap has a `lastmod`.
5. Add the listing to `pages` in `tests/e2e/site.ts`. A section that ships off is switched on for the browser tests in `tests/e2e/fixture-site/overrides.ts`.
6. Build with the flag on and off: `pnpm build && pnpm check:seo` both times.
