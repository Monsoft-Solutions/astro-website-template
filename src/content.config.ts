import { openingHoursPattern } from '@utils/jsonld/organization';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { defineCollection, reference } from 'astro:content';

/**
 * Optional `locale` field accepted on every translatable collection. When
 * omitted, the entry is treated as the default locale (`siteData.language`).
 * The `translationOf` field links a translation to its source entry; either
 * direction works (linking the en source from the es entry, or linking the
 * es entry from the en source). The hreflang resolver in `@utils/i18n`
 * walks the graph in both directions.
 */
const localeFields = {
  locale: z.string().optional(),
};

/** Marks the shipped example entries. `pnpm check:launch` fails while one is published. */
const sampleField = {
  sample: z.boolean().optional(),
};

/**
 * Optional public URL slug for collections with detail pages. Read it via
 * `entrySlug(entry)` from `@utils/i18n` (falls back to the filename id).
 */
const slugField = {
  slug: z
    .string()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use lowercase kebab-case')
    .optional(),
};

/**
 * Day the content last really changed, for pages that show no date of their own. Emitted as
 * `dateModified` and the sitemap `lastmod`; leave it out rather than guess.
 */
const updatedDateField = {
  updatedDate: z.coerce.date().optional(),
};

/**
 * Entry id = file path without extension. The default glob id would promote a
 * frontmatter `slug` to the id, so `post.mdx` and `post-es.mdx` sharing a slug
 * silently overwrite each other. Name translations `<name>-<locale>.mdx`, not
 * `<name>.<locale>.mdx`.
 */
function fileId({ entry }: { entry: string }): string {
  return entry.replace(/\.mdx?$/, '');
}

const authors = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: 'src/data/authors', generateId: fileId }),
  schema: z.object({
    name: z.string(),
    avatar: z.string().optional(),
    bio: z.string(),
    role: z.string().optional(),
    social: z
      .object({
        twitter: z.string().optional(),
        github: z.string().optional(),
        linkedin: z.string().optional(),
        website: z.string().optional(),
      })
      .optional(),
    ...sampleField,
    ...localeFields,
    translationOf: reference('authors').optional(),
  }),
});

const blog = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: 'src/data/blog', generateId: fileId }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    pubDate: z.coerce.date(),
    /** Set only when the content really changed. Shown on the page and used as the sitemap `lastmod`. */
    updatedDate: z.coerce.date().optional(),
    author: reference('authors'),
    /**
     * Qualified person who checked the content, for medical, legal or financial topics.
     * Name someone only if they really did the review; their `role` is shown as the credential.
     */
    reviewedBy: reference('authors').optional(),
    category: z.string(),
    tags: z.array(z.string()),
    image: z.string().optional(),
    draft: z.boolean().default(false),
    /**
     * Fully-qualified canonical URL for cross-posted content (e.g. original on another site).
     * When set, the post's canonical tag points here instead of the local URL.
     */
    canonicalUrl: z.url().optional(),
    /** Hide the post from search engines (still rendered publicly). */
    noindex: z.boolean().optional(),
    /** Social image. Defaults to the card generated for the post, not to `image`. */
    ogImage: z.string().optional(),
    /** Alt text for the OG image. */
    ogImageAlt: z.string().optional(),
    ...slugField,
    ...sampleField,
    ...localeFields,
    translationOf: reference('blog').optional(),
  }),
});

const testimonials = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: 'src/data/testimonials', generateId: fileId }),
  schema: z.object({
    quote: z.string(),
    name: z.string(),
    role: z.string().optional(),
    company: z.string().optional(),
    avatar: z.string().optional(),
    companyUrl: z.url().optional(),
    companyLogo: z.string().optional(),
    /** 1–5. Drives the rating on the Review JSON-LD when set. */
    ratingValue: z.number().int().min(1).max(5).optional(),
    /** Surface this testimonial in featured slots (homepage, related sections). */
    featured: z.boolean().default(false),
    pubDate: z.coerce.date().optional(),
    ...sampleField,
    ...localeFields,
    translationOf: reference('testimonials').optional(),
  }),
});

const caseStudies = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: 'src/data/case-studies', generateId: fileId }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    client: z.string(),
    industry: z.string().optional(),
    /** Service categories used for this engagement (free-form labels). */
    services: z.array(z.string()).default([]),
    /** The job in three short texts. The newest study that has them is told on the homepage. */
    story: z.object({ before: z.string(), work: z.string(), after: z.string() }).optional(),
    image: z.string().optional(),
    imageAlt: z.string().optional(),
    /** Social image. Defaults to `siteData.defaultOgImage`, not to `image`. */
    ogImage: z.string().optional(),
    ogImageAlt: z.string().optional(),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    /** Headline metrics displayed at the top of the detail page. */
    results: z
      .array(
        z.object({
          metric: z.string(),
          value: z.string(),
          label: z.string().optional(),
        }),
      )
      .default([]),
    /** Optional reference to a `testimonials` entry — rendered inline on the detail page. */
    testimonial: reference('testimonials').optional(),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
    noindex: z.boolean().optional(),
    ...slugField,
    ...sampleField,
    ...localeFields,
    translationOf: reference('caseStudies').optional(),
  }),
});

const team = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: 'src/data/team', generateId: fileId }),
  schema: z.object({
    name: z.string(),
    role: z.string(),
    bio: z.string(),
    avatar: z.string().optional(),
    email: z.email().optional(),
    social: z
      .object({
        twitter: z.string().optional(),
        github: z.string().optional(),
        linkedin: z.string().optional(),
        website: z.string().optional(),
      })
      .optional(),
    /** Display order on the team listing (lower numbers first). */
    order: z.number().optional(),
    /** Show on the homepage too. */
    featured: z.boolean().default(false),
    /**
     * When set, the team card links to this person's blog author profile at
     * `/blog/author/<id>/` — useful for team members who also write posts.
     */
    authorRef: reference('authors').optional(),
    pubDate: z.coerce.date().optional(),
    ...sampleField,
    ...localeFields,
    translationOf: reference('team').optional(),
  }),
});

const services = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: 'src/data/services', generateId: fileId }),
  schema: z.object({
    name: z.string(),
    ...slugField,
    description: z.string(),
    summary: z.string().optional(),
    image: z.string().optional(),
    price: z
      .object({
        amount: z.number(),
        currency: z.string().default('USD'),
        /** e.g. 'project', 'hour', 'month'. */
        unit: z.string().optional(),
        /** The amount is where prices start: shown as "From …", emitted as a minimum price. */
        from: z.boolean().optional(),
      })
      .optional(),
    /** Free-text price for the page (e.g. 'From $5,000') when there is no exact `price`. */
    priceRange: z.string().optional(),
    /** Geographic regions served (e.g. ['US', 'EU']). */
    areaServed: z.array(z.string()).optional(),
    /** schema.org Service.serviceType (e.g. 'Consulting'). */
    serviceType: z.string().optional(),
    features: z.array(z.string()).default([]),
    cta: z
      .object({
        href: z.string(),
        label: z.string(),
      })
      .optional(),
    featured: z.boolean().default(false),
    order: z.number().optional(),
    ...updatedDateField,
    draft: z.boolean().default(false),
    ...sampleField,
    ...localeFields,
    translationOf: reference('services').optional(),
  }),
});

/** A branch that customers can visit, never just a city the business serves. */
const locations = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: 'src/data/locations', generateId: fileId }),
  schema: z.object({
    name: z.string(),
    ...slugField,
    description: z.string(),
    address: z.object({
      street: z.string(),
      city: z.string(),
      state: z.string().optional(),
      zip: z.string().optional(),
      /** ISO 3166-1 alpha-2. */
      country: z.string().length(2),
    }),
    /** E.164, e.g. `+15551234567`. */
    phone: z
      .string()
      .regex(/^\+[1-9]\d{6,14}$/, 'Use E.164, e.g. +15551234567')
      .optional(),
    phoneDisplay: z.string().optional(),
    email: z.email().optional(),
    /** Same format as `siteData.openingHours`: `Mo-Fr 09:00-17:00`. Days left out are closed. */
    openingHours: z
      .array(
        z
          .string()
          .regex(openingHoursPattern, 'Use e.g. Mo-Fr 09:00-17:00 or Sa,Su 10:00-14:00 (24 h)'),
      )
      .default([]),
    geo: z.object({ latitude: z.number(), longitude: z.number() }).optional(),
    /** Link of the business profile on a map. Defaults to a Google Maps search for the address. */
    mapUrl: z.url().optional(),
    image: z.string().optional(),
    /** schema.org type when it differs from `siteData.businessType`. */
    businessType: z.string().optional(),
    /** Services offered here. Either language's entry works; the page picks its own. */
    services: z.array(reference('services')).default([]),
    order: z.number().optional(),
    ...updatedDateField,
    draft: z.boolean().default(false),
    ...sampleField,
    ...localeFields,
    translationOf: reference('locations').optional(),
  }),
});

const employmentTypes = [
  'FULL_TIME',
  'PART_TIME',
  'CONTRACTOR',
  'TEMPORARY',
  'INTERN',
  'VOLUNTEER',
  'PER_DIEM',
  'OTHER',
] as const;

const salaryUnits = ['HOUR', 'DAY', 'WEEK', 'MONTH', 'YEAR'] as const;

const jobs = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: 'src/data/jobs', generateId: fileId }),
  schema: z
    .object({
      title: z.string(),
      department: z.string().optional(),
      /** Free-text location string (e.g. 'Remote — US/EU', 'Madrid, Spain'). */
      location: z.string(),
      /**
       * Where this job is done, when it is not `siteData.contact.address`. A fully remote
       * job leaves it out.
       */
      address: z
        .object({
          street: z.string().optional(),
          city: z.string(),
          state: z.string().optional(),
          zip: z.string().optional(),
          /** ISO 3166-1 alpha-2. */
          country: z.string().length(2),
        })
        .optional(),
      remote: z.boolean().default(false),
      /** Countries a remote employee may live in (e.g. ['US']). Google requires one or more. */
      applicantCountries: z.array(z.string()).default([]),
      employmentType: z.enum(employmentTypes),
      salary: z
        .object({
          min: z.number(),
          max: z.number().optional(),
          currency: z.string().default('USD'),
          unit: z.enum(salaryUnits).default('YEAR'),
        })
        .optional(),
      description: z.string(),
      responsibilities: z.array(z.string()).default([]),
      qualifications: z.array(z.string()).default([]),
      applyUrl: z.url().optional(),
      applyEmail: z.email().optional(),
      datePosted: z.coerce.date(),
      /**
       * Last day the job is open. Leave out when there is no fixed end date. After it, the
       * next build drops the job from the listing and stops building its page. A plain date
       * lasts until the day ends in Hawaii; for another moment give a time with its offset.
       */
      validThrough: z.coerce.date().optional(),
      draft: z.boolean().default(false),
      ...slugField,
      ...sampleField,
      ...localeFields,
      translationOf: reference('jobs').optional(),
    })
    .refine(({ remote, applicantCountries }) => !remote || applicantCountries.length > 0, {
      path: ['applicantCountries'],
      error: 'A remote job needs at least one country, e.g. [US]',
    }),
});

const changelogTypes = ['added', 'changed', 'fixed', 'removed', 'deprecated', 'security'] as const;

const changelog = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: 'src/data/changelog', generateId: fileId }),
  schema: z.object({
    /** For software, such as '1.2.0'. Shown beside the date and used in links. */
    version: z.string().optional(),
    date: z.coerce.date(),
    type: z.enum(changelogTypes),
    summary: z.string(),
    breaking: z.boolean().default(false),
    ...sampleField,
    ...localeFields,
    translationOf: reference('changelog').optional(),
  }),
});

export const collections = {
  authors,
  blog,
  testimonials,
  caseStudies,
  team,
  services,
  locations,
  jobs,
  changelog,
};
