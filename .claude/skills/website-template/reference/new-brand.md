# Set up a new brand (manual checklist)

The `init-project` skill runs this as an interactive wizard. Use this list for manual setup or to audit a half-configured site. `siteData` is the only place brand data lives (rule `dry.md`).

1. **`src/data/site-data.ts`**
   - **URL:** replace `placeholders.url` in `deployment.siteUrl` with the production origin (no trailing slash). `siteData.url`, `astro.config.mjs` `site:`, canonicals, sitemap and `security.allowedDomains` all derive from it. Never edit `site:` in `astro.config.mjs`. Preview builds override it with `PUBLIC_SITE_URL` (see [deploy-cloudflare.md](deploy-cloudflare.md)).
   - **AI training:** `aiTraining` (`'allow'` by default). `'disallow'` asks AI vendors not to train on the content; search and AI answers keep working (rule `seo.md`).
   - **Core:** `name` (and `shortName` for the header and page titles when it is long), `tagline`, `description`, `author`, `language` (`en`), `twitterHandle` (no `@`).
   - **Images:** `defaultOgImage` (`/og/index.png`, generated) + `defaultOgImageAlt/Width/Height`; `logo.{light,dark,mark}`, `logo.header` (the picture shown in the header and footer, with its size; without it the name is shown as text), `logoWidth/Height` (512 recommended for the Organization rich result); `themeColor`.
   - **Business:** `businessType` (`'Organization'` or a LocalBusiness subtype, see [local-business.md](local-business.md)), `organizationDescription`, optional `founder`, `parentOrganization`, `openingHours`, `priceRange`, `areaServed`.
   - **Contact** (every field optional; empty ones are omitted from UI and JSON-LD): `email`, `phone` in **E.164** (`+15551234567`, drives `tel:` + `telephone` + the header phone), `phoneDisplay` (`+1 (555) 123-4567`), `address` (omit `street`/`zip` or the whole object for service-area businesses).
   - **Header, footer, actions:** `header.{surface, showPhone, showAction}`, `footer.surface` (`'default'` light, `'inverse'` dark); `primaryAction: { label: 'book' | 'quote' | 'start' | 'demo' | 'contact', href }` is the header button (labels in the catalog under `actions`, short ones for the bar under `actionBar`; `href` can be a booking tool's URL). `secondaryAction` (same shape) is the second button of the home hero and the pricing page's closing button, such as a demo page; left out, they lead to the prices and the contact page. `actionBar: { actions: ['call', 'book', 'message'], chatLauncher }` adds a bar at the bottom of phone screens, off when left out; `message` opens `contact.whatsapp`, else `contact.sms`, else the contact page.
   - **Social:** `social[]` (`{ platform, url, label }`, becomes `sameAs`). Only verified profiles.
   - **Legal:** `legal.company` (becomes `legalName`), `year`, `country`, optional `foundedYear`, `entityType`, `jurisdiction`, `registrationNumber`, `taxId`, `dataController`.
   - **Credits:** `credits` is `undefined` (no footer credit). To show "Website by …", set `{ name, url }` of whoever built the site; `creditHref()` adds the UTM params.
   - **Explain:** `explain: false`. The notes on the pages are for the template only ([explain.md](explain.md)).
   - **Features:** `features` flags, see [feature-flags.md](feature-flags.md).
   - **Locales:** `i18n.<locale>` overlay for `tagline`, `description`, `defaultOgImageAlt`, `organizationDescription`.
2. **Locales:** `src/i18n/config.ts` (`locales`, `defaultLocale`, `localeSettings`). Set each `bcp47` to the region of the audience (`en-GB` for a British one): it decides `og:locale` and how dates, numbers and prices are written. Dropping or adding a locale: [i18n-add-locale.md](i18n-add-locale.md).
3. **Theme + fonts:** colors, corners, spacing and type tokens in `src/styles/global.css`, families in `src/data/fonts.ts` ([theming.md](theming.md)).
4. **Copy:** page text lives in the UI catalogs `src/i18n/en.ts` (source of truth) and `src/i18n/<locale>.ts` under `pages.*`, `nav.*`, `footer.*`. Page structure lives in `src/components/pages/*PageBody.astro`.
5. **Navigation:** `src/data/navigation.ts` (`mainNavigation`, with dropdown groups, and `footerSections`). Labels are catalog keys; section links carry `feature`.
6. **Legal + FAQ:** `src/data/legal-content.ts` (review with counsel) and `src/data/faqs.ts`.
7. **Content:** sample entries in `src/data/{blog,authors,testimonials,case-studies,team,services,locations,jobs,changelog}/`. Only sections whose flag is on are rendered. Sample locations name sample services: when you replace the services, delete the locations or their `services:` lists too, even with `locations` off, or the build fails. Shipped entries, FAQ items and pricing carry `sample: true`, which `pnpm check:launch` reports; template values are listed in `src/data/placeholders.ts` (drop its import from `site-data.ts` once nothing uses it).
8. **Assets:** `public/favicon.svg`, `public/apple-touch-icon.png` (180×180). Social images are generated per page under `/og/`.
9. **`package.json` `name`** and **`cloudflare.config.ts` `worker.name`** (lowercase, dashes; becomes `<name>.<account>.workers.dev`).
10. **Env:** copy `.dev.vars.example` → `.dev.vars` (server secrets) and `.env.example` → `.env` (`PUBLIC_*`). Production secrets: see `deploy-cloudflare.md`.
11. **Verify:** `pnpm verify`, then spot-check `.cloudflare/output/v1/workers/default/assets/index.html` (title, canonical, `@graph`).
12. **Launch:** follow [launch-checklist.md](launch-checklist.md).
