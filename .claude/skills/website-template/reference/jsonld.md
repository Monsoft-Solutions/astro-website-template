# Structured data (JSON-LD)

The template emits one `@id`-referenced `@graph` per page. Always use the builders exported from `@utils/jsonld` (`src/utils/jsonld/`); a hook blocks hand-written `<script type="application/ld+json">`. Rule `seo.md` holds the enforcement summary.

## Auto-injected by `BaseLayout` (never add these yourself)

1. **Organization**, or the LocalBusiness subtype from `siteData.businessType` — `buildBusinessSchema(site)`.
2. **WebSite** — `publisher` → Organization. No `SearchAction` (Google retired the sitelinks search box).
3. **WebPage** — `isPartOf` → WebSite, `about` → Organization, `inLanguage`; `breadcrumb` → `{pageUrl}#breadcrumb` when `hasBreadcrumb`. Replaced (same `@id`) by `webPageOverride`.

All three use the locale-resolved site (`resolveSiteForLocale`). Pass the same `localized` site to every builder that takes `site`.

## Builders

Every builder that takes `site` expects a `SiteData` (use `resolveSiteForLocale(locale)`), not separate `siteUrl`/`language` args.

| Builder                                                                                                                                                                                    | Emits                                                           | Use on                                                           |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------- | ---------------------------------------------------------------- |
| `buildBreadcrumbSchema(items: { name, url }[], pageUrl)`                                                                                                                                   | BreadcrumbList                                                  | Every non-home page (+ `hasBreadcrumb`)                          |
| `buildBlogPostingSchema({ title, description, url, site, datePublished, dateModified?, author?: { name, role?, profileUrl? }, image?, articleSection?, wordCount? })`                      | BlogPosting; without `author` it credits the Organization       | Blog post, case-study detail                                     |
| `buildPersonSchema({ author, site, profileUrl, avatarUrl? })`                                                                                                                              | Person                                                          | Author profile                                                   |
| `buildProfilePageSchema({ title, description, url, site, personId })`                                                                                                                      | ProfilePage (via `webPageOverride`)                             | Author profile                                                   |
| `buildContactPageSchema({ title, description, url, site })`                                                                                                                                | ContactPage + ContactPoint mainEntity                           | Contact (via `webPageOverride`)                                  |
| `buildAboutPageSchema({ title, description, url, site })`                                                                                                                                  | AboutPage, mainEntity → Organization                            | About (via `webPageOverride`)                                    |
| `buildFAQSchema(items: { question, answer }[], pageUrl?)`                                                                                                                                  | FAQPage                                                         | Pages with visible Q&A (no Google FAQ results since May 7, 2026) |
| `buildCollectionPageSchema({ title, description, url, site, items: { name, url }[] })`                                                                                                     | CollectionPage + ItemList                                       | Listings / archives                                              |
| `buildServiceSchema({ name, description, url, site, image?, serviceType?, areaServed?, offer? })`                                                                                          | Service, provider → Organization                                | Service pages                                                    |
| `buildLocationSchema({ name, description, url, site, address, phone?, email?, openingHours?, geo?, mapUrl?, image?, type?, services? })`                                                   | LocalBusiness (or a subtype), parentOrganization → Organization | Location pages                                                   |
| `buildProductSchema({ name, description, url, site, slug?, image?, sku?, offers })`                                                                                                        | Product + Offer(s)                                              | Pricing: one per tier, unique `slug`                             |
| `buildJobPostingSchema({ title, description, url, site, datePosted, validThrough?, employmentType, location, remote?, applicantLocationCountries?, baseSalary?, applyUrl?, applyEmail? })` | JobPosting                                                      | Job detail                                                       |
| `buildEventSchema({ name, description, url, site, startDate, endDate?, location?, virtualLocationUrl?, offer?, … })`                                                                       | Event                                                           | Event pages                                                      |
| `withReviews({ item, reviews: { quote, name, ratingValue? }[] })`                                                                                                                          | `item` with nested `review` + `aggregateRating`                 | A Product/Event node customers reviewed. Throws for any business |
| `buildVideoObjectSchema({ name, description, thumbnailUrl, uploadDate, pageUrl, slug, contentUrl? / embedUrl? })`                                                                          | VideoObject                                                     | One call per embedded video                                      |
| `buildPostalAddress(address)`                                                                                                                                                              | PostalAddress                                                   | Event/Job locations ≠ `siteData.contact.address`                 |
| `schemaIds.*`, `ref(id)`                                                                                                                                                                   | `@id` strings / `{ '@id' }`                                     | Cross-referencing nodes                                          |
| `mergeSchemas(...)`                                                                                                                                                                        | `@graph`                                                        | Called by BaseLayout; rarely needed                              |

`offer` / `offers` take `{ price, priceCurrency, unit?, … }`. Pass `unit` (`'month'`, `'hour'`) for a recurring price, or it reads as a one-time price.

## BaseLayout props

SEO props (`SEOProps` in `src/utils/seo.ts`): `title` (req, bare — Head appends `| Brand`), `description` (req), `rawTitle` (homepage only), `localeAlternates`, `heroPreload`, `canonicalUrl`, `canonicalPath`, `noindex`, `robots`, `ogImage`, `ogImageAlt`, `ogImageWidth`, `ogImageHeight`, `ogType`, `publishedTime`, `modifiedTime`, `articleAuthor`, `articleSection`, `articleTags`, `twitterCreator`.

Schema props: `extraSchemas`, `webPageOverride`, `hasBreadcrumb`, `webPageMainEntityId`, `webPageDatePublished`, `webPageDateModified`, `webPageReviewedBy`, `webPageImage`. Layout: `fullBleed`.

## Patterns (inside a page body, with `localized = resolveSiteForLocale(locale)`)

```ts
const breadcrumb = buildBreadcrumbSchema(items, pageUrl);
const faq = buildFAQSchema(faqItems, pageUrl);
// <BaseLayout hasBreadcrumb extraSchemas={[breadcrumb, faq]}>

const collection = buildCollectionPageSchema({
  title,
  description,
  url: pageUrl,
  site: localized,
  items,
});
// <BaseLayout hasBreadcrumb extraSchemas={[breadcrumb, collection]}>

const contactPage = buildContactPageSchema({ title, description, url: pageUrl, site: localized });
// <BaseLayout webPageOverride={contactPage} hasBreadcrumb extraSchemas={[breadcrumb]}>

// Only tiers with an `amount`: a price on request has no Offer, and '0' would mean free.
const products = pricedTiers.map((tier) =>
  buildProductSchema({
    name: `${siteData.name} ${tier.name}`,
    description: tier.description,
    url: pageUrl,
    site: localized,
    slug: tier.slug,
    offers: {
      price: tier.amount,
      priceCurrency: tier.currency,
      availability: 'https://schema.org/InStock',
      url: ctaUrl,
    },
  }),
);
```

Working references: `PricingPageBody.astro` (Product + FAQ), `careers/CareerDetailPage.astro` (JobPosting), `case-studies/CaseStudyDetailPage.astro` (BlogPosting as Article), `blog/BlogPostPage.astro` (BlogPosting + author `@id`), `blog/BlogAuthorPage.astro` (Person + ProfilePage), `blog/BlogIndexPage.astro` (CollectionPage). Blog posts are fully wired: add frontmatter, don't re-implement.

JobPosting needs `datePosted`, `hiringOrganization`, `jobLocation`, `title`, `description` for the rich result. Add `validThrough` only when the job has an end date. A remote job also needs `applicantLocationRequirements` with at least one country, from `applicantCountries` in its frontmatter. Closed jobs are not built (`getOpenJobs` in `@utils/jobs`).

Reviews of a product customers really left, nested in its node:

```ts
const product = buildProductSchema({ name, description, url: pageUrl, site: localized, offers });
const rated = withReviews({ item: product, reviews });
// <BaseLayout extraSchemas={[breadcrumb, rated]}>
```

No business can be rated, whatever its type: Google's policy excludes reviews a business publishes about itself. `withReviews` throws and `check:seo` fails for every type outside `src/utils/jsonld/reviewable-types.ts`. If Google supports a subtype that is missing there, add it.

FAQPage costs nothing next to a visible FAQ and other consumers may read it, but Google stopped showing FAQ results on May 7, 2026. Don't add questions for the schema's sake.

## Verify

`pnpm build && pnpm check:seo` (fails on unresolved `@id` refs, missing Organization/WebSite/page node, page `url` ≠ canonical), then `grep -o '<script type="application/ld+json">.*</script>' .cloudflare/output/v1/workers/default/assets/<route>/index.html` and run one page through https://validator.schema.org/ for any new builder.
