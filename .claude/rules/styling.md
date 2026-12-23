---
paths:
  - '**/*.astro'
  - '**/*.css'
  - 'src/styles/**'
---

# Styling — Tailwind v4 + design tokens

## Tailwind CSS v4 — no config file

This project has **no `tailwind.config.js`**. All theme configuration lives in the `@theme` block of `src/styles/global.css`. Never create `tailwind.config.js`.

## The look: plain words

Black is for reading, `action` (green as shipped) only for what can be clicked, on pure white. Size and space do the rest: each area opens with a very large sentence that says what the area is for. No grey text, cards, shadows, gradients, decorative icons or pictures, small caps labels above headings, `01/02/03`, pills, arrows after links, or fade-ins.

## Tokens — what components use

Components never name a color, radius or type size of their own. They use the tokens in `global.css`, so a rebrand touches that file only (full table: `website-template` skill, `reference/theming.md`).

✅ `text-ink`, `bg-surface`, `text-link`, `border-line`, `text-title`, `text-lead`, `rounded-control`, `mb-stack`, `text-error`
❌ `bg-white`, `rounded-lg`, `shadow-md`, `text-3xl` in a component: they ignore the theme and break on a dark surface
❌ `text-blue-500`, `bg-gray-200`: default Tailwind colors, rejected by `pnpm verify`

- **Buttons and calls to action:** `<Button href variant size>` from `@components/Button.astro` (`primary`, `secondary`, `quiet`). Never restyle an `<a>`.
- **Page parts:** start from the building blocks in `src/components/sections/` (`PageHeading`, `Area`, `Points`, `Rows`, `Story`, `Plans`…; `reference/sections.md`).
- **Form fields:** the components in `src/components/forms/`, or `.control`.
- **Headings:** plain `<h1>`–`<h4>`; the base layer styles them. Only the homepage's hero uses `text-display`.
- **Dark bands:** `surface-inverse` redefines the tokens inside, so children need no variant.
- `tests/unit/theme-contrast.test.ts` fails when a token pair drops below WCAG AA.

## Section / container pattern

```astro
<section class="px-gutter py-section">
  <div class="mx-auto max-w-page"><!-- content --></div>
</section>
```

`<Area>` is this pattern with a headline, a note beside the content and the 12-column grid. `max-w-page` for areas, `max-w-reading` for prose, `max-w-form` for forms.

## Typography

Fonts are **self-hosted** through Astro's Fonts API: families, weights and fallbacks are declared once in `src/data/fonts.ts`, downloaded at build, served from `/_astro/fonts/` and preloaded by `<Font />` in `Head.astro`. One family does everything; `font-heading` follows `font-sans` until a site sets its own. Weights come from tokens (`font-title`, `font-button`, `font-quote`). Never add a Google Fonts `<link>` — it leaks visitor IPs to Google and adds a render-blocking third-party request.

## Client JS minimum

This template ships near-zero client JS by design: the GA4 loader, consent banner, header menu and form scripts are the only ones. No animation libraries by default — content must never depend on JS to become visible, and motion must respect `prefers-reduced-motion` (a global reset lives in `global.css`). **Do not add framework islands (React/Vue/Svelte) unless absolutely required.** For interactivity, prefer vanilla `<script>` tags in `.astro` files with `is:inline` or local-scoped scripts.

## Icons

Do not paste raw `<svg>` into components. Use `astro-icon` with the `Icon` component and Iconify names (e.g. `lucide:chevron-down`, `lucide:phone`). For local assets, you may place SVGs under `src/icons/` and reference by file name if needed.

## Images

Use `<SiteImage>` from `@components/SiteImage.astro` with explicit `width` and `height`, which keep the layout stable.

- **Photos go in `src/assets/`** and are imported (`import photo from '@assets/photo.jpg'`): the build converts them to WebP and writes a `srcset`, so a phone downloads a phone-sized file. Files in `public/` are served byte for byte; keep it for favicons, small art and content collections that store a path.
- `priority` on the one image visible when the page opens; the rest load lazily.
- `sizes` when the image is much narrower than its `width` or the screen (a column, a card).
- Set an `aspect-*` class with `h-auto`: the largest `srcset` file may keep the original's proportions.
- Remote hosts must be allow-listed in `image.remotePatterns` and in the CSP.

## Page-scoped global CSS and cascade layers

A `<style is:global>` that only one page renders (a design variant, a landing page) can load BEFORE `global.css` in production, while dev loads it after. If it contains `@layer components { … }`, that first mention registers `components` ahead of Tailwind's `base`, so base resets and link styles win: buttons lose their colours and containers their padding, in production only. Start any such stylesheet with `@layer theme, base, components, utilities;`. Review styling in `pnpm build && pnpm preview`, not only `pnpm dev`.

## Fixed overlays inside a fixed header

`backdrop-filter`, `filter`, `transform` and `perspective` on an element create a containing block for its `position: fixed` descendants. A full-screen mobile menu (`fixed inset-x-0 top-header bottom-0`) inside a header bar with `backdrop-blur` is clipped to the bar's height. Keep blur and transforms off ancestors of fixed overlays (use a solid background), or render the overlay outside them.

## Navigation must fit in every locale

The header is configured in `siteData.header`, `siteData.primaryAction` and `src/data/navigation.ts`, and switches to the menu button below `xl`. With more than six top-level entries, group them. When the bar is full, the phone number shrinks to its icon and the brand name wraps to two lines.

Translated labels run 20 to 40% longer (Spanish "Antes y después", "Financiamiento"). Check the header in every locale at 1024 and 1280 px; labels get `whitespace-nowrap`, and when the desktop bar does not fit, move the full navigation to a larger breakpoint (`xl`) with the menu button below it. A label that wraps or a CTA pushed past the edge fails review.
