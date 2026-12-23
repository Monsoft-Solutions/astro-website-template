---
name: website-template
description: Reference manual for this Astro 7 + Cloudflare Workers website template. Use before any non-trivial change — adding or editing a page, blog post, author, component, marketing section, content collection, form, JSON-LD schema, paginated route, locale, redirect, theme colors, fonts or the look of a page; toggling optional sections (siteData.features); rebranding siteData; LocalBusiness setup; analytics/consent; or deploying with the cf CLI. Maps each workflow to a focused reference file.
---

# Website Template

Astro 7 site deployed to **Cloudflare Workers** (`@astrojs/cloudflare`). Pages are prerendered to static assets; `src/pages/api/**` (`prerender = false`) runs in the Worker. pnpm 12, Node 24, TypeScript 6 (strict), Tailwind CSS 4.

## Architecture in one screen

- **Brand + SEO config:** `src/data/site-data.ts` (`siteData`, `SiteData` interface) is the single source of truth: name, URL, contact (E.164 phone + display), social, legal, `businessType`, `features`, `credits`, per-locale overlay `i18n`. `siteData.url`/`indexable` come from `deployment` (`PUBLIC_SITE_URL`, `PUBLIC_SITE_INDEXABLE`).
- **Optional sections:** `siteData.features` flags (blog, search, pricing, careers, caseStudies, team, changelog, services, locations). Their routes live in `src/features/<flag>/pages/` and are injected by `src/integrations/feature-routes.ts` only when on. Read flags with `isEnabled()` from `@utils/features`.
- **Pages = thin route + body component:** `src/pages/about.astro` renders `<AboutPageBody locale={defaultLocale} />`; `src/pages/es/about.astro` renders the same body with `locale="es"`. Logic and markup live in `src/components/pages/*PageBody.astro` (or `src/components/<area>/*Page.astro` for collection routes). Every UI string comes from the typed catalog `useTranslations(locale)` (`src/i18n/`).
- **Layout:** `src/layouts/BaseLayout.astro` wraps every page: `<Head>`, fixed `<Header>` (main gets `pt-header` unless `fullBleed`), optional mobile action bar (`siteData.actionBar`), `<Footer>` (credit + "Cookie settings"), skip link, consent-gated GA4, and the auto-injected JSON-LD (Organization/LocalBusiness + WebSite + WebPage).
- **JSON-LD:** `@id`-referenced builders in `src/utils/jsonld/`, passed via `extraSchemas` / `webPageOverride`. Never hand-written.
- **Styling:** Tailwind v4 `@theme` tokens in `src/styles/global.css`, named for what they are for (`surface`, `ink`, `line`, `action`, `link`, `focus`, `error`), that components use. Calls to action are `src/components/Button.astro`. No `tailwind.config.*`. Fonts self-hosted via the Astro Fonts API (`src/data/fonts.ts`).
- **Content:** Content Layer collections in `src/content.config.ts` (blog, authors, testimonials, caseStudies, team, services, locations, jobs, changelog), data under `src/data/<collection>/`.
- **Forms:** Zod schema (`src/schemas/`) → Worker route (`src/pages/api/`) built with `createFormHandler` → honeypot + Turnstile + validation → 303 back to the localized page with `?status=&reason=&field=#<form-id>`. Secrets via `astro:env/server` in `src/utils/*.server.ts`.
- **SEO output:** build-time OG PNGs (`src/pages/og/[...slug].png.ts` + `src/data/og-pages.ts`), sitemap, `robots.txt.ts`, `llms.txt.ts`, RSS, Pagefind. `pnpm check:seo` (`scripts/check-seo-output.mjs`) gates the built HTML.
- **Security:** `src/middleware.ts` (Worker responses + `/500/` rewrite) and `src/integrations/security-headers.ts` (writes the same headers to the build output's `_headers` for static assets).

## Workflows

Read only the reference file for the task at hand.

| Task                                                                                                | Reference                                                        |
| --------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| Set up / rebrand a site by hand (the `init-project` skill automates this)                           | [reference/new-brand.md](reference/new-brand.md)                 |
| Turn an optional section on/off, link into one, or add a new optional section                       | [reference/feature-flags.md](reference/feature-flags.md)         |
| Add a static page (route + body component + catalog strings + OG image + nav)                       | [reference/pages.md](reference/pages.md)                         |
| Compose a page from the building blocks (PageHeading, Area, Points, Rows, Plans…)                   | [reference/sections.md](reference/sections.md)                   |
| Change, switch off or delete the Explain layer (`siteData.explain`)                                 | [reference/explain.md](reference/explain.md)                     |
| Add a blog post or author                                                                           | [reference/blog.md](reference/blog.md)                           |
| Scaffold a component                                                                                | [reference/components.md](reference/components.md)               |
| Design or redesign how the site looks (read before writing markup)                                  | [reference/design.md](reference/design.md)                       |
| Change colors, shapes, spacing, type or fonts                                                       | [reference/theming.md](reference/theming.md)                     |
| Add a content collection, or add entries to the shipped marketing collections                       | [reference/collections.md](reference/collections.md)             |
| Attach structured data (builders, BaseLayout SEO props, patterns per page type)                     | [reference/jsonld.md](reference/jsonld.md)                       |
| Add a dynamic or paginated route; look up which file serves a URL                                   | [reference/routes.md](reference/routes.md)                       |
| Add a form (schema, Worker handler, Turnstile, secrets)                                             | [reference/forms.md](reference/forms.md)                         |
| Enable GA4, consent banner behaviour, custom events                                                 | [reference/analytics.md](reference/analytics.md)                 |
| Switch the JSON-LD to a LocalBusiness subtype (hours, price range, service area); several locations | [reference/local-business.md](reference/local-business.md)       |
| Add redirects when migrating URLs                                                                   | [reference/redirects.md](reference/redirects.md)                 |
| Add a locale                                                                                        | [reference/i18n-add-locale.md](reference/i18n-add-locale.md)     |
| Deploy to Cloudflare Workers, secrets, preview/staging builds                                       | [reference/deploy-cloudflare.md](reference/deploy-cloudflare.md) |
| Launch a site (`pnpm check:launch`, Cloudflare AI settings, search consoles)                        | [reference/launch-checklist.md](reference/launch-checklist.md)   |
| Keep contact submissions in D1                                                                      | [reference/lead-storage.md](reference/lead-storage.md)           |
| SEO anti-patterns and the per-page checklist                                                        | [reference/seo-anti-patterns.md](reference/seo-anti-patterns.md) |

## Key files

`src/data/site-data.ts` · `src/layouts/BaseLayout.astro` · `src/components/Head.astro` · `src/content.config.ts` · `src/styles/global.css` · `src/data/navigation.ts` · `src/data/og-pages.ts` · `src/data/fonts.ts` · `src/i18n/config.ts` · `src/i18n/en.ts` · `astro.config.mjs` · `cloudflare.config.ts`
