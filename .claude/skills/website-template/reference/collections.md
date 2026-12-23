# Content collections

All collections are defined in `src/content.config.ts` with the Content Layer `glob` loader. Data lives in `src/data/<dir>/` (alias `@content/*`).

## Add a collection

```ts
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { defineCollection, reference } from 'astro:content';

const events = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: 'src/data/events', generateId: fileId }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    host: reference('team').optional(),
    draft: z.boolean().default(false),
    ...slugField,
    ...localeFields,
    translationOf: reference('events').optional(),
  }),
});

export const collections = { authors, blog, /* … */ events };
```

- Always pass `generateId: fileId` (defined at the top of the file) so translations sharing a `slug` don't overwrite each other.
- Spread `localeFields` (+ `translationOf`) for translatable content and `slugField` when entries get detail pages.
- If it gets detail pages, add its base path to `collectionBasePaths` in `src/utils/i18n.ts` so `entryPath()` and `getEntryLocaleAlternates()` work, and read it with `getCollectionForLocale(name, locale, filter?)`.
- Routes for an optional section go in `src/features/<flag>/pages/` ([feature-flags.md](feature-flags.md), [routes.md](routes.md)).

## Shipped marketing collections

| Collection     | Path                     | Required frontmatter                                                                                               | Rendered by                                                                           |
| -------------- | ------------------------ | ------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------- |
| `testimonials` | `src/data/testimonials/` | `quote`, `name`                                                                                                    | A case study that references one; the homepage when `featured`                        |
| `caseStudies`  | `src/data/case-studies/` | `title`, `description`, `client`, `pubDate`                                                                        | `/case-studies/` + `/case-studies/<slug>/` (BlogPosting JSON-LD) — `caseStudies` flag |
| `team`         | `src/data/team/`         | `name`, `role`, `bio` (`authorRef` links a blog author)                                                            | `/team/` — `team` flag                                                                |
| `services`     | `src/data/services/`     | `name`, `description`                                                                                              | `/services/` + `/services/<slug>/` (Service JSON-LD) — `services` flag                |
| `locations`    | `src/data/locations/`    | `name`, `description`, `address`                                                                                   | `/locations/` + `/locations/<slug>/` (LocalBusiness JSON-LD) — `locations` flag       |
| `jobs`         | `src/data/jobs/`         | `title`, `location`, `employmentType`, `description`, `datePosted`, one of `applyUrl` / `applyEmail`               | `/careers/` + `/careers/<slug>/` (JobPosting JSON-LD) — `careers` flag                |
| `changelog`    | `src/data/changelog/`    | `version` (optional), `date`, `type` (`added`, `changed`, `fixed`, `removed`, `deprecated`, `security`), `summary` | `/changelog/` — `changelog` flag                                                      |

`image` and `avatar` take a path into `public/` (`/images/services/bench.jpg`), which is served as is: resize and compress the photo first, about 1600px wide.

Service hints:

- `summary` is for cards, `description` for the page and search results. `price` (`amount`, `currency`, `unit`) shows the price and adds an Offer; `priceRange` is free text ("From $5,000") for the page only, used when there is no `price`. `icon` is an Iconify name.
- `cta` replaces the site's `primaryAction` on that page. Write `/contact/` without a locale prefix.
- `order` sorts lists; `featured` picks the homepage ones; `draft` hides the entry everywhere.
- `updatedDate` (locations too): the day the content last really changed. It becomes `dateModified` and the sitemap `lastmod`; without it the page has no `lastmod`.

Location hints: see [local-business.md](local-business.md#several-locations). `services` takes entry ids in either language; each page links to the version in its own.

Job hints:

- Jobs: set `validThrough` when the job has an end date, leave it out otherwise. A plain date lasts until the day ends in Hawaii (UTC-10); for another closing time write it with its offset, `2026-07-15T17:00:00-05:00`. After it, the next build drops the job from the listing and stops building its page. Read jobs with `getOpenJobs(locale)`, never `getCollection('jobs')`.
- `employmentType`: `FULL_TIME`, `PART_TIME`, `CONTRACTOR`, `TEMPORARY`, `INTERN`, `VOLUNTEER`, `PER_DIEM`, `OTHER`. `salary.unit`: `HOUR | DAY | WEEK | MONTH | YEAR` (default `YEAR`).
- `remote: true` adds `jobLocationType: TELECOMMUTE` and needs `applicantCountries` (e.g. `[US]`): Google requires at least one country, so the build fails without it. The location is `siteData.contact.address` (falls back to the legal country).
- The detail page throws at build if neither `applyUrl` nor `applyEmail` is set.

Verify with `pnpm build` (Zod validates every entry).
