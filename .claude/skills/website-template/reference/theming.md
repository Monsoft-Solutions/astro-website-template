# Theme colors and fonts

No `tailwind.config.*` exists or may be created (a hook blocks it). Everything lives in the `@theme` block of `src/styles/global.css`.

## How the tokens fit together

1. **Tokens** in `@theme`: what a color or size is _for_. Components use only these.
2. **Classes**: `.btn`, `.control`, `.disclosure`, `.prose`, built from the tokens.

A new look means editing `global.css`, `fonts.ts` and `siteData`, not components. If a component needs a value it can't get from a token, add the token.

| Group  | Tokens (utilities)                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Color  | `surface`, `ink` (everything you read), `line` (rules, outlines of controls), `error`                                                                                                                                                                                                                                                                                                                                                                                    |
| Clicks | `action`, `action-hover`, `on-action` (buttons), `link`, `link-hover`, `focus`; the last three follow `action`                                                                                                                                                                                                                                                                                                                                                           |
| Shape  | `rounded-control`, `rounded-button`, `rounded-media` (pictures); the last two follow the first                                                                                                                                                                                                                                                                                                                                                                           |
| Rhythm | `px-gutter` (side padding, clears a notch), `gap-x-gap` (between columns), `py-section` (around an area), `mb-stack` (under its headline), `min-h-control`                                                                                                                                                                                                                                                                                                               |
| Chrome | `--spacing-header-row` (header height), `top-header`, `h-action-bar`                                                                                                                                                                                                                                                                                                                                                                                                     |
| Widths | `max-w-page` (82rem), `max-w-reading` (46rem), `max-w-form` (38rem); `split:` is the breakpoint where a note moves beside its content                                                                                                                                                                                                                                                                                                                                    |
| Type   | `text-display` (hero), `text-title` (h1 of a page, headline of a homepage area), `text-heading` (h2), `text-subheading` (h3), `text-price`, `text-lead`, `text-body`, `text-small`, `text-control`, `text-label` (above a control), `text-button`, `text-brand`, `text-menu`, `text-action-bar`, `--headline-scale`. `lead`, `subheading`, `brand` and `menu` bring their own line height and letter spacing (`--text-lead--line-height`, `--text-lead--letter-spacing`) |
| Weight | `font-title`, `font-button`, `font-quote`; `leading-title`, `tracking-title`, `leading-display`, `tracking-display`, `leading-quote`                                                                                                                                                                                                                                                                                                                                     |

Headings get size, weight and color from the base layer: write `<h2>`, not `<h2 class="text-3xl font-bold …">`.

## Surfaces

`surface-inverse` sets a black background and redefines the colors for everything inside. Put it on a section and its headings, links, buttons and form controls follow:

```astro
<section class="surface-inverse px-gutter py-section">
  <h2>{title}</h2>
  <Button href={href}>{label}</Button>
</section>
```

The header and footer pick theirs in `siteData.header.surface` and `siteData.footer.surface` (`'default' | 'inverse'`).

## Common changes

- **Rebrand:** change the **hue** (last number of `oklch(L C H)`) of `action` and `action-hover`, in `@theme` and again in `surface-inverse`. Keep lightness and chroma; the contrast test checks that this works for any hue. Common hues: red ~25, orange ~55, yellow ~90, green ~145, teal ~175, blue ~250, purple ~300, pink ~350.
- **Exact brand color:** set `--color-action`, `--color-action-hover` and `--color-on-action`. A dark brand color needs a lighter tone inside `surface-inverse`, or it disappears on black: `action on surface` then fails in the contrast test.
- **A wide or heavy typeface:** set `--headline-scale` between `0.7` and `0.8`. It shrinks every headline together, so the hero's button stays in view. Check the homepage at 1440×900, 1280×720 and 375×667.
- **Corners:** `--radius-control`. Buttons and pictures follow unless you set `--radius-button` or `--radius-media`.
- **Taller header:** `--spacing-header-row`. Anchor scrolling follows. Phones have their own value in `@layer base`.
- Keep `--text-control` at `1rem` or more, or iOS zooms into form fields.
- Never name a spacing token `block`: Tailwind would read `inline-block` as a width.
- `siteData.themeColor` (browser UI color) doesn't read the CSS; update it by hand.
- Social cards use the first family of `src/data/fonts.ts` and are black on white. Change their colors in `src/data/og-theme.ts`.

`tests/unit/theme-contrast.test.ts` checks every text, button, outline and focus pair on both surfaces against WCAG AA. When it fails, change the token it names; write colors as `oklch(L C H)` or `#rrggbb` so it can read them.

## Fonts

Families are declared once in `src/data/fonts.ts` (`brandFonts`). `astro.config.mjs` registers them with the Astro Fonts API (Google provider, downloaded at build and served from `/_astro/fonts/`), `Head.astro` renders `<Font />` for each, and `global.css` maps the variables:

```css
--font-sans: var(--font-body), ui-sans-serif, system-ui, sans-serif;
--font-heading: var(--font-sans);
```

The template uses one family for everything. To change it, edit its entry (`name`, `weights`, `styles`, `fallbacks`; keep `cssVariable: '--font-body'`). `weights: ['200 800']` loads one variable file; a family without one takes a list such as `[300, 400, 600, 700]`: 300 is the large quote, 600 headings and buttons. Astro adjusts the fallback to the font's metrics, so nothing moves when it loads. Never add a Google Fonts `<link>`.

A second family for headlines: add an entry with `cssVariable: '--font-display'` and `preload: false`, and set `--font-heading: var(--font-display), ui-serif, Georgia, serif;`.

Use `font-sans` / `font-heading` utilities in markup.

## Verify

`pnpm test` for contrast, then look at the pages in `pnpm dev`: no test sees a visual regression.
