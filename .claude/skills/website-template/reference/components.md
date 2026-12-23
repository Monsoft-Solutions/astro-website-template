# Add a component

Place it by domain: `src/components/<domain>/` (existing: `blog/`, `careers/`, `case-studies/`, `team/`, `changelog/`, `services/`, `locations/`, `home/`, `forms/`, `sections/` with props typed in `src/utils/section-types.ts`, `pages/` for page bodies), or the root for site chrome. Create `ui/` for generic primitives. Model it on `src/components/blog/AuthorCard.astro`.

```astro
---
interface Props {
  title: string;
  description: string;
  /** Localized by the caller (e.g. `t.pages.home.seePricing`). */
  link?: { href: string; label: string };
}

const { title, description, link } = Astro.props;
---

<div>
  <h3>{title}</h3>
  <p class="mt-1">{description}</p>
  {link && (
    <a href={link.href} class="mt-3 inline-block">
      {link.label}
    </a>
  )}
</div>
```

Checklist (lint enforces most of it, see rule `conventions.md`):

- `interface Props`, destructured from `Astro.props`; path-alias imports only.
- Tokens only (`text-ink`, `bg-surface`, `text-small`, …), never a fixed color, radius or type size ([theming.md](theming.md)).
- Calls to action are `<Button>` from `@components/Button.astro` (`variant`, `size`; a link with `href`, a button without). A full URL opens in a new tab with a note for screen readers; don't add `target` or the note yourself.
- Strings come from the catalog: take them as props from the page body, or call `useTranslations((Astro.currentLocale ?? defaultLocale) as Locale)` inside the component. `aria-label`s too (`t.a11y.*`).
- Internal links go through `getRelativeLocaleUrl(locale, '/path/')` (`astro:i18n`) or `getLocalizedPath` (`@utils/i18n`) and end with `/`.
- Icons via `<Icon name="lucide:…" />`, images via `<SiteImage>` from `@components/SiteImage.astro` with explicit `width`/`height`.
- No framework islands; use a small `<script>` only when interaction is unavoidable. Content must be visible without JS.

Verify with `pnpm typecheck && pnpm lint`, then view it in `pnpm dev`.
