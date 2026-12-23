# init-project file templates

Fill `{{…}}` from the wizard answers. Omit optional keys the user left blank rather than writing empty strings.

## `src/data/site-data.ts` — the `deployment` fallback and the `siteData` object

Edit values only. Keep every interface, `readBuildEnv` and the shape of `deployment` unchanged.

```ts
export const deployment = {
  siteUrl: (readBuildEnv('PUBLIC_SITE_URL') ?? '{{productionUrl}}').replace(/\/$/, ''),
  indexable: indexableFlag === undefined ? isProductionBuild : indexableFlag !== 'false',
} as const;

export const siteData: SiteData = {
  name: '{{siteName}}',
  // Only when the name is too long for the header and page titles:
  // shortName: '{{shortName}}',
  url: deployment.siteUrl,
  indexable: deployment.indexable,
  aiTraining: '{{allow|disallow}}',
  tagline: '{{tagline}}',
  description: '{{description}}',
  language: '{{defaultLocale}}', // e.g. 'en'
  author: '{{authorName}}',
  twitterHandle: '{{twitterHandleWithoutAt}}', // omit if none
  defaultOgImage: '/og/index.png',
  defaultOgImageAlt: '{{siteName}} — {{tagline}}',
  defaultOgImageWidth: 1200,
  defaultOgImageHeight: 630,
  themeColor: '{{themeColorHex}}',
  logo: {
    light: '/favicon.svg',
    dark: '/favicon.svg',
    mark: '/favicon.svg',
    // Without `header`, the site name is shown as text:
    // header: { src: '/logo.svg', srcInverse: '/logo-white.svg', width: 160, height: 40, includesName: true },
  },
  logoWidth: 512,
  logoHeight: 512,
  businessType: '{{businessType}}', // 'Organization' or a LocalBusiness subtype, e.g. 'Dentist'
  // LocalBusiness only:
  // openingHours: ['Mo-Fr 09:00-17:00'],
  // priceRange: '$$',
  // areaServed: [{ type: 'City', name: 'Miami, FL' }],
  organizationDescription: '{{organizationDescription}}',
  contact: {
    email: '{{email}}',
    phone: '{{phoneE164}}', // +15551234567
    phoneDisplay: '{{phoneDisplay}}', // +1 (555) 123-4567
    // whatsapp: '+15551234567', // or sms: '+15551234567'
    address: {
      // omit street/zip (or the whole address) for service-area businesses
      street: '{{street}}',
      city: '{{city}}',
      state: '{{state}}',
      zip: '{{zip}}',
      country: '{{countryIso2}}',
    },
  },
  social: [
    // only platforms the user gave
    { platform: 'LinkedIn', url: '{{linkedinUrl}}', label: 'Connect on LinkedIn' },
  ],
  legal: {
    company: '{{legalCompanyName}}',
    year: new Date().getFullYear(),
    country: '{{countryIso2}}',
    // optional: foundedYear, entityType, jurisdiction, registrationNumber, taxId
    dataController: { name: '{{legalCompanyName}}', email: '{{privacyEmail}}' },
  },
  primaryAction: { label: '{{book|quote|contact}}', href: '{{/contact/ or booking URL}}' },
  // secondaryAction: { label: 'demo', href: '/demo/' },
  header: { surface: '{{default|inverse}}', showPhone: true, showAction: true },
  footer: { surface: '{{default|inverse}}' },
  // actionBar: { actions: ['call', 'book', 'message'] },
  // Only if the user asked for a "Website by …" credit; otherwise leave it undefined.
  // credits: { name: '{{creditName}}', url: '{{creditUrl}}' },
  credits: undefined,
  // Keep both as they are; they read build variables.
  indexNowKey: readBuildEnv('INDEXNOW_KEY'),
  leadStorage: {
    enabled: readBuildEnv('PUBLIC_LEAD_STORAGE') === 'true',
    retentionDays: 365,
    // databaseId: '{{d1DatabaseId}}',
  },
  // The notes that explain the template; a client's site shows only its own content.
  explain: false,
  features: {
    blog: {{blog}},
    search: {{search}},
    pricing: {{pricing}},
    careers: {{careers}},
    caseStudies: {{caseStudies}},
    team: {{team}},
    changelog: {{changelog}},
    services: {{services}},
    locations: {{locations}},
  },
  i18n: {
    // one entry per non-default locale
    es: {
      tagline: '{{taglineEs}}',
      description: '{{descriptionEs}}',
      defaultOgImageAlt: '{{siteName}} — {{taglineEs}}',
      organizationDescription: '{{organizationDescriptionEs}}',
    },
  },
};
```

## `src/data/fonts.ts`

```ts
export const brandFonts = [
  {
    name: '{{font}}', // Google Fonts family name, e.g. 'Atkinson Hyperlegible Next'
    cssVariable: '--font-body',
    weights: ['200 800'], // the family's range; one without a variable file takes [300, 400, 600, 700]
    styles: ['normal'],
    fallbacks: ['ui-sans-serif', 'system-ui', 'sans-serif'],
    preload: true,
  },
] as const satisfies readonly BrandFont[];
```

A second font for headlines: add an entry with `cssVariable: '--font-display'`, `weights: [600]` and `preload: false`, and set `--font-heading: var(--font-display), ui-serif, Georgia, serif;` in `src/styles/global.css` (a sans keeps the sans fallbacks). A wide font also needs `--headline-scale: 0.8` there.

## `src/data/blog/welcome.mdx` (blog enabled)

<!-- prettier-ignore -->
```mdx
---
title: Welcome to {{siteName}}
description: {{one-sentence launch description}}
pubDate: {{today YYYY-MM-DD}}
author: {{author-slug}}
category: News
tags:
  - Announcement
---

{{Two or three short paragraphs about the brand, based on the description and tagline.}}
```

For each non-default locale, add `welcome-<locale>.mdx` with `locale: <locale>`, `translationOf: welcome` and an optional localized `slug`.

## `src/data/authors/{{author-slug}}.mdx` (blog enabled)

<!-- prettier-ignore -->
```mdx
---
name: {{authorName}}
bio: {{one-sentence bio}}
role: {{authorRole}}
social:
  linkedin: {{linkedinUrl}}
---
```

`avatar` is optional; omit it rather than pointing at a placeholder service. Only include the social keys the user gave (full URLs).
