# Website template (Astro)

A starting point for business websites on Astro 7, Tailwind CSS v4 and Cloudflare Workers, with SEO, two languages, a contact form, analytics consent and legal pages already wired. It is for developers who build sites for a company, shop or practice and would rather start from a tested base than an empty folder.

![The homepage of the template. A switch in the header shows either what each area is for or an example business.](.github/homepage.png)

[See the live demo](https://astro-template.monsoftlabs.com/)

Every page explains itself: **Explain** says what each area is for and which file to edit, **Example** shows the same page filled in for an invented bike workshop. Set `explain: false` and only your own content is left.

## What is included

- **One data file** for the brand: `src/data/site-data.ts` (name, URL, contact, social, legal, business type, sections).
- **Pages:** home, about, contact, FAQ, privacy, terms, 404 and 500, plus [optional sections](#optional-sections). Sample content throughout.
- **SEO:** canonicals, hreflang, sitemap, RSS, `robots.txt`, `llms.txt`, social images generated at build, JSON-LD, and `pnpm check:seo` to validate the built pages.
- **Languages:** English at `/`, Spanish at `/es/`, with a typed catalog of UI strings. Either can be dropped or others added.
- **Contact form:** validation, honeypot, optional Cloudflare Turnstile, email through [Resend](https://resend.com), optional copy in a D1 database.
- **Analytics:** Google Analytics 4 behind a consent banner. Off until you set a measurement ID.
- **Security headers**, self-hosted fonts, optimized images, no client-side framework.
- **Tooling:** strict TypeScript, ESLint, Prettier, unit and browser tests (including accessibility checks), git hooks, GitHub Actions.
- **Claude Code** rules and skills in `.claude/`. Optional: nothing needs them.

## Quick start

You need:

- **Node 24.16 or newer** (`.nvmrc` selects Node 24).
- **pnpm 12.30.1**, the version pinned in `package.json`: `npm install -g pnpm@12.30.1`, or `corepack enable` with a recent Corepack. pnpm 9 and older cannot read the lockfile.

Create your repository with **Use this template** on GitHub and clone that, or clone this one:

```sh
git clone <repository-url> my-site
cd my-site
pnpm install
cp .env.example .env            # build-time PUBLIC_* values
cp .dev.vars.example .dev.vars  # secrets for the contact form
pnpm dev
```

If you cloned this repository, `origin` still points at it. Point it at a repository of your own with `git remote set-url origin <your-repository-url>`.

Open <http://localhost:4321>. The site runs without any account or key; the contact form needs the Resend values to send mail. Both example files contain placeholder addresses, so replace or empty them.

## First ten minutes

With [Claude Code](https://claude.com/claude-code), start it in the project and run `/init-project`. It asks about your business and makes the changes below.

By hand:

1. `src/data/site-data.ts`: `explain: false` to hide the template's notes, then name, tagline, description, contact, legal details, `businessType`, `features`, and the Spanish text under `i18n`. Set the production URL in `deployment`. Replace each `placeholders.…` reference with your own value; do not edit `placeholders.ts`, which `pnpm check:launch` uses to find leftovers.
2. `src/styles/global.css`: the color of buttons and links, corners, spacing and type.
3. `src/data/fonts.ts`: font families, downloaded at build and served from your site.
4. `src/i18n/config.ts`: languages. To drop Spanish, follow [the locale guide](.claude/skills/website-template/reference/i18n-add-locale.md).
5. `public/favicon.svg`, `public/apple-touch-icon.png` and the social card colors in `src/data/og-theme.ts`.
6. `cloudflare.config.ts`: the Worker `name`.
7. Page text in `src/i18n/`, content in `src/data/`.

Then run `pnpm verify`. Before going live, `pnpm check:launch` lists what still comes from the template.

## Commands

| Command                         | What it does                                                              |
| ------------------------------- | ------------------------------------------------------------------------- |
| `pnpm dev`                      | Dev server at `localhost:4321`                                            |
| `pnpm build`                    | Production build into `.cloudflare/output/v1/`                            |
| `pnpm preview`                  | Serves the build in `workerd`; use it for the form, API routes and search |
| `pnpm verify`                   | Lint, format check, types, custom rules, unit tests, build, SEO check     |
| `pnpm test` / `test:watch`      | Unit tests                                                                |
| `pnpm test:e2e`                 | Browser tests ([setup](CONTRIBUTING.md#checks))                           |
| `pnpm lint:fix` / `pnpm format` | Fix lint and formatting                                                   |
| `pnpm check:seo`                | Validates the built pages                                                 |
| `pnpm check:launch`             | Finds template leftovers and missing settings (fails on the template)     |
| `pnpm check:live`               | Checks the deployed site against the build                                |
| `pnpm check:speed`              | Lighthouse against `performance-budget.json` (build first; needs Chrome)  |
| `pnpm test:leads`               | Lead storage in the local Worker runtime                                  |
| `pnpm run deploy`               | Builds and deploys to Cloudflare                                          |

## Optional sections

Switch them in `siteData.features` (`src/data/site-data.ts`):

```ts
features: {
  blog: true,
  search: true,
  pricing: true,
  careers: true,
  caseStudies: true,
  team: true,
  changelog: true,
  services: true,
  locations: false,
},
```

A section set to `false` produces no pages, links, sitemap entries or feeds. Do not delete its files. Details: [feature flags](.claude/skills/website-template/reference/feature-flags.md).

## Deploying to Cloudflare

You need a Cloudflare account. Deploys use the `cf` CLI, which `pnpm install` provides.

1. Set the Worker `name` in `cloudflare.config.ts`.
2. Sign in: `pnpm exec cf auth login`.
3. First deploy: put the production secrets (the names in `.dev.vars.example`) in a `.env`-format file outside the repository and run `pnpm run deploy --secrets-file <path>`.
4. Later: `pnpm run deploy`. To change a secret: `pnpm exec cf workers secrets update <NAME> --worker <worker-name>`.

`PUBLIC_*` values are read at build time. On a preview or staging build set `PUBLIC_SITE_INDEXABLE=false`, so it is not indexed, and `PUBLIC_SITE_URL` to its address.

Deploying from GitHub Actions is included but off until you turn it on: [deployment guide](.claude/skills/website-template/reference/deploy-cloudflare.md).

## Project map

```
src/
├── components/       layout parts, forms/, sections/, pages/ (one body per page)
├── explain/          the template's notes about its own pages; off with one setting
├── data/             site-data.ts, navigation, fonts, legal text, content (MDX)
├── features/<flag>/  routes of the optional sections
├── i18n/             locales and UI strings
├── integrations/     build steps: section routes, headers, sitemap
├── layouts/          BaseLayout.astro
├── pages/            routes that are always on, api/, robots.txt, llms.txt, og/
├── schemas/          form schemas
├── styles/           global.css (design tokens)
└── utils/            SEO, JSON-LD, forms, i18n and server helpers
scripts/              checks and deploy helpers
tests/                unit/ and e2e/
cloudflare.config.ts  Worker configuration
```

## Documentation

- [Guides](.claude/skills/website-template/SKILL.md): one short file per task (pages, content, forms, theming, deploying). Written for Claude Code and readable by people.
- [Rules](.claude/rules/): the conventions the code follows.
- [Launch checklist](.claude/skills/website-template/reference/launch-checklist.md).
- [Contributing](CONTRIBUTING.md) and [security](SECURITY.md).

## Licence

[MIT](LICENSE). Made by Monsoft Solutions.

Third-party files and packages:

| What                                                                       | Licence                                                                  |
| -------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| Noto Sans (`src/assets/fonts/`), used to draw social images                | [SIL Open Font License 1.1](src/assets/fonts/OFL.txt)                    |
| Atkinson Hyperlegible Next and Mono, downloaded at build from Google Fonts | SIL Open Font License 1.1                                                |
| [Lucide](https://lucide.dev/license) icons, from the npm package           | ISC (some icons come from Feather, MIT)                                  |
| Favicon, touch icon (`public/`)                                            | Simple shapes made for this template, under the repository's MIT licence |

The names, companies, quotes and figures in the sample content are invented.
