// @ts-check
import siteConfig from '../../astro.config.mjs';

/** The site's config with fixed locales, matching the `@i18n/config` mock in `setup.ts`. */
export default {
  ...siteConfig,
  // Unit tests run no Worker, and under the adapter Vite cannot import a module that
  // `cloudflare.config.ts` also imports.
  adapter: undefined,
  i18n: { locales: ['en', 'es'], defaultLocale: 'en', routing: { prefixDefaultLocale: false } },
};
