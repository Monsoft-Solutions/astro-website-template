/**
 * Brand typefaces: the single place to change fonts. `astro.config.mjs`
 * registers each entry with Astro's Fonts API (downloaded at build time and
 * self-hosted under `/_astro/fonts/`), `Head.astro` emits the `@font-face`
 * rules + preloads, and `global.css` maps the CSS variables onto the
 * `--font-sans` / `--font-heading` theme tokens. Keep this file free of
 * path-alias imports so the Astro config can load it.
 */
export interface BrandFont {
  /** Family name as published by the provider (Google Fonts). */
  name: string;
  /** CSS variable the family is exposed as. Referenced from `global.css`. */
  cssVariable: `--${string}`;
  /** `'200 800'` is one variable file with every weight between; a family without one takes `[400, 600]`. */
  weights: (number | `${number} ${number}`)[];
  styles: ('normal' | 'italic')[];
  /** Local fallbacks used while the web font loads (metrics-adjusted by Astro). */
  fallbacks: string[];
  /** Preload the files for above-the-fold text. Keep to one family. */
  preload: boolean;
}

export const brandFonts = [
  {
    name: 'Atkinson Hyperlegible Next',
    cssVariable: '--font-body',
    weights: ['200 800'],
    styles: ['normal'],
    fallbacks: ['ui-sans-serif', 'system-ui', 'sans-serif'],
    preload: true,
  },
] as const satisfies readonly BrandFont[];
