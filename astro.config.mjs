// @ts-check
import { existsSync, readFileSync } from 'node:fs';
import { defineConfig, envField, fontProviders } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import mdx from '@astrojs/mdx';
import pagefind from 'astro-pagefind';
import cloudflare from '@astrojs/cloudflare';
import icon from 'astro-icon';
import { siteData } from './src/data/site-data.ts';
import securityHeaders from './src/integrations/security-headers.ts';
import localeErrorPages from './src/integrations/locale-error-pages.ts';
import featureRoutes from './src/integrations/feature-routes.ts';
import indexNowKey from './src/integrations/indexnow-key.ts';
import siteSitemap from './src/integrations/sitemap.ts';
import devSrcAccess from './src/integrations/dev-src-access.ts';
import { isEnabled } from './src/utils/features.ts';
import { defaultLocale, locales } from './src/i18n/config.ts';
import { brandFonts } from './src/data/fonts.ts';
import { explainFont } from './src/explain/font.ts';
import { serverSecretNames } from './src/data/local-secrets.ts';
import { readEnvFiles } from './src/data/env-files.ts';

const siteHost = new URL(siteData.url).hostname;
const apexHost = siteHost.replace(/^www\./, '');

// https://astro.build/config
export default defineConfig({
  site: siteData.url,
  output: 'static',
  /**
   * Cloudflare Workers: prerendered pages ship as static assets, `prerender = false`
   * routes (`src/pages/api/**`) run in the Worker. `cloudflare.config.ts` holds the deploy config.
   * Images are optimized at build time; on-demand routes pass images through untouched.
   * Prerendering runs in Node: build-time code (OG images, astro-icon) reads the file
   * system, which fails under the default `workerd` prerenderer.
   */
  adapter: cloudflare({
    imageService: 'compile',
    prerenderEnvironment: 'node',
  }),
  /**
   * Images imported from `src/assets` get a `srcset`, so a phone downloads a phone-sized file.
   * Files in `public/` are served as they are. Tailwind classes do the styling, so Astro's own
   * responsive styles stay off: they are unlayered and would win over the classes.
   */
  image: { layout: 'constrained' },
  session: false,
  security: {
    allowedDomains: [
      { hostname: apexHost, protocol: 'https' },
      { hostname: `www.${apexHost}`, protocol: 'https' },
    ],
  },
  /**
   * Typed env. Server secrets (named in `src/data/local-secrets.ts`) come from `.dev.vars`
   * locally and Worker secrets (`cf workers secrets update`) in production; `PUBLIC_*` client
   * values are inlined at build time.
   */
  env: {
    schema: {
      ...Object.fromEntries(
        serverSecretNames.map((name) => [
          name,
          envField.string({ context: 'server', access: 'secret', optional: true }),
        ]),
      ),
      PUBLIC_TURNSTILE_SITE_KEY: envField.string({
        context: 'client',
        access: 'public',
        optional: true,
      }),
      PUBLIC_GA_MEASUREMENT_ID: envField.string({
        context: 'client',
        access: 'public',
        optional: true,
      }),
    },
  },
  compressHTML: true,
  /** Code in articles takes its colors from `.prose pre` in `src/styles/global.css`. */
  markdown: { shikiConfig: { theme: 'css-variables' } },
  /** Self-hosted brand fonts. Edit the families in `src/data/fonts.ts`. */
  fonts: [...brandFonts, ...(siteData.explain ? [explainFont] : [])].map(
    ({ name, cssVariable, weights, styles, fallbacks }) => ({
      provider: fontProviders.google(),
      name,
      cssVariable,
      weights: [...weights],
      styles: [...styles],
      subsets: ['latin', 'latin-ext'],
      fallbacks: [...fallbacks],
    }),
  ),
  /**
   * Native i18n routing. Default-locale URLs stay clean (`/about/`); non-default locales
   * live under `/<locale>/...` (e.g. `/es/about/`). To add a locale, see
   * `.claude/skills/website-template/reference/i18n-add-locale.md`.
   */
  i18n: {
    locales: [...locales],
    defaultLocale,
    routing: { prefixDefaultLocale: false },
  },
  /**
   * Per-site redirects. Empty by default — populate when migrating from another site.
   * The Cloudflare adapter emits them to `_redirects` in the build output (served at the edge).
   * See `.claude/skills/website-template/reference/redirects.md`.
   *
   * Examples:
   *   '/old-path/': '/new-path/',
   *   '/legacy/[id]': { status: 301, destination: '/blog/[id]' },
   *
   * Use 301 for permanent moves so search engines transfer link equity.
   */
  redirects: {},
  vite: {
    plugins: [tailwindcss(), devSrcAccess()],
  },
  integrations: [
    /** Optional sections toggled by `siteData.features`; see `src/integrations/feature-routes.ts`. */
    featureRoutes(),
    mdx(),
    icon(),
    siteSitemap(),
    ...(isEnabled('search') ? [pagefind()] : []),
    securityHeaders(),
    localeErrorPages(),
    indexNowKey({
      ...siteData,
      indexNowKey:
        siteData.indexNowKey ||
        readEnvFiles((file) => (existsSync(file) ? readFileSync(file, 'utf8') : undefined))
          .INDEXNOW_KEY,
    }),
  ],
});
