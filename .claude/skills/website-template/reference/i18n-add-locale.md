# Add a locale

The template ships `en` (default, unprefixed `/`) and `es` (`/es/...`). Rule `i18n.md` holds the conventions this assumes. Example below adds `fr`.

## 1. Locale config — `src/i18n/config.ts`

The single source for routing, sitemap hreflang, `<html lang>`, `og:locale`, RSS `<language>`, `Intl` and the switcher:

```ts
export const locales = ['en', 'es', 'fr'] as const;

export const localeSettings = {
  en: { label: 'English', bcp47: 'en-US' },
  es: { label: 'Español', bcp47: 'es-US' },
  fr: { label: 'Français', bcp47: 'fr-FR' },
} as const satisfies Record<Locale, LocaleSettings>;
```

Use a bare language code as the locale: it becomes the URL prefix, `<html lang>` and hreflang. `bcp47` adds the region for `og:locale` and date, number and price formats: pick the site's audience (`es-US`, not `es-ES`, for Spanish in the United States).

To change the default locale, change `defaultLocale` here; the default is always served unprefixed.

## 2. UI catalog

- Create `src/i18n/fr.ts` typed `DeepPartial<Translations>` (copy `src/i18n/es.ts` and translate; missing keys fall back to English).
- Register it in `src/i18n/index.ts`: `import fr from './fr';` and `fr: deepMerge<Translations>(en, fr)` in `catalogs`.

## 3. `siteData.i18n.fr` overlay — `src/data/site-data.ts`

```ts
i18n: {
  es: { /* … */ },
  fr: { tagline: '…', description: '…', defaultOgImageAlt: '…', organizationDescription: '…' },
},
```

Add the locale to `src/data/faqs.ts` and `src/data/pricing.ts` too; `pnpm typecheck` fails until they have it.

The template's notes on each page (`src/explain/`) may stay untranslated: they fall back to the default language, and a real site switches them off. To translate them, add `src/explain/fr.ts` and `src/explain/notes/*.fr.ts` and list the locale in `src/explain/index.ts`.

Org-level fields (`name`, `url`, `contact`, `legal`, `social`) stay single-source.

## 4. Static page routes

For each page that should exist in French, create `src/pages/fr/<page>.astro` (`index`, `about`, `contact`, `faq`, `privacy`, `terms`, `404`, `500`):

```astro
---
import AboutPageBody from '@components/pages/AboutPageBody.astro';
---

<AboutPageBody locale="fr" />
```

Optional-section pages mirror inside their feature: `src/features/pricing/pages/fr/pricing.astro`, `src/features/search/pages/fr/search.astro`. Only create mirrors for pages you actually translate: hreflang and the switcher include a locale only when its route file exists.

## 5. Collection routes

Copy each `es/` route file in `src/features/<feature>/pages/es/` to `fr/` and replace `'es'` with `'fr'` (blog index/detail/author/authors/categories/category/tags/tag, careers, case-studies, team, changelog). They read entries with `getCollectionForLocale(name, 'fr', filter?)` or `getPublishedPostsForLocale('fr')` and pass `locale="fr"` to the shared body.

Automatic, no file needed: `/fr/404.html` (from `404.astro`), the search page's WebAssembly CSP, `/fr/rss.xml` (`src/features/blog/pages/[locale]/rss.xml.ts`), `/og/fr/<slug>.png`, sitemap alternates, Pagefind (indexes each `<html lang>` separately; the search UI queries the page's language).

## 6. Translated content

Flat directories, locale in frontmatter, file named `<name>-fr.mdx`:

```mdx
---
title: …
locale: fr
translationOf: <id-of-the-source-entry>
slug: <optional-french-url-slug>
---
```

`translationOf` works in either direction.

## 7. Verify

```bash
pnpm verify
grep -E '<html lang|og:locale|hreflang|inLanguage' .cloudflare/output/v1/workers/default/assets/fr/about/index.html
ls .cloudflare/output/v1/workers/default/assets/fr/blog .cloudflare/output/v1/workers/default/assets/og/fr
grep '<language>' .cloudflare/output/v1/workers/default/assets/fr/rss.xml
grep -c 'xhtml:link' .cloudflare/output/v1/workers/default/assets/sitemap-0.xml
```

The tests follow `locales`: `pnpm test` checks locale logic with a fixed `en`/`es` pair whatever the site ships, and `pnpm test:e2e` opens every main page in every locale. If you left a page untranslated, filter it out of `mainPages` in `tests/e2e/site.ts`.

Then `pnpm dev`: the language switcher swaps to the French URL where one exists and to `/fr/` otherwise.

## Drop a locale

Undo the steps above: remove it from `locales` and `localeSettings`, from `catalogs` (with its import and `src/i18n/<locale>.ts`), its `siteData.i18n` overlay, its entries in `src/data/faqs.ts` and `src/data/pricing.ts`, `src/pages/<locale>/`, `src/features/*/pages/<locale>/` and the `*-<locale>.mdx` content. The tests need no edits: the browser tests cover the locales that are left and skip the language switch when there is only one. With English alone, also delete the then-unused `deepMerge` helpers in `src/i18n/index.ts`. When English is the one you drop, keep `src/i18n/en.ts` and its import: the other catalogs are merged over it. In `src/explain/`, delete `<locale>.ts` and `notes/*.<locale>.ts` and their entry in `index.ts`. Run `pnpm verify && pnpm test:e2e`. CI proves the one-language case with `scripts/drop-locales.mjs`, which follows these steps in a throwaway checkout.

## Not localized yet

- Legal prose (`src/data/legal-content.ts`) ships in English; other locales show it marked as English. Add a counsel-reviewed translation to `legalTranslations` there.
