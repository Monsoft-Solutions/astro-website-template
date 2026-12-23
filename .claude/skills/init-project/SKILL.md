---
name: init-project
description: Interactive wizard to initialize, set up, customize, or rebrand this Astro + Cloudflare Workers template for a new website — from scratch (brand Q&A in 6 batches) or by cloning an existing site (scrape, confirm, adjust). Covers siteData (contact, E.164 phone, address/service area, businessType, credits, optional-section feature flags), locales, fonts, theme hues, navigation, page copy, legal, sample content, cloudflare.config.ts, secrets and PUBLIC_SITE_URL/PUBLIC_SITE_INDEXABLE, and finishes with pnpm verify.
---

# Init Project

An **action skill**: ask the user in batches with `AskUserQuestion`, then edit files to turn the template into a branded site. Conventions come from `.claude/rules/` (auto-loaded) and the `website-template` skill; file templates for this wizard are in [reference/templates.md](reference/templates.md).

Ground rules:

- `src/data/site-data.ts` is the single source of brand data (rule `dry.md`). Never copy brand strings elsewhere.
- Sections are **flags, not deletions**: unwanted sections become `false` in `siteData.features`. Never delete files under `src/features/`, nav entries or pages to remove a section.
- Copy goes in the UI catalogs (`src/i18n/en.ts` + one file per locale), not in `.astro` files.
- Never read or write `.dev.vars` or `.env` (denied in settings): tell the user what to put there.

## Design

Before Batch 4 and before writing any markup, read `reference/design.md` in the `website-template` skill. Plain output is the default: aim for a polished, brand-specific result and avoid the patterns listed there.

## Step 0 — Mode

Ask: "How would you like to initialize this project?" → **Fresh brand** (answer 6 batches) or **Clone from URL** (scrape an existing site, then confirm).

## Step 1 — Clone mode (skip for fresh brand)

1. Ask for the site URL.
2. `WebFetch` in parallel: home (`/`), about (`/about/` or `/about-us/`), contact (`/contact/`). Extract name, title/meta description, hero tagline, nav structure, social links, Organization/LocalBusiness JSON-LD (type, phone, address, hours), email/phone/address, brand color hints, font families.
3. Present the extracted values grouped by the batches below, ask the user to confirm or correct each, and ask for anything missing. Always ask Batches 5 and 6.
4. Map brand colors to the nearest OKLCH hue (table in Batch 4).

## Step 2 — Batches

Ask each batch in one `AskUserQuestion` call (max 4 questions per call; free-text answers go through "Other"). Defaults in parentheses.

**Batch 1 — Brand.** Site name (and a short one for the header and page titles if it is long) · production URL (`https://…`, no trailing slash) · tagline · one-to-two-sentence description · author/founder name · may AI vendors train on the content (default yes)?

**Batch 2 — Business & contact.**

- `businessType`: `Organization` (no public location) or a LocalBusiness subtype (`ProfessionalService`, `HomeAndConstructionBusiness`, `Dentist`, `MedicalBusiness`, `LegalService`, `FinancialService`, `InsuranceAgency`, `RealEstateAgent`, `HealthAndBeautyBusiness`, `FoodEstablishment`, `Store`, `AutomotiveBusiness`, or any schema.org subtype). LocalBusiness: also opening hours (`Mo-Fr 09:00-17:00`) and price range.
- Email · phone: store **E.164** in `contact.phone` (`+15551234567`) and the human format in `contact.phoneDisplay` (`+1 (555) 123-4567`). Convert whatever the user types; ask for the country code if missing.
- Address (optional): street, city, state, zip, country (ISO 3166-1 alpha-2). Service-area business without a public address: skip street/zip and ask for `areaServed` (cities/regions).
- Legal company name, entity type, jurisdiction, privacy contact email.

**Batch 3 — Social & credit.** Profile URLs (LinkedIn, X, Instagram, Facebook, GitHub, YouTube…; only verified ones) · X handle without `@` · "Add a 'Website by …' footer credit?" (default **no**; if yes, ask for the name and URL of whoever built the site).

**Batch 4 — Design & languages.**

- Color of everything that can be clicked (`155`, a green): the exact brand color, or a hue. Reference: red ~25, orange ~55, yellow ~90, green ~145, teal ~175, blue ~250, indigo ~275, purple ~290, pink ~350.
- Font (`Atkinson Hyperlegible Next`, one family for everything) and, only if the brand has one, a second font for headlines. Google Fonts family names (self-hosted at build).
- Header and footer: light (`default`) or dark (`inverse`) · corners: square or rounded (`--radius-*`; pill only if the brand already uses it).
- Main action: book, get a quote, get in touch, or start (sign-up or trial), and where it leads (`/contact/` or a booking tool's URL). Local and service businesses: also offer the mobile action bar (call / book / message) and ask for a WhatsApp or SMS number.
- Languages: default locale (`en`) and additional locales (`es` ships; none = single-language), and the country the readers live in (`en-US` and `es-US` ship).
- Spanish: does the brand say `usted` (shipped) or `tú`?

**Batch 5 — Optional sections.** One call, three multi-select questions: "Which content sections should this site ship?" → Blog, Search, Changelog; "Which company sections?" → Pricing, Careers, Case studies, Team; "What do you offer, and where?" → Services, Locations. Recommend Locations only for two or more branches customers can visit, never one page per city served. Recommend keeping what the business will actually maintain; unchecked = `false`.

| Option       | Flag          | Controls                                            |
| ------------ | ------------- | --------------------------------------------------- |
| Blog         | `blog`        | `/blog/**`, author/tag/category archives, RSS feeds |
| Search       | `search`      | `/search/` + the Pagefind index                     |
| Pricing      | `pricing`     | `/pricing/`                                         |
| Careers      | `careers`     | `/careers/` + job pages                             |
| Case studies | `caseStudies` | `/case-studies/` + detail pages                     |
| Team         | `team`        | `/team/`                                            |
| Changelog    | `changelog`   | `/changelog/`                                       |
| Services     | `services`    | `/services/` + a page per service                   |
| Locations    | `locations`   | `/locations/` + a page per branch                   |

**Batch 6 — Deployment & services.** Cloudflare Worker name (`cloudflare.config.ts` `worker.name`, kebab-case of the site name) · contact form recipient (`CONTACT_TO_EMAIL`) and sender on a Resend-verified domain (`CONTACT_FROM_EMAIL`) · use Cloudflare Turnstile? · GA4 Measurement ID (blank = no analytics, no consent banner) · extra pages beyond home/about/contact/faq/privacy/terms.

Ask these too: extra contact-form fields or other forms? · keep a copy of submissions in case an email fails (lead storage, needs a D1 database)? · is there an old site whose URLs must redirect (ask for the list)?

## Step 3 — Apply changes

Work through these in order.

1. **`src/data/site-data.ts`** — use the `siteData` template in [reference/templates.md](reference/templates.md): replace `placeholders.url` in `deployment.siteUrl` with the production URL (never edit `site:` in `astro.config.mjs`), fill every field, set `credits` per Batch 3 (leave it `undefined` without one), set `explain: false`, set `features` from Batch 5, add an `i18n.<locale>` overlay per extra locale (translate tagline, description, OG alt, organization description). If GA4 should be hardcoded rather than env-driven, set `analytics.ga4MeasurementId`.
2. **Locales — `src/i18n/config.ts`.**
   - Adding a locale: follow the `website-template` skill, `reference/i18n-add-locale.md`.
   - Single-language site: set `locales = ['en'] as const` and follow "Drop a locale" in the same reference. Confirm with the user before deleting files. The unit and browser tests follow `locales`; leave them as they are.
   - Different default locale: set `defaultLocale` and `siteData.language`.
   - Region: set `localeSettings.<locale>.bcp47` to the audience from Batch 4 (`en-GB`, `es-US`). It decides `og:locale` and how dates, numbers and prices are written.
   - `tú` instead of `usted`: rewrite the Spanish copy (`src/i18n/es.ts`, the `es` blocks of `faqs.ts` and `pricing.ts`, `*-es.mdx`, the `es` overlay of `siteData`) and set `register: 'tu'` for `es`; a unit test reports `tú` forms while it says `usted`.
3. **Fonts — `src/data/fonts.ts`** (template in reference). Keep the `cssVariable` name. A second font for headlines: see the note under the template.
4. **Theme — `src/styles/global.css`.** Change the hue (last `oklch()` value) of `--color-action` and `--color-action-hover`, in `@theme` and in `surface-inverse`, or set the exact brand color with its `--color-on-action`. Set `--radius-control` for the chosen corners (`--radius-button` if buttons differ) and `--headline-scale` for a wide font. Set the social card colors in `src/data/og-theme.ts` to match. Update `siteData.themeColor` if needed. `pnpm test` fails if a color pair drops below AA.
5. **`package.json` `name`** and **`cloudflare.config.ts` `worker.name`** → kebab-case site name.
6. **Navigation — `src/data/navigation.ts`.** Labels are catalog keys; links into optional sections keep their `feature` tag (they disappear automatically). Only add links for new pages. Group entries into a dropdown when there are more than six. The phone and button are not navigation: they come from `siteData.header` and `siteData.primaryAction`.
7. **Copy — `src/i18n/en.ts` + locale files.** Rewrite `pages.home` (one sentence per area as its headline, features, notes), `footer.note`, `footer.notice` (empty it), `pages.about` (intro, values), `pages.contact`, `pages.faq`, and the pages of every section the user keeps: `pricing`, `services`, `locations`, `team`, `careers`, `caseStudies`, `changelog`, `search`, and for the blog `blogIndex` and `blogAuthors` (plans and billing questions live in `src/data/pricing.ts`). `pnpm check:launch` lists the shipped sentences that are left. Generate brand-relevant text; keep keys and function signatures.
8. **Legal + FAQ.** `src/data/legal-content.ts` already derives company, URL, emails and jurisdiction from `siteData`; update `lastUpdated` and any operation-specific details. The shipped text is English; other locales show it marked as English until a reviewed translation goes in `legalTranslations`. Replace `src/data/faqs.ts` with brand FAQs.
9. **Extra pages.** For each, follow `reference/pages.md` in the `website-template` skill (route + body + catalog + `og-pages.ts` + nav).
10. **Forms, leads, redirects** (when asked for).
    - Contact-form fields: rule `forms.md`, "Add a field to the contact form". Other forms: the `add-form` skill.
    - Lead storage: `website-template`, `reference/lead-storage.md`.
    - Old URLs: one entry each in `redirects` in `astro.config.mjs`.
11. **Sample content for enabled sections only.**
    - Blog: create the author and `welcome.mdx` from the templates; then delete the sample posts (`oil-a-bike-chain`, `check-your-bike-before-a-ride`, `electric-bike-battery-in-winter` and their `-es` files) and sample authors (`jane-doe`, `john-smith` and their `-es` files), in that order, after checking `grep -rn 'jane-doe\|john-smith' src/data` is clean.
    - Case studies, team, careers, changelog, testimonials, services, locations: replace the sample entries with real ones, or ask the user whether to keep placeholders until launch.
    - Disabled sections: leave their content untouched (never rendered). One exception: sample locations name sample services, so when you replace the services, delete the sample locations or their `services:` lists too, even with `locations` off, or the build fails.
    - Entries, FAQ items and pricing with `sample: true` are shipped examples: remove the line when the content becomes real, and never put it in new content.
12. **Assets.** Remind the user to replace `public/favicon.svg` and `public/apple-touch-icon.png` (180×180). OG images are generated at build.
13. **Template leftovers.** The notes in `src/explain/` cost nothing while `explain` is `false`; `node scripts/remove-explain.mjs` deletes them if the user prefers. Rewrite `README.md` for this site and remove the lines of `CLAUDE.md` that describe the repo as the template. Delete `CONTRIBUTING.md` and `SECURITY.md`, which are about the template (ask if the user wants their own). Keep `LICENSE`: the MIT notice has to stay with the template code; it does not license the site's own text and images.

## Step 4 — Verify and hand over

1. Run `pnpm verify` (lint → format:check → typecheck → lint:rules → test → build → check:seo). Fix and re-run until green; `pnpm lint:fix` and `pnpm format` handle mechanical issues.
2. Spot-check `.cloudflare/output/v1/workers/default/assets/index.html`: `<title>`, canonical on the production URL, the Organization/LocalBusiness node, footer credit present or absent as chosen.
3. Summarize every file created, modified or deleted.
4. Give the user this launch checklist, then `website-template`, `reference/launch-checklist.md`:
   - [ ] `pnpm check:launch` passes.
   - [ ] Privacy and terms reviewed, in every language the site needs (only English ships).
   - [ ] `cp .dev.vars.example .dev.vars` and fill `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL`, optional `CONTACT_FROM_NAME`, `TURNSTILE_SECRET_KEY`.
   - [ ] `cp .env.example .env` for `PUBLIC_GA_MEASUREMENT_ID`, `PUBLIC_TURNSTILE_SITE_KEY`; set the same in the Cloudflare build environment.
   - [ ] Production secrets: `pnpm run deploy --secrets-file <file outside the repo>` on the first deploy, later `pnpm exec cf workers secrets update <NAME> --worker <worker-name>` (see `website-template`, `reference/deploy-cloudflare.md`).
   - [ ] Preview/staging builds: `PUBLIC_SITE_URL=<preview origin>` and `PUBLIC_SITE_INDEXABLE=false`. Production: leave both unset.
   - [ ] Verify the sender domain in Resend; create Turnstile keys for the production hostname.
   - [ ] Deploy with `pnpm run deploy` (or Workers Builds), attach the custom domain matching `siteData.url`.
   - [ ] Test the contact form on `pnpm build && pnpm preview` (`test-ui` skill), replace favicon/touch icon, have counsel review privacy/terms.
