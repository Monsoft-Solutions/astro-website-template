---
paths:
  - 'src/pages/**'
  - 'src/features/**'
  - 'src/utils/jsonld/**'
  - 'src/utils/seo.ts'
  - 'src/layouts/BaseLayout.astro'
  - 'src/components/Head.astro'
  - 'src/data/site-data.ts'
  - 'scripts/check-seo-output.mjs'
---

# SEO — JSON-LD `@id` graph + meta/OG conventions

This template ships an **`@id`-referenced JSON-LD graph**. Every schema node has a stable `@id`, and nodes cross-reference each other so Google ties Organization ↔ WebSite ↔ WebPage ↔ BlogPosting ↔ Person into one entity graph. **Always use the builders in `src/utils/jsonld/` — never hand-write JSON-LD.**

## Auto-injected on every page (do NOT re-add)

`BaseLayout.astro` emits these three nodes for every page. Adding them again via `extraSchemas` creates duplicate nodes in the graph.

1. **Organization**, or a **LocalBusiness subtype** when `siteData.businessType` is anything but `'Organization'` (e.g. `'Dentist'`, `'HomeAndConstructionBusiness'`) — via `buildBusinessSchema(siteData)`. Same `@id` either way.
2. **WebSite** — via `buildWebSiteSchema(siteData)`. No `SearchAction`: Google retired the sitelinks search box, so don't add one back.
3. **WebPage** — via `buildWebPageSchema({...})`; can be REPLACED (not duplicated) via BaseLayout's `webPageOverride` prop for ContactPage/AboutPage/ProfilePage. BaseLayout adds `breadcrumb: {@id}` to the override when `hasBreadcrumb` is set.

### Organization / LocalBusiness fields (all from `siteData`)

- `name` = `siteData.name` (the brand). `legalName` = `siteData.legal.company` when it differs. Never put the legal entity in `name`.
- `contact.email`, `contact.phone`, `contact.address` are each **optional** — omitted from JSON-LD and the UI when unset. Service-area businesses: omit `address` (or keep only city/state/country) and set `siteData.areaServed` (strings or `{ type: 'City', name }`).
- `contact.phone` is **E.164** (`+15551234567`) — used for `telephone` and `tel:` (via `phoneHref`). Show `contact.phoneDisplay` in the UI (via `phoneLabel` from `@utils/contact`).
- LocalBusiness only: `openingHours` (`'Mo-Fr 09:00-17:00'`) is expanded to `openingHoursSpecification` by `buildOpeningHoursSpecification`; `priceRange`.
- Optional: `founder`, `parentOrganization`, `legal.foundedYear`. `sameAs` = `siteData.social` (only verified profiles; omitted when empty).

## Builder catalog

| Builder                                 | Purpose                                       | Use on                                                                                                 |
| --------------------------------------- | --------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| `buildBreadcrumbSchema(items, pageUrl)` | BreadcrumbList                                | Every non-home page (pass `pageUrl` for stable `@id`)                                                  |
| `buildBlogPostingSchema({...})`         | BlogPosting                                   | Blog post (`author` = Person) / case study (no `author` = the organization)                            |
| `buildPersonSchema({...})`              | Person                                        | Author profile page                                                                                    |
| `buildProfilePageSchema({...})`         | ProfilePage (replaces WebPage)                | Author profile page, via `webPageOverride`                                                             |
| `buildContactPageSchema({...})`         | ContactPage (replaces WebPage)                | Contact page, via `webPageOverride`                                                                    |
| `buildAboutPageSchema({...})`           | AboutPage (replaces WebPage)                  | About page, via `webPageOverride`                                                                      |
| `buildFAQSchema(items, pageUrl?)`       | FAQPage                                       | Q&A pages. Optional: Google stopped showing FAQ results on May 7, 2026; the visible Q&A is what counts |
| `buildCollectionPageSchema({...})`      | CollectionPage + ItemList                     | Listing / archive pages                                                                                |
| `buildServiceSchema({...})`             | Service                                       | Service detail pages                                                                                   |
| `buildLocationSchema({...})`            | LocalBusiness (or a subtype)                  | Location detail pages; `parentOrganization` → `#organization`                                          |
| `buildProductSchema({...})`             | Product (with inline Offers)                  | Pricing pages — emit one Product per tier (use `slug`)                                                 |
| `buildJobPostingSchema({...})`          | JobPosting                                    | Job detail pages                                                                                       |
| `buildEventSchema({...})`               | Event                                         | Event pages                                                                                            |
| `withReviews({ item, reviews })`        | Reviews + average nested in a Product, Event… | Pages with real customer reviews of that item. Throws for any business                                 |
| `buildVideoObjectSchema({...})`         | VideoObject                                   | Pages that embed a video                                                                               |
| `buildPostalAddress(address)`           | PostalAddress                                 | When JobPosting / Event location ≠ `siteData.contact.address`                                          |
| `schemaIds.*`                           | `@id` helpers                                 | When referencing a node by `@id`                                                                       |
| `mergeSchemas(...)`                     | Wraps into `@graph`                           | Already called by BaseLayout; rarely needed directly                                                   |

### JobPosting

JobPosting needs `datePosted`, `hiringOrganization`, `jobLocation`, `title`, `description`; `employmentType` and `baseSalary` are recommended. Set `validThrough` when the job has an end date and leave it out when it has none (Google's own instruction). A plain date lasts until the day ends in Hawaii, so it covers every US state; for another closing time write it with its offset (`2026-07-15T17:00:00-05:00`).

A remote job also needs `applicantLocationRequirements` with at least one country: set `applicantCountries` in its frontmatter (the build fails without it). Name countries (`US`, `CA`), not regions like `EU`, and say in the visible text where applicants may live.

**Closed jobs have no page.** Read jobs only through `getOpenJobs(locale)` (`@utils/jobs`): a job past its `validThrough` day is not built, so it leaves the listing, the sitemap and hreflang at once and its URL answers 404. Google doesn't allow expired postings and asks to remove the page; a "closed" page would be a thin page to maintain. The site is static, so a job closes at the next build: rebuild when it ends, or on a schedule. Until then the `validThrough` in its JSON-LD tells Google.

### Review stars

Google shows no stars for ratings a business publishes about itself, embedded Google/Facebook review widgets included. `withReviews` and `check:seo` accept only the types in `src/utils/jsonld/reviewable-types.ts` (Product, Event, Course, Recipe…) and refuse everything else: Organization, every LocalBusiness subtype, a location page's own node, Service. Show testimonials as visible text, without schema.

## BaseLayout SEO props (full list)

`title` (req) · `rawTitle` (skip the `| Brand` suffix — homepage) · `description` (req) · `localeAlternates` · `heroPreload` (LCP image preload) · `canonicalUrl` · `canonicalPath` · `noindex` · `robots` · `ogImage` · `ogImageAlt` · `ogImageWidth` · `ogImageHeight` · `ogType` · `publishedTime` · `modifiedTime` · `articleAuthor` · `articleSection` · `articleTags` · `twitterCreator` · `webPageOverride` · `webPageDatePublished` · `webPageDateModified` · `webPageReviewedBy` · `webPageImage` · `hasBreadcrumb` · `webPageMainEntityId` · `extraSchemas`

Use these instead of duplicating logic on a page.

## Rules

- ✅ Pass `pageUrl` as 2nd arg to `buildBreadcrumbSchema(items, pageUrl)`. Set `hasBreadcrumb` on BaseLayout so WebPage gets `breadcrumb: {@id}` reference.
- ✅ For blog posts, use `buildBlogPostingSchema` — it wires `@id`, `publisher`, `mainEntityOfPage`, `isPartOf`, and the author as a Person tied to their profile page (`author: { name, role, profileUrl }`).
- ✅ For Contact/About/Author-profile pages, pass `webPageOverride={buildXxxPageSchema(...)}` to BaseLayout. This REPLACES the default WebPage (same `@id`) — does not duplicate.
- ✅ For paginated archives (`/blog/2/`, `/blog/category/foo/2/`, `/blog/tag/bar/2/`): keep self-canonical URLs, **append `(Page N)` to the title** when `page.currentPage > 1`, include the page number in breadcrumb `@id` URLs. Do NOT `noindex` paginated archives — they have unique content.
- ✅ `/search/` MUST stay `noindex` (Pagefind result pages are duplicate-content risk) and out of the sitemap (any `noindex` page is). **Do not `Disallow` it in robots.txt** — a crawler blocked by robots never sees the `noindex` and can still index the bare URL.
- ✅ New noindex HTML pages → `noindex` on BaseLayout; the sitemap drops them by itself. Only non-HTML endpoints (`/api/`) get `Disallow:` in `src/utils/robots.ts`.
- ✅ AI training is one setting: `siteData.aiTraining` (`'allow'` | `'disallow'`). `'disallow'` adds one robots.txt group with the shared `__usage_ai-training` signal plus each vendor's training token (GPTBot, ClaudeBot, Google-Extended, Applebot-Extended, Amazonbot, meta-externalagent). Search and assistant bots (OAI-SearchBot, ChatGPT-User, Claude-SearchBot, PerplexityBot, Applebot…) fall under `*` and are always allowed; never list them. Side effects of `'disallow'`: Google-Extended also covers grounding in the Gemini app, and Amazonbot and meta-externalagent feed some of those companies' products. Google Search and its AI features are not affected.
- ✅ Homepage: `rawTitle` with a full branded title. Other pages pass a bare `title` — Head appends `| Brand`; never add the brand yourself (it duplicates).
- ✅ Hero/LCP image: pass `heroPreload` (the optimized URL from `getImage()`, not the source asset).

## Deployments: `PUBLIC_SITE_URL` + `PUBLIC_SITE_INDEXABLE`

`siteData.url` and `siteData.indexable` come from `deployment` in `src/data/site-data.ts`:

- `PUBLIC_SITE_URL` overrides the canonical origin (canonicals, hreflang, sitemap, OG URLs) for preview/staging builds.
- `PUBLIC_SITE_INDEXABLE=false` forces `noindex, nofollow` on every page (outranks per-page props) and makes robots.txt `Disallow: /`. Unset = indexable for production builds only (`astro dev` is noindex).
- Always set both on preview/staging deployments.

## Optional sections (`siteData.features`)

A disabled section must vanish, not be hidden: its routes are never generated (`src/features/<flag>/pages/` + `template:feature-routes`), so there is nothing to `noindex`, exclude from the sitemap, or `Disallow`. Never ship a disabled section as noindex/redirect/404 stubs. Every link into a section goes through `isEnabled()` or a `feature`-tagged list; `check:seo` fails on links, hreflang or feed `<link>`s that point at a missing file.

## Sitemap

`src/integrations/sitemap.ts` completes each entry from the page's own HTML: `noindex` pages are left out, hreflang is copied from the head, and `lastmod` is the page's WebPage date (`dateModified`, else `datePublished`). Blog posts, case studies, jobs and legal pages have one, and so do services and locations with an `updatedDate`. A page without a date an editor set has no `lastmod`; never fill it with the build time, or Google learns to ignore the field. To give a page a date, pass `webPageDatePublished` / `webPageDateModified` to BaseLayout.

## Prefetch

`Head.astro` carries speculation rules: Chromium browsers fetch the page behind a link when the visitor points at it, so the click opens at once. Other browsers ignore them.

- It prefetches and never prerenders: scripts don't run on a page nobody opened, so analytics count nothing. It needs no JavaScript and the CSP allows it.
- Left out: `/api/`, any URL with a query string, files, and links with `download` or `rel="nofollow"`.
- Astro's own `prefetch` is off on purpose. It ships a script, and its fetched page is revalidated on the click because HTML is `must-revalidate`; its speculation-rules mode (`experimental.clientPrerender`) prerenders.

## `llms.txt`

Google's AI features don't use it, nor any special file or markup; it is a cheap map for other tools.

`src/pages/llms.txt.ts` is generated from `siteData`, `mainNavigation`/`footerNavigation` (descriptions from `og-pages.ts`), and the published, indexable blog posts, services and locations whose flag is on. Don't hand-write it; extend the generator.

## Output gate: `pnpm check:seo`

`scripts/check-seo-output.mjs` runs after `build` in `pnpm verify` and fails on: ≠1 `<h1>`, missing title/description/canonical/robots, non-self canonical, missing or mismatched OG/Twitter tags, OG image not in the build, hreflang or a feed `<link rel="alternate">` pointing at a missing file, a lone hreflang alternate, JSON-LD that doesn't parse or has an unresolved `@id` ref, missing Organization/WebSite/page node, `<img>` without `alt`, broken or slashless internal links, a `#fragment` without its `id`, an `id` used twice, hreflang to a noindex page, sitemap ↔ indexable-page drift, a robots `Disallow` hiding a noindex page, hreflang that is not a bare language code or not mutual, a sitemap `lastmod` that differs from the page's date (or is the build time, or the same day on more than half of the pages), a closed job, a rating or review of a business or any other type outside `reviewableTypes`, `llms.txt` links to missing or noindex pages. Google has no length limit for titles and descriptions, so long ones are only a warning.

## Content — what search and AI answers reward

Google's AI features run on normal search: no special files, schema, chunking or "AI wording". What counts is the content:

- Write from the business's own cases, prices, photos and numbers. A page any competitor could publish word for word is not worth publishing.
- Never mass-produce near-identical city or service pages. That is scaled content abuse. A location page needs its own address, team, photos or work done there; otherwise list the areas on one page.
- Put the key answer in visible text near the top. Accordions are for secondary questions: prices, areas served and hours don't belong in a closed one.
- Medical, legal and financial articles name an `author` and a qualified `reviewedBy` who really did the review.

## Anti-patterns — these all block the PR

| ❌ Anti-pattern                                                            | ✅ Correct                                                                                        |
| -------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| Hand-writing `<script type="application/ld+json">{...}</script>` on a page | Use builders from `@utils/jsonld` + `extraSchemas`                                                |
| Breadcrumb without `pageUrl` (2nd arg)                                     | Always `buildBreadcrumbSchema(items, pageUrl)` + `hasBreadcrumb` on layout                        |
| Manually adding Organization/WebSite/WebPage via `extraSchemas`            | They're already auto-injected                                                                     |
| `noindex` on paginated archives                                            | Self-canonical + `(Page N)` suffix — keep indexable                                               |
| `ogImage: '/foo.png'` without dimensions/alt                               | Set `ogImageWidth`/`ogImageHeight`/`ogImageAlt` — missing dims break social previews + Lighthouse |
| `aggregateRating`/`review` on a business or a Service                      | Testimonials as visible text; `withReviews` only for products and similar                         |
| Hardcoded author string in blog frontmatter                                | `author: jane-doe` (reference to `src/data/authors/jane-doe.mdx`)                                 |
| Making a search/filter page indexable                                      | `noindex={true}` (no robots `Disallow` — it hides the noindex)                                    |
| Brand legal name in Organization `name`                                    | `name: siteData.name`, `legalName: siteData.legal.company`                                        |
| `tel:` built from a display string                                         | E.164 `contact.phone` + `phoneHref()`; display `contact.phoneDisplay`                             |
| New pages with no `<h1>` or multiple `<h1>`s                               | Exactly one `<h1>` matching the page title intent                                                 |

## Checklist for every new page

1. Unique `title` and `description` that say what the page offers, the important words first. Google cuts long ones instead of penalizing them (`check:seo` warns above 70 and 170 characters, brand suffix included)
2. Breadcrumb via `buildBreadcrumbSchema(items, pageUrl)` → passed in `extraSchemas`, `hasBreadcrumb` set on BaseLayout
3. Page-type-specific schema attached (FAQ → FAQ builder, listing → CollectionPage, profile/contact/about → `webPageOverride`)
4. No hardcoded URLs — all from `siteData.url`
5. Exactly one `<h1>` matching the page intent
6. All internal hrefs end with `/`
7. `pnpm build && pnpm check:seo` passes. A new JSON-LD builder or page type: also validate one emitted page at https://validator.schema.org/
8. Spot-check `.cloudflare/output/v1/workers/default/assets/<route>/index.html` — the `@graph` should show `@id` cross-references resolving

See the `website-template` skill (`reference/jsonld.md`, `reference/seo-anti-patterns.md`) for worked examples per page type.
